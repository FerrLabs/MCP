/**
 * Hosts a FerrLabs credential may be sent to.
 *
 * Every base URL in this repo comes from an environment variable, so without
 * a check a typo or a half-controlled variable forwards the token to whatever
 * host it names. Extend with `FERRLABS_MCP_ALLOWED_API_HOSTS` (comma
 * separated) for a self-hosted deployment.
 */
const DEFAULT_ALLOWED_API_HOSTS = [
  'api.ferrlabs.com',
  'api.ferrvault.com',
  'api.ferrtrack.com',
  'api.ferrgrowth.com',
  'api.ferrfleet.com',
  'api.ferrlens.com',
];

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

export class UntrustedApiHostError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UntrustedApiHostError';
  }
}

function allowedApiHosts(): string[] {
  const extra = (process.env.FERRLABS_MCP_ALLOWED_API_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter((h) => h.length > 0);
  return [...DEFAULT_ALLOWED_API_HOSTS, ...extra];
}

/**
 * Refuse to attach a credential to a request leaving for an unexpected host,
 * or travelling in clear off the loopback interface.
 *
 * @throws {UntrustedApiHostError}
 */
export function assertCredentialTarget(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new UntrustedApiHostError(`refusing to send a token to a malformed URL: ${url}`);
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const loopback = LOOPBACK_HOSTS.has(host);

  if (!loopback && parsed.protocol !== 'https:') {
    throw new UntrustedApiHostError(
      `refusing to send a token in clear over ${parsed.protocol}// to ${host}`,
    );
  }

  if (!loopback && !allowedApiHosts().includes(host)) {
    throw new UntrustedApiHostError(
      `refusing to send a token to ${host}, which is not an allowed FerrLabs API host. Set FERRLABS_MCP_ALLOWED_API_HOSTS to permit it.`,
    );
  }
}
