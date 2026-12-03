import {
  createServer as createHttpServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { runWithAuthContext } from '../auth/context.js';
import { createBearerValidator, type BearerValidator } from '../auth/validate.js';
import { isHostAllowed, resolvePublicEndpoint } from './http-host.js';

const MAX_BODY_BYTES = 1_000_000;
const DEFAULT_MAX_SESSIONS = 1000;
const DEFAULT_SESSION_TTL_MS = 30 * 60 * 1000;

function hashBearer(token: string | undefined): string {
  return createHash('sha256')
    .update(token ?? '')
    .digest('hex');
}

function positiveInt(raw: string | undefined): number | undefined {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

function extractBearer(req: IncomingMessage): string | undefined {
  const header = req.headers['authorization'];
  if (typeof header !== 'string') return undefined;
  const match = /^Bearer\s+(\S.*)$/i.exec(header);
  return match?.[1];
}

export function parseList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function resolveAllowedOrigin(
  requestOrigin: string | undefined,
  allowlist: string[],
): string | undefined {
  if (requestOrigin === undefined) return undefined;
  return allowlist.includes(requestOrigin) ? requestOrigin : undefined;
}

export function defaultBindHost(envHost: string | undefined, bindAll: boolean): string {
  if (envHost) return envHost;
  return bindAll ? '0.0.0.0' : '127.0.0.1';
}

const UNAUTHORIZED_DESCRIPTION =
  'Missing or invalid bearer token. Fetch the OAuth protected-resource metadata and run the authorization code + PKCE flow.';

export function unauthorizedChallenge(
  metadataUrl: string,
  scopes: readonly string[] = [],
): {
  wwwAuthenticate: string;
  body: string;
} {
  const scopeParam = scopes.length > 0 ? `, scope="${scopes.join(' ')}"` : '';
  return {
    wwwAuthenticate: `Bearer error="invalid_token", error_description="${UNAUTHORIZED_DESCRIPTION}", resource_metadata="${metadataUrl}"${scopeParam}`,
    body: JSON.stringify({
      error: 'invalid_token',
      error_description: UNAUTHORIZED_DESCRIPTION,
    }),
  };
}

export interface HttpServerOptions {
  port: number;
  host?: string;
  stateless?: boolean;
  publicUrl?: string;
  createServer: () => McpServer;
  requireBearer?: boolean;
  /**
   * URL of the OAuth 2.0 Authorization Server users authenticate against.
   * Surfaced to MCP clients via /.well-known/oauth-protected-resource so
   * they can drive the standard PKCE flow when no Bearer is present.
   *
   * Must be the host that serves the OIDC / OAuth 2.0 discovery metadata
   * (i.e. `<host>/.well-known/openid-configuration` or
   * `<host>/.well-known/oauth-authorization-server`). For FerrLabs that's
   * `api.ferrlabs.com` — `auth.ferrlabs.com` is the user-facing login SPA
   * but doesn't serve the metadata documents.
   *
   * Defaults to `FERRLABS_AUTH_URL` env or `https://api.ferrlabs.com`.
   */
  authorizationServer?: string;
  validateBearer?: BearerValidator;
  scopes?: readonly string[];
  /** Stateful mode: most live sessions at once. Default `FERRLABS_MCP_MAX_SESSIONS` or 1000. */
  maxSessions?: number;
  /** Stateful mode: idle time after which a session is closed. Default `FERRLABS_MCP_SESSION_TTL_MS` or 30 min. */
  sessionTtlMs?: number;
}

interface Session {
  transport: StreamableHTTPServerTransport;
  bearerHash: string;
  lastSeen: number;
  /** Requests still open, SSE streams included. */
  active: number;
}

class PayloadTooLargeError extends Error {
  constructor() {
    super(`Request body exceeds the ${MAX_BODY_BYTES}-byte limit`);
    this.name = 'PayloadTooLargeError';
  }
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  if (req.method !== 'POST') return undefined;
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (c: Buffer) => {
      total += c.length;
      if (total > MAX_BODY_BYTES) {
        req.destroy();
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve(undefined);
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendSessionNotFound(res: ServerResponse, sessionId: string): void {
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      jsonrpc: '2.0',
      error: {
        code: -32001,
        message: `Session ${sessionId} not found — reinitialize to obtain a new session`,
      },
      id: null,
    }),
  );
}

export async function startHttpServer(opts: HttpServerOptions): Promise<Server> {
  const { port, stateless = true, requireBearer = true, scopes = [] } = opts;
  const bindAll = process.env.FERRLABS_MCP_BIND_ALL === '1';
  const host = defaultBindHost(opts.host, bindAll);
  const allowedOrigins = parseList(process.env.FERRLABS_MCP_ALLOWED_ORIGINS);
  const { publicUrl, allowedHosts } = resolvePublicEndpoint({
    publicUrl: opts.publicUrl ?? process.env.FERRLABS_MCP_PUBLIC_URL,
    allowedHosts: parseList(process.env.FERRLABS_MCP_ALLOWED_HOSTS),
    bindHost: host,
    port,
  });
  const authServer =
    opts.authorizationServer ?? process.env.FERRLABS_AUTH_URL ?? 'https://api.ferrlabs.com';
  const validateBearer = opts.validateBearer ?? createBearerValidator(authServer);
  const maxSessions =
    opts.maxSessions ?? positiveInt(process.env.FERRLABS_MCP_MAX_SESSIONS) ?? DEFAULT_MAX_SESSIONS;
  const sessionTtlMs =
    opts.sessionTtlMs ??
    positiveInt(process.env.FERRLABS_MCP_SESSION_TTL_MS) ??
    DEFAULT_SESSION_TTL_MS;
  const sessions = new Map<string, Session>();
  // Sessions being created: counted against the cap before they are inserted.
  let pendingInits = 0;

  function sweepIdleSessions(): void {
    const cutoff = Date.now() - sessionTtlMs;
    for (const [id, session] of sessions) {
      if (session.active === 0 && session.lastSeen < cutoff) {
        sessions.delete(id);
        session.transport.close().catch(() => undefined);
      }
    }
  }

  function sendUnauthorized(res: ServerResponse): void {
    const { wwwAuthenticate, body } = unauthorizedChallenge(
      `${publicUrl}/.well-known/oauth-protected-resource`,
      scopes,
    );
    res.writeHead(401, {
      'Content-Type': 'application/json',
      'WWW-Authenticate': wwwAuthenticate,
    });
    res.end(body);
  }

  function sendResourceMetadata(res: ServerResponse): void {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        resource: publicUrl,
        authorization_servers: [authServer],
        ...(scopes.length > 0 ? { scopes_supported: scopes } : {}),
        bearer_methods_supported: ['header'],
        resource_documentation: 'https://ferrlabs.com',
      }),
    );
  }

  async function createTransport(bearerHash: string): Promise<{
    transport: StreamableHTTPServerTransport;
    disposable?: { server: McpServer; transport: StreamableHTTPServerTransport };
  }> {
    let createdSessionId: string | undefined;
    const transport: StreamableHTTPServerTransport = new StreamableHTTPServerTransport({
      sessionIdGenerator: stateless ? undefined : randomUUID,
      onsessioninitialized: stateless
        ? undefined
        : (newSessionId: string) => {
            createdSessionId = newSessionId;
            sessions.set(newSessionId, { transport, bearerHash, lastSeen: Date.now(), active: 0 });
          },
    });
    transport.onclose = () => {
      if (createdSessionId) sessions.delete(createdSessionId);
    };
    const server = opts.createServer();
    await server.connect(transport);
    return { transport, disposable: stateless ? { server, transport } : undefined };
  }

  async function handleMcpRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const bearerToken = extractBearer(req);
    if (!bearerToken && requireBearer) {
      sendUnauthorized(res);
      return;
    }

    if (bearerToken) {
      const verdict = await validateBearer(bearerToken);
      if (verdict === 'invalid') {
        sendUnauthorized(res);
        return;
      }
      if (verdict === 'unavailable') {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            error: 'temporarily_unavailable',
            error_description: 'Could not validate the bearer token with the authorization server.',
          }),
        );
        return;
      }
    }

    const sessionId = (req.headers['mcp-session-id'] as string | undefined) ?? undefined;
    const bearerHash = hashBearer(bearerToken);
    const session = sessionId ? sessions.get(sessionId) : undefined;
    // A session answers only to the bearer that created it; any other caller
    // gets the same 404 as an unknown id so ids cannot be probed.
    const existing = session && session.bearerHash === bearerHash ? session : undefined;

    if (sessionId && !existing && !stateless) {
      sendSessionNotFound(res, sessionId);
      return;
    }
    if (existing) {
      existing.active += 1;
      existing.lastSeen = Date.now();
      res.once('close', () => {
        existing.active -= 1;
        existing.lastSeen = Date.now();
      });
    }

    if (!existing && !stateless) sweepIdleSessions();
    if (!existing && !stateless && sessions.size + pendingInits >= maxSessions) {
      res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '30' });
      res.end(
        JSON.stringify({
          error: 'too_many_sessions',
          error_description: 'The server is at its session limit, retry later.',
        }),
      );
      return;
    }

    // In stateless mode nothing ever retains what we build here, so the pair
    // has to be torn down once the response is written. Left alone, every
    // request adds an McpServer and a transport that live until the process
    // does.
    const counted = !existing && !stateless;
    if (counted) pendingInits += 1;
    try {
      const { transport, disposable } = existing
        ? { transport: existing.transport }
        : await createTransport(bearerHash);

      const body = await readJsonBody(req);
      try {
        await runWithAuthContext({ bearerToken }, () => transport.handleRequest(req, res, body));
      } finally {
        if (disposable) {
          await disposable.transport.close().catch(() => undefined);
          await disposable.server.close().catch(() => undefined);
        }
      }
    } finally {
      if (counted) pendingInits -= 1;
    }
  }

  function applyCorsHeaders(req: IncomingMessage, res: ServerResponse): void {
    res.setHeader('Vary', 'Origin');
    const allowed = resolveAllowedOrigin(req.headers.origin as string | undefined, allowedOrigins);
    if (!allowed) return;
    res.setHeader('Access-Control-Allow-Origin', allowed);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'authorization, content-type, mcp-session-id, mcp-protocol-version',
    );
    res.setHeader('Access-Control-Expose-Headers', 'mcp-session-id, www-authenticate');
    res.setHeader('Access-Control-Max-Age', '86400');
  }

  const httpServer = createHttpServer((req, res) => {
    applyCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = req.url ?? '/';
    if (url === '/health' || url === '/livez' || url === '/readyz') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', service: 'ferrlabs-mcp' }));
      return;
    }

    if (!isHostAllowed(req.headers.host, allowedHosts)) {
      res.writeHead(421, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Host not allowed' }));
      return;
    }

    if (url === '/.well-known/oauth-protected-resource') {
      sendResourceMetadata(res);
      return;
    }
    if (url === '/mcp' || url.startsWith('/mcp?')) {
      handleMcpRequest(req, res).catch((err) => {
        if (!res.headersSent) {
          const status = err instanceof PayloadTooLargeError ? 413 : 500;
          res.writeHead(status, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
        } else {
          res.end();
        }
      });
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  if (!stateless) {
    const timer = setInterval(sweepIdleSessions, Math.min(sessionTtlMs, 60_000));
    timer.unref();
    httpServer.on('close', () => {
      clearInterval(timer);
      for (const { transport } of sessions.values()) transport.close().catch(() => undefined);
      sessions.clear();
    });
  }

  await new Promise<void>((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(port, host, () => {
      console.error(
        `ferrlabs-mcp HTTP transport listening on http://${host}:${port}/mcp, advertised as ${publicUrl}`,
      );
      resolve();
    });
  });
  return httpServer;
}
