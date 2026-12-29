import { describe, it, expect, afterEach } from 'vitest';
import { request, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { startHttpServer } from '../http.js';

interface Reply {
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
}

const HOST = 'mcp.ferrlabs.test';
const ALIAS = 'track.mcp.ferrlabs.test';
const METADATA = '/.well-known/oauth-protected-resource';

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

describe('startHttpServer endpoint paths', () => {
  let server: Server | undefined;
  let port = 0;

  afterEach(async () => {
    delete process.env.FERRLABS_MCP_ALLOWED_HOSTS;
    await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
    server = undefined;
  });

  async function start(publicUrl = `https://${HOST}`): Promise<void> {
    process.env.FERRLABS_MCP_ALLOWED_HOSTS = `${HOST},${ALIAS}`;
    server = await startHttpServer({
      port: 0,
      host: '127.0.0.1',
      publicUrl,
      createServer: () => new McpServer({ name: 'test', version: '0.0.0' }),
      validateBearer: async () => 'valid',
    });
    port = (server.address() as AddressInfo).port;
  }

  function send(path: string, headers: Record<string, string> = {}, message?: object) {
    return new Promise<Reply>((resolve, reject) => {
      const req = request(
        {
          host: '127.0.0.1',
          port,
          path,
          method: message ? 'POST' : 'GET',
          headers: {
            Host: HOST,
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
            ...headers,
          },
        },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c: string) => (body += c));
          res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body }));
        },
      );
      req.on('error', reject);
      req.end(message ? JSON.stringify(message) : undefined);
    });
  }

  async function expectDiscovery(
    path: string,
    host: string,
    metadataPath: string,
    resource: string,
  ): Promise<void> {
    const headers = {
      Host: host,
      'X-Forwarded-Host': 'evil.test',
      'X-Forwarded-Proto': 'http',
      'X-Forwarded-Prefix': '/evil',
      Forwarded: 'host=evil.test;proto=http',
    };
    const challenge = await send(path, headers, initialize);
    expect(challenge.status).toBe(401);
    expect(challenge.headers['www-authenticate']).toContain(
      `resource_metadata="https://${host}${metadataPath}"`,
    );

    const metadata = await send(metadataPath, headers);
    expect(metadata.status).toBe(200);
    expect(JSON.parse(metadata.body)).toMatchObject({ resource });
  }

  it.each(['/', '/?client=a', '/mcp', '/mcp?client=a'])('serves MCP on %s', async (path) => {
    await start();
    const res = await send(path, { Authorization: 'Bearer fl_ok' }, initialize);
    expect(res.status).toBe(200);
    expect(res.body).toContain('"serverInfo"');
  });

  it.each(['/other', '/mcp/', '//', `${METADATA}/other`])('answers 404 on %s', async (path) => {
    await start();
    const res = await send(path, { Authorization: 'Bearer fl_ok' });
    expect(res.status).toBe(404);
  });

  it.each([
    ['/', HOST, METADATA, `https://${HOST}`],
    ['/mcp', HOST, `${METADATA}/mcp`, `https://${HOST}/mcp`],
    ['/', ALIAS, METADATA, `https://${ALIAS}`],
    ['/mcp', ALIAS, `${METADATA}/mcp`, `https://${ALIAS}/mcp`],
  ])('advertises a resource matching %s on %s', async (path, host, metadataPath, resource) => {
    await start();
    await expectDiscovery(path, host, metadataPath, resource);
  });

  it.each([
    ['/tools/mcp', '/tools/mcp'],
    ['/', '/tools/mcp'],
    ['/tools/mcp/mcp', '/tools/mcp/mcp'],
    ['/mcp', '/tools/mcp/mcp'],
  ])('behind a path prefix, advertises on %s the public path %s', async (path, publicPath) => {
    await start(`https://${HOST}/tools/mcp/`);
    await expectDiscovery(path, HOST, `${METADATA}${publicPath}`, `https://${HOST}${publicPath}`);
    const res = await send(path, { Authorization: 'Bearer fl_ok' }, initialize);
    expect(res.status).toBe(200);
  });

  it('refuses a host outside the allowlist on every path', async () => {
    await start();
    for (const path of ['/', '/mcp', METADATA, `${METADATA}/mcp`]) {
      const res = await send(path, { Host: 'evil.test' });
      expect(res.status, path).toBe(421);
    }
  });

  it.each(['/health', '/livez', '/readyz'])('keeps %s open to any host', async (path) => {
    await start();
    const res = await send(path, { Host: '10.0.0.1:3000' });
    expect(res.status).toBe(200);
  });
});
