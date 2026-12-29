import { describe, it, expect } from 'vitest';
import {
  hostnameOf,
  isHostAllowed,
  resolvePublicEndpoint,
  resourceOrigin,
  resourceSuffix,
} from '../http-host.js';

describe('hostnameOf', () => {
  it.each([
    ['[::1]:3000', '[::1]'],
    ['[::1]', '[::1]'],
    ['localhost:3000', 'localhost'],
    ['localhost', 'localhost'],
    ['MCP.ferrlabs.com:443', 'mcp.ferrlabs.com'],
  ])('reads %s as %s', (header, expected) => {
    expect(hostnameOf(header)).toBe(expected);
  });

  it.each(['', '[::1', 'a b', 'evil.test/x', 'user@host', 'host:port'])(
    'rejects the malformed header %j',
    (header) => {
      expect(hostnameOf(header)).toBeUndefined();
    },
  );
});

describe('isHostAllowed', () => {
  it('matches an IPv6 Host against the same IPv6 entry only', () => {
    expect(isHostAllowed('[::1]:3000', ['[::1]'])).toBe(true);
    expect(isHostAllowed('[::2]:3000', ['[::1]'])).toBe(false);
    expect(isHostAllowed('[::1]:3000', ['localhost'])).toBe(false);
  });

  it('does not let a malformed header collapse into a matching token', () => {
    expect(isHostAllowed('[', ['['])).toBe(false);
    expect(isHostAllowed('[::1', ['[::1]'])).toBe(false);
  });

  it('rejects everything when the allowlist is empty', () => {
    expect(isHostAllowed('mcp.ferrlabs.com', [])).toBe(false);
  });

  it('rejects a missing Host header', () => {
    expect(isHostAllowed(undefined, ['mcp.ferrlabs.com'])).toBe(false);
  });
});

describe('resolvePublicEndpoint', () => {
  const bindAll = { bindHost: '0.0.0.0', port: 3000 };

  it('uses the public URL origin and allows only its host by default', () => {
    expect(
      resolvePublicEndpoint({
        ...bindAll,
        publicUrl: 'https://mcp.ferrlabs.com/',
        allowedHosts: [],
      }),
    ).toEqual({
      publicUrl: 'https://mcp.ferrlabs.com',
      pathPrefix: '',
      allowedHosts: ['mcp.ferrlabs.com'],
    });
  });

  it.each([
    ['https://their.host/mcp', '/mcp'],
    ['https://their.host/tools/mcp/', '/tools/mcp'],
    ['https://their.host/tools/mcp?a=b#c', '/tools/mcp'],
  ])('keeps the path of %s as the prefix', (publicUrl, pathPrefix) => {
    expect(resolvePublicEndpoint({ ...bindAll, publicUrl, allowedHosts: [] })).toMatchObject({
      publicUrl: 'https://their.host',
      pathPrefix,
    });
  });

  it('normalises explicit allowlist entries, ports and brackets included', () => {
    expect(
      resolvePublicEndpoint({
        ...bindAll,
        publicUrl: 'https://mcp.ferrlabs.com',
        allowedHosts: ['MCP.ferrlabs.com:443', '[::1]:3000'],
      }).allowedHosts,
    ).toEqual(['mcp.ferrlabs.com', '[::1]']);
  });

  it('defaults to a loopback URL and loopback hosts when bound to loopback', () => {
    expect(
      resolvePublicEndpoint({
        publicUrl: undefined,
        allowedHosts: [],
        bindHost: '127.0.0.1',
        port: 4000,
      }),
    ).toEqual({
      publicUrl: 'http://127.0.0.1:4000',
      pathPrefix: '',
      allowedHosts: ['127.0.0.1', 'localhost', '[::1]'],
    });
  });

  it('refuses a non-loopback bind without a public URL', () => {
    expect(() =>
      resolvePublicEndpoint({
        ...bindAll,
        publicUrl: undefined,
        allowedHosts: ['mcp.ferrlabs.com'],
      }),
    ).toThrow(/FERRLABS_MCP_PUBLIC_URL/);
  });

  it('refuses a public URL that is not http or https', () => {
    expect(() =>
      resolvePublicEndpoint({ ...bindAll, publicUrl: 'ftp://mcp.ferrlabs.com', allowedHosts: [] }),
    ).toThrow(/http or https/);
  });

  it('refuses a malformed allowlist entry instead of dropping it', () => {
    expect(() =>
      resolvePublicEndpoint({
        ...bindAll,
        publicUrl: 'https://mcp.ferrlabs.com',
        allowedHosts: ['a b'],
      }),
    ).toThrow(/invalid entry/);
  });
});

describe('resourceOrigin', () => {
  const endpoint = {
    publicUrl: 'https://mcp.ferrtrack.test',
    pathPrefix: '',
    allowedHosts: ['mcp.ferrtrack.test', 'track.mcp.ferrlabs.test'],
  };

  it.each([
    ['mcp.ferrtrack.test', 'https://mcp.ferrtrack.test'],
    ['track.mcp.ferrlabs.test', 'https://track.mcp.ferrlabs.test'],
    ['TRACK.mcp.ferrlabs.test:8443', 'https://track.mcp.ferrlabs.test'],
    ['evil.test', 'https://mcp.ferrtrack.test'],
    ['user@track.mcp.ferrlabs.test', 'https://mcp.ferrtrack.test'],
    [undefined, 'https://mcp.ferrtrack.test'],
  ])('resolves the Host %j to %s', (header, expected) => {
    expect(resourceOrigin(header, endpoint)).toBe(expected);
  });

  it('keeps the port of the public URL, never the one of the request', () => {
    expect(
      resourceOrigin('localhost:9999', {
        publicUrl: 'http://127.0.0.1:3000',
        pathPrefix: '',
        allowedHosts: ['127.0.0.1', 'localhost'],
      }),
    ).toBe('http://localhost:3000');
  });
});

describe('resourceSuffix', () => {
  it.each([
    ['/', '', ''],
    ['/mcp', '', '/mcp'],
    ['/tools/mcp', '/tools/mcp', ''],
    ['/tools/mcp/', '/tools/mcp', ''],
    ['/tools/mcp/mcp', '/tools/mcp', '/mcp'],
    ['/', '/tools/mcp', ''],
    ['/mcp', '/tools/mcp', '/mcp'],
    ['/mcp', '/mcp', ''],
    ['/mcp/mcp', '/mcp', '/mcp'],
  ])('reads %j under the prefix %j as %j', (path, prefix, suffix) => {
    expect(resourceSuffix(path, prefix)).toBe(suffix);
  });

  it.each([
    ['/other', ''],
    ['/mcp/', ''],
    ['//', ''],
    ['/tools/mcpx', '/tools/mcp'],
    ['/tools', '/tools/mcp'],
    ['/tools/mcp/other', '/tools/mcp'],
  ])('rejects %j under the prefix %j', (path, prefix) => {
    expect(resourceSuffix(path, prefix)).toBeUndefined();
  });
});
