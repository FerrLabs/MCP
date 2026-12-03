import { describe, it, expect, afterEach } from 'vitest';
import { request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { startHttpServer } from '../http.js';

interface Reply {
  status: number;
  body: string;
  sessionId?: string;
}

describe('startHttpServer sessions and bearer parsing', () => {
  let server: Server | undefined;
  let created = 0;

  afterEach(async () => {
    await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
    server = undefined;
    created = 0;
  });

  async function start(
    stateless: boolean,
    extra: { maxSessions?: number; sessionTtlMs?: number } = {},
  ): Promise<number> {
    server = await startHttpServer({
      port: 0,
      host: '127.0.0.1',
      publicUrl: 'https://mcp.ferrlabs.test',
      stateless,
      createServer: () => {
        created += 1;
        return new McpServer({ name: 'test', version: '0.0.0' });
      },
      validateBearer: async () => 'valid',
      ...extra,
    });
    return (server.address() as AddressInfo).port;
  }

  function post(
    port: number,
    message: object,
    headers: Record<string, string> = { Authorization: 'Bearer fl_ok' },
  ): Promise<Reply> {
    return new Promise((resolve, reject) => {
      const req = request(
        {
          host: '127.0.0.1',
          port,
          path: '/mcp',
          method: 'POST',
          headers: {
            Host: 'mcp.ferrlabs.test',
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
            ...headers,
          },
        },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c: string) => (body += c));
          res.on('end', () =>
            resolve({
              status: res.statusCode ?? 0,
              body,
              sessionId: res.headers['mcp-session-id'] as string | undefined,
            }),
          );
        },
      );
      req.on('error', reject);
      req.end(JSON.stringify(message));
    });
  }

  const initialize = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'test', version: '0.0.0' },
    },
  };

  it('answers 404 with a JSON-RPC error for an unknown session in stateful mode', async () => {
    const port = await start(false);
    const res = await post(port, initialize, {
      Authorization: 'Bearer fl_ok',
      'mcp-session-id': 'ghost',
    });
    expect(res.status).toBe(404);
    expect(JSON.parse(res.body)).toMatchObject({
      jsonrpc: '2.0',
      error: { code: -32001, message: expect.stringContaining('Session ghost not found') },
      id: null,
    });
    expect(created).toBe(0);
  });

  it('issues a session id and reuses its transport on the next request', async () => {
    const port = await start(false);
    const first = await post(port, initialize);
    expect(first.status).toBe(200);
    expect(first.sessionId).toEqual(expect.any(String));
    expect(created).toBe(1);

    const second = await post(
      port,
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { Authorization: 'Bearer fl_ok', 'mcp-session-id': first.sessionId as string },
    );
    expect(second.status).toBe(200);
    expect(created).toBe(1);
  });

  it('builds and disposes a fresh server per request in stateless mode', async () => {
    const port = await start(true);
    const first = await post(port, initialize);
    const second = await post(port, initialize);
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(first.sessionId).toBeUndefined();
    expect(created).toBe(2);
  });

  it.each(['Bearer', 'Bearer ', 'Bearer    ', 'Basic abc', 'bearer'])(
    'treats the authorization header %j as no bearer',
    async (header) => {
      const port = await start(true);
      const res = await post(port, initialize, { Authorization: header });
      expect(res.status).toBe(401);
      expect(created).toBe(0);
    },
  );

  it('accepts the bearer scheme case-insensitively and ignores extra spacing', async () => {
    const port = await start(true);
    const res = await post(port, initialize, { Authorization: 'bEaReR   fl_ok' });
    expect(res.status).toBe(200);
  });

  it('rejects a session id used with a different bearer as if it did not exist', async () => {
    const port = await start(false);
    const first = await post(port, initialize);
    const hijack = await post(
      port,
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { Authorization: 'Bearer fl_other', 'mcp-session-id': first.sessionId as string },
    );
    expect(hijack.status).toBe(404);
    const owner = await post(
      port,
      { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} },
      { Authorization: 'Bearer fl_ok', 'mcp-session-id': first.sessionId as string },
    );
    expect(owner.status).toBe(200);
  });

  it('refuses new sessions with 503 once the cap is reached', async () => {
    const port = await start(false, { maxSessions: 2 });
    expect((await post(port, initialize)).status).toBe(200);
    expect((await post(port, initialize)).status).toBe(200);
    const third = await post(port, initialize);
    expect(third.status).toBe(503);
    expect(created).toBe(2);
  });

  it('evicts idle sessions after the TTL and frees their slot', async () => {
    const port = await start(false, { maxSessions: 1, sessionTtlMs: 50 });
    const first = await post(port, initialize);
    expect(first.status).toBe(200);
    await new Promise((r) => setTimeout(r, 120));
    const stale = await post(
      port,
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { Authorization: 'Bearer fl_ok', 'mcp-session-id': first.sessionId as string },
    );
    expect(stale.status).toBe(404);
    expect((await post(port, initialize)).status).toBe(200);
  });

  it('does not evict a session that still has a request open', async () => {
    const port = await start(false, { sessionTtlMs: 50 });
    const first = await post(port, initialize);
    expect(first.status).toBe(200);
    // Hold a standalone SSE stream open past the TTL.
    const stream = request({
      host: '127.0.0.1',
      port,
      path: '/mcp',
      method: 'GET',
      headers: {
        Host: 'mcp.ferrlabs.test',
        Accept: 'text/event-stream',
        Authorization: 'Bearer fl_ok',
        'mcp-session-id': first.sessionId as string,
      },
    });
    stream.on('error', () => undefined);
    await new Promise<void>((resolve) => {
      stream.on('response', () => resolve());
      stream.end();
    });
    await new Promise((r) => setTimeout(r, 150));
    const res = await post(
      port,
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { Authorization: 'Bearer fl_ok', 'mcp-session-id': first.sessionId as string },
    );
    stream.destroy();
    expect(res.status).toBe(200);
  });
});
