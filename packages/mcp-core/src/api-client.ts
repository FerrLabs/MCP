import { invalidateToken } from './auth/index.js';
import { assertCredentialTarget, UntrustedApiHostError } from './credential-target.js';
import { fetchWithTimeout } from './http.js';

export { UntrustedApiHostError };

const DEFAULT_API_URL = process.env.API_URL ?? 'https://api.ferrlabs.com';

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string;
  /**
   * Override the API base URL for this call. Sub-MCPs targeting per-product
   * APIs (e.g. `api.ferrgrowth.com`, `api.ferrfleet.com`) set this on each
   * tool call. Falls back to `API_URL` env var, then `api.ferrlabs.com`.
   */
  baseUrl?: string;
  /**
   * Extra headers merged into the request, after the defaults and before the
   * credential headers. Product APIs that negotiate a contract version use
   * this to send their own header, e.g. `x-ferrfleet-api-version`.
   */
  headers?: Record<string, string>;
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | undefined,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export class InvalidApiPathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidApiPathError';
  }
}

function assertNoDotSegments(path: string): void {
  const [pathname = ''] = path.split(/[?#]/, 1);
  const segments = pathname
    .replace(/[\t\n\r]/g, '')
    .split(/[\\/]/)
    .map((segment) => segment.replace(/%2e/gi, '.'));
  if (segments.some((segment) => segment === '.' || segment === '..')) {
    throw new InvalidApiPathError(`refusing a request path with a dot segment: ${path}`);
  }
}

function serializeBody(body: unknown): FormData | string | undefined {
  if (body instanceof FormData) return body;
  return body ? JSON.stringify(body) : undefined;
}

export interface ApiResponse<T> {
  data: T;
  headers: Headers;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { data } = await apiRequestWithHeaders<T>(path, options);
  return data;
}

export async function apiRequestWithHeaders<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, token, baseUrl, headers: extraHeaders } = options;
  const base = baseUrl ?? DEFAULT_API_URL;
  assertNoDotSegments(path);
  const url = `${base}${path}`;

  if (token) assertCredentialTarget(url);

  const isFormData = body instanceof FormData;
  const headers: Record<string, string> = {
    'User-Agent': 'ferrlabs-mcp/4.0.0',
  };
  if (!isFormData) headers['Content-Type'] = 'application/json';

  for (const [name, value] of Object.entries(extraHeaders ?? {})) {
    headers[name] = value;
  }

  if (token) {
    headers['x-api-token'] = token;
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetchWithTimeout(url, {
    method,
    headers,
    body: serializeBody(body),
    // Redirects are followed with the credential headers still attached, so a
    // 3xx off an API host walks the token to wherever Location points. No
    // route in these APIs redirects, so treat one as the anomaly it is.
    redirect: 'manual',
  });

  if (res.status >= 300 && res.status < 400) {
    throw new UntrustedApiHostError(
      `refusing to follow a redirect (HTTP ${res.status}) returned by ${url}`,
    );
  }

  if (res.status === 204) {
    return { data: undefined as T, headers: res.headers };
  }

  if (res.status === 401 && token) {
    const cleared = await invalidateToken(token);
    throw new UnauthorizedError(
      cleared
        ? 'Stored token rejected by the FerrLabs API (likely revoked or expired). The stored token has been cleared — retry the call to trigger a fresh OAuth login.'
        : 'Token rejected by the FerrLabs API. It was not read from the token file, so nothing was cleared: check the token you supplied.',
    );
  }

  const raw = await res.text();
  let data: unknown = undefined;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`API non-JSON response (HTTP ${res.status}): ${raw.slice(0, 200)}`);
    }
  }

  if (!res.ok) {
    const payload = data as { error?: string; message?: string; code?: string } | undefined;
    const errMsg = payload?.error ?? payload?.message ?? `API error: HTTP ${res.status}`;
    throw new ApiRequestError(errMsg, res.status, payload?.code);
  }

  return { data: data as T, headers: res.headers };
}
