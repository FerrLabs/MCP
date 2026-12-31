<div align="center">

<h1><img src=".github/logo.svg" alt="" width="48" height="48" align="absmiddle"> FerrLabs MCP</h1>

**Let your AI assistant drive the FerrLabs suite.**

A [Model Context Protocol](https://modelcontextprotocol.io) server exposing FerrFlow, FerrVault,<br />
FerrTrack, FerrGrowth, FerrFleet and FerrLens through the unified FerrLabs API.

[![Latest release](https://img.shields.io/github/v/release/FerrLabs/MCP)](https://github.com/FerrLabs/MCP/releases/latest)
[![CI](https://github.com/FerrLabs/MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/FerrLabs/MCP/actions/workflows/ci.yml)
[![Quality Gate](https://sonar.ferrlabs.com/api/project_badges/measure?project=MCP&metric=alert_status&token=sqb_df3c6923234b4dc9cc88fdd1b251c8a54c3b7903)](https://sonar.ferrlabs.com/dashboard?id=MCP)
[![Maintainability](https://sonar.ferrlabs.com/api/project_badges/measure?project=MCP&metric=sqale_rating&token=sqb_df3c6923234b4dc9cc88fdd1b251c8a54c3b7903)](https://sonar.ferrlabs.com/dashboard?id=MCP)
[![License](https://img.shields.io/github/license/FerrLabs/MCP)](LICENSE)
[![npm](https://img.shields.io/npm/v/@ferrlabs/mcp)](https://www.npmjs.com/package/@ferrlabs/mcp)

[npm](https://www.npmjs.com/package/@ferrlabs/mcp) | [FerrLabs](https://ferrlabs.com) | [Changelog](https://ferrlabs.com/changelog/)

</div>

Runs locally over stdio, or over Streamable HTTP behind a gateway. The first tool call that needs
auth opens a browser for an OAuth loopback flow and saves the token, so there is no environment
variable to set up front.

## Claude Code plugin

Connects Claude Code to the hosted server at `https://mcp.ferrlabs.com`, with nothing to install locally:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrlabs@ferrlabs
```

Then run `/mcp` and authenticate the `ferrlabs` server. Details in the [plugin README](plugins/ferrlabs/README.md).

The same marketplace has one plugin per product, each installed with `/plugin install <name>@ferrlabs`: [ferrvault](plugins/ferrvault/README.md), [ferrtrack](plugins/ferrtrack/README.md), [ferrgrowth](plugins/ferrgrowth/README.md), [ferrfleet](plugins/ferrfleet/README.md) and [ferrlens](plugins/ferrlens/README.md).

## Quick Start

Add to your MCP client configuration (Claude Code, Cursor, etc.):

```json
{
  "mcpServers": {
    "ferrlabs": {
      "command": "npx",
      "args": ["-y", "@ferrlabs/mcp"]
    }
  }
}
```

The first time you call a tool that needs auth, the MCP opens `auth.ferrlabs.com` in your default browser (OAuth 2.0 loopback PKCE). After you click Allow, the token is saved locally and reused for future sessions. No env var required.

### CI / scripted / headless use

Bypass the browser dance by injecting a token directly:

```json
{
  "mcpServers": {
    "ferrlabs": {
      "command": "npx",
      "args": ["-y", "@ferrlabs/mcp"],
      "env": { "FERRLABS_API_TOKEN": "fl_..." }
    }
  }
}
```

Create the token from `app.ferrlabs.com` → Settings → API Tokens. It's forwarded as `x-api-token` to `api.ferrlabs.com`.

## Remote connector

The hosted server lives at `https://mcp.ferrlabs.com`: Streamable HTTP with OAuth sign-in, nothing to install and no token to create. `https://mcp.ferrlabs.com/mcp` works too.

- **Claude (web and desktop):** Settings, Connectors, Add custom connector, then enter the URL and sign in.
- **Claude Code:** `claude mcp add --transport http ferrlabs https://mcp.ferrlabs.com`, then run `/mcp` and authenticate.
- **Other clients:** add a Streamable HTTP server with that URL. The client must support OAuth with dynamic client registration.

Example prompts:

- "List my FerrLabs organizations and give me an overview of each one."
- "Who are the members of my organization, and which teams are they in?"
- "Show me the open FerrTrack issues of a project in my organization."

### Troubleshooting

| Symptom                                    | What to do                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `401`, or the client asks to sign in again | The access token expired or was revoked. Authenticate again from the client.                     |
| `503 temporarily_unavailable`              | The server could not reach the authorization server to check your token. Retry shortly.          |
| A tool answers `403`                       | Your role in the organization does not allow the action.                                         |
| `create_token` or `create_org_token` fails | Both are disabled on the hosted server. Create tokens in [the app](https://app.ferrlabs.com).    |
| A response ends with `[truncated: ...]`    | The result was too large. Ask for a narrower one, such as fewer audit entries or a smaller page. |

[Privacy policy](https://ferrlabs.com/privacy/) and [support](https://ferrlabs.com/contact/).

## MCP servers

This repo ships `@ferrlabs/mcp`, the unified entrypoint (orgs, billing, profile, public stats, docs), and `@ferrlabs/mcp-core`, the shared core every FerrLabs MCP server is built on. The product servers live next to their product. Add only the servers you need to your client config.

| Package           | Repo                                                 | Targets                      | Base URL env         |
| ----------------- | ---------------------------------------------------- | ---------------------------- | -------------------- |
| `@ferrlabs/mcp`   | this repo                                            | `api.ferrlabs.com` (unified) | `API_URL`            |
| `@ferrvault/mcp`  | [FerrVault](https://github.com/FerrLabs/FerrVault)   | `api.ferrvault.com`          | `FERRVAULT_API_URL`  |
| `@ferrtrack/mcp`  | [FerrTrack](https://github.com/FerrLabs/FerrTrack)   | `api.ferrtrack.com`          | `FERRTRACK_API_URL`  |
| `@ferrgrowth/mcp` | [FerrGrowth](https://github.com/FerrLabs/FerrGrowth) | `api.ferrgrowth.com`         | `FERRGROWTH_API_URL` |
| `@ferrfleet/mcp`  | [FerrFleet](https://github.com/FerrLabs/FerrFleet)   | `api.ferrfleet.com`          | `FERRFLEET_API_URL`  |
| `@ferrlens/mcp`   | [FerrLens](https://github.com/FerrLabs/FerrLens)     | `api.ferrlens.com`           | `FERRLENS_API_URL`   |

Tool lists, product variables and development notes for each product server are in the `mcp/` README of its repo. All servers except `@ferrlens/mcp` and `@ferrvault/mcp` share the same auth resolution (env token or OAuth loopback, see below). `@ferrvault/mcp` talks to the FerrVault API, which refuses `fft_*` API tokens; its auth is documented in [FerrVault](https://github.com/FerrLabs/FerrVault/tree/main/mcp). `@ferrlens/mcp` is anonymous: the FerrLens free tools take no account, it never sends a token and never opens the OAuth flow, and the API rate limits each caller by IP. Register several at once:

```json
{
  "mcpServers": {
    "ferrlabs": { "command": "npx", "args": ["-y", "@ferrlabs/mcp"] },
    "ferrvault": { "command": "npx", "args": ["-y", "@ferrvault/mcp"] },
    "ferrtrack": { "command": "npx", "args": ["-y", "@ferrtrack/mcp"] },
    "ferrgrowth": { "command": "npx", "args": ["-y", "@ferrgrowth/mcp"] },
    "ferrfleet": { "command": "npx", "args": ["-y", "@ferrfleet/mcp"] },
    "ferrlens": { "command": "npx", "args": ["-y", "@ferrlens/mcp"] }
  }
}
```

Tools marked **destructive** below are irreversible or high-impact (spend quota, switch live serving, delete data). Every tool also declares MCP `readOnlyHint` / `destructiveHint` annotations (including `activate_subscription` and `update_subscription`, which change paid tiers), so clients can gate on them.

### `@ferrlabs/mcp` (unified)

| Tool                                                                                               | Scope  | Notes                                                                                                                                  |
| -------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `get_stats`, `health_check`, `fetch_docs`                                                          | public | No auth required                                                                                                                       |
| `get_me`, `update_me`, `export_my_account`, `list_my_sessions`, `revoke_my_session`                | auth   | Current user; `update_me` and `revoke_my_session` are **destructive**                                                                  |
| `list_orgs`, `get_org`, `get_org_overview`, `get_org_usage`, `update_org`, `list_org_audit`        | auth   | Organizations; `update_org` is **destructive**                                                                                         |
| `list_org_members`, `invite_org_member`, `remove_org_member`, `update_org_member_role`             | auth   | `invite_org_member` emails an invitation the invitee must accept; `remove_org_member` and `update_org_member_role` are **destructive** |
| `list_teams`, `create_team`, `update_team`, `delete_team`, `add_team_member`, `remove_team_member` | auth   | `update_team`, `delete_team` and `remove_team_member` are **destructive**                                                              |
| `list_projects`, `list_vaults`, `list_issues`                                                      | auth   | Cross-product lists                                                                                                                    |
| `list_subscriptions`, `activate_subscription`, `update_subscription`, `cancel_subscription`        | auth   | `activate_subscription`, `update_subscription` and `cancel_subscription` are **destructive**                                           |
| `list_tokens`, `create_token`, `revoke_token`                                                      | auth   | `create_token` is disabled unless `FERRLABS_MCP_ALLOW_TOKEN_REVEAL=1`; `revoke_token` is **destructive**                               |
| `list_org_tokens`, `create_org_token`, `revoke_org_token`                                          | auth   | `create_org_token` is disabled unless `FERRLABS_MCP_ALLOW_TOKEN_REVEAL=1`; `revoke_org_token` is **destructive**                       |

FerrFlow CLI-specific tools (`dry_run`, `validate_config`, `read_config`, `read_changelog`, `list_release_tags`, `record_event`) were removed in v4.0.0. They required either a local FerrFlow CLI install or HMAC signing the MCP doesn't do. Use the FerrFlow CLI directly or fetch docs via `fetch_docs("ferrflow", "docs/...")`.

## Resources and prompts

Tools are not the only surface. A resource is content a client attaches once and keeps, instead of spending a turn on a tool call and leaving a blob in the transcript.

| Server          | Resource                         | What it holds                                                        |
| --------------- | -------------------------------- | -------------------------------------------------------------------- |
| `@ferrlabs/mcp` | `ferrlabs://org/{slug}/overview` | member count, active and trialing subscriptions per product          |
| `@ferrlabs/mcp` | `ferrlabs://org/{slug}/usage`    | usage metrics and caps per product (current values are zero for now) |

The org resources enumerate themselves, so a client can browse them. Resource handlers call the same fetch functions the tools use, so a path is defined once. Capabilities are declared by the SDK when a resource or prompt is registered, so a server that exposes neither advertises neither. The product servers document their own resources and prompts in their repos.

## Stack

| Component | Technology                         |
| --------- | ---------------------------------- |
| Runtime   | Node.js 22+                        |
| Language  | TypeScript                         |
| MCP SDK   | @modelcontextprotocol/sdk          |
| Transport | stdio (default) or Streamable HTTP |

## Configuration

| Variable                          | Description                                                                                                                                                                                                                                                         | Default                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `API_URL`                         | FerrLabs API base URL (no `/v1` suffix, paths are prefixed in code)                                                                                                                                                                                                 | `https://api.ferrlabs.com`                                                    |
| `FERRLABS_AUTH_URL`               | Auth SPA base URL (where the OAuth browser flow lands)                                                                                                                                                                                                              | `https://auth.ferrlabs.com`                                                   |
| `FERRLABS_API_TOKEN`              | Pre-provisioned token. Bypasses the OAuth flow. Use for CI / scripted environments.                                                                                                                                                                                 | _(unset)_                                                                     |
| `FERRFLOW_API_TOKEN`              | **Deprecated**, accepted as a fallback for backward compatibility with v3.x.                                                                                                                                                                                        | _(unset)_                                                                     |
| `FERRLABS_MCP_NO_OAUTH`           | Set to `1` to disable the OAuth fallback. Then `FERRLABS_API_TOKEN` becomes required.                                                                                                                                                                               | unset                                                                         |
| `FERRLABS_MCP_TOKEN_PATH`         | Override the path where the OAuth-acquired token is persisted.                                                                                                                                                                                                      | `%APPDATA%\ferrlabs\mcp\token.json` / `~/.config/ferrlabs/mcp/token.json`     |
| `FERRLABS_MCP_NO_PERSIST`         | Set to `1` to keep the token in memory only (re-auth on every cold start).                                                                                                                                                                                          | unset                                                                         |
| `FERRLABS_MCP_ALLOWED_API_HOSTS`  | Extra hosts a token may be sent to, comma separated. The FerrLabs product APIs are allowed by default; anything else is refused. Loopback is always allowed.                                                                                                        | unset                                                                         |
| `FERRLABS_MCP_ALLOW_TOKEN_REVEAL` | Set to `1` to let `create_token` mint a token (and `create_server_token` in `@ferrgrowth/mcp`) and return its secret. Off by default: the secret is shown once, so the tool has to put it in its response, and tool results are persisted to the client transcript. | unset                                                                         |
| `FERRLABS_MCP_MAX_TOOL_BYTES`     | Ceiling on a single tool response, in bytes. Beyond it the payload is cut and explicitly marked as incomplete.                                                                                                                                                      | `100000`                                                                      |
| `FERRLABS_MCP_MODE`               | Transport: `stdio` (default) or `http` (Streamable HTTP). `--http` also selects http.                                                                                                                                                                               | `stdio`                                                                       |
| `FERRLABS_MCP_ALLOWED_ORIGINS`    | Origins the HTTP transport answers with CORS headers, comma separated. Unset means no CORS headers are sent.                                                                                                                                                        | unset                                                                         |
| `FERRLABS_MCP_STATEFUL`           | Set to `1` to keep MCP sessions on the HTTP transport. Stateless by default.                                                                                                                                                                                        | unset                                                                         |
| `FERRLABS_MCP_HTTP_TIMEOUT_MS`    | Timeout of outbound requests to the product APIs, in milliseconds.                                                                                                                                                                                                  | `15000`                                                                       |
| `PORT`                            | Port for the HTTP transport (`FERRLABS_MCP_MODE=http`).                                                                                                                                                                                                             | `3000`                                                                        |
| `HOST`                            | Bind address for the HTTP transport.                                                                                                                                                                                                                                | `127.0.0.1` (`0.0.0.0` in the Docker image or with `FERRLABS_MCP_BIND_ALL=1`) |
| `FERRLABS_MCP_PUBLIC_URL`         | URL clients reach the HTTP transport at. Base of the OAuth `resource` and of the 401 challenge, path prefix included; forwarded headers are never read. Required when `HOST` is not loopback.                                                                       | `http://127.0.0.1:$PORT` on loopback                                          |
| `FERRLABS_MCP_ALLOWED_HOSTS`      | Host headers the HTTP transport answers, comma separated, ports ignored. Each one is advertised as itself in OAuth metadata. Anything else gets a 421, except the health endpoints.                                                                                 | the host of `FERRLABS_MCP_PUBLIC_URL`, or the loopback names                  |

### Checking the version

Every server binary prints its name and version and exits when passed `--version` (or `-v`), without starting a transport:

```bash
npx -y @ferrtrack/mcp --version
# ferrtrack 9.5.0
```

Clients get the same value at runtime in the `serverInfo` of the MCP `initialize` response.

### HTTP transport

By default the server runs over stdio. Set `FERRLABS_MCP_MODE=http` (or pass `--http`) to expose the MCP over Streamable HTTP on `HOST:PORT` (`0.0.0.0:3000` by default), which is the mode the Docker image runs. Requests carry the bearer token in the `Authorization` header. Run the HTTP transport behind a gateway (e.g. Traefik) that terminates TLS and applies rate limiting / request-size caps; do not expose it directly on an untrusted network. Each bearer is checked against `GET /auth/me` on the authorization server (`FERRLABS_AUTH_URL`, default `https://api.ferrlabs.com`) before a server is built. Org tokens (`fft_` prefix) that `/auth/me` refuses fall back to `GET /auth/token-info`, which accepts them (a 401, 403 or 404 there rejects the token). A rejected token gets a 401 and an unreachable auth server gets a 503. Accepted tokens are cached for 60 seconds. The token is still forwarded to the product APIs, since the authorization server does not yet issue audience-bound or exchangeable tokens.

Bound to anything other than loopback, the server refuses to start without `FERRLABS_MCP_PUBLIC_URL`. The OAuth resource identifier is built only from that URL and the allowlist, so a forged `Host` or `X-Forwarded-Host` cannot make the server advertise someone else's host, and its hostname is the default `Host` allowlist:

```bash
FERRLABS_MCP_MODE=http HOST=0.0.0.0 FERRLABS_MCP_PUBLIC_URL=https://mcp.ferrlabs.com npx -y @ferrlabs/mcp
```

The MCP endpoint answers on both `/` and `/mcp`. The canonical URL is the root (`https://mcp.ferrlabs.com`), and `/mcp` is an alias. The OAuth `resource` follows the URL the client used:

| MCP URL            | `resource`         | Protected resource metadata                 |
| ------------------ | ------------------ | ------------------------------------------- |
| `https://host`     | `https://host`     | `/.well-known/oauth-protected-resource`     |
| `https://host/mcp` | `https://host/mcp` | `/.well-known/oauth-protected-resource/mcp` |

`host` is the request's `Host` when it is in the allowlist. The scheme and port always come from `FERRLABS_MCP_PUBLIC_URL`.

### Self-hosting

`@ferrlabs/mcp-core` carries the HTTP transport, so the same settings apply to every server built on it. Set `FERRLABS_MCP_PUBLIC_URL` to the URL your users type:

| `FERRLABS_MCP_PUBLIC_URL`       | Clients connect to                     |
| ------------------------------- | -------------------------------------- |
| `https://mcp.example.com`       | `https://mcp.example.com` or `.../mcp` |
| `https://example.com/mcp`       | `https://example.com/mcp`              |
| `https://example.com/tools/mcp` | `https://example.com/tools/mcp`        |

With a path in the public URL, the reverse proxy may forward it or strip it. It must also route `/.well-known/oauth-protected-resource/<path>`, unchanged, to the server: RFC 9728 puts the well-known segment before the path.

Point the server at your own deployment:

| Variable                         | Set it to                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| `FERRLABS_AUTH_URL`              | Your authorization server: it serves the OAuth discovery metadata and `GET /auth/me`.        |
| `API_URL`                        | Your API. Product servers have their own variable, listed under [MCP servers](#mcp-servers). |
| `FERRLABS_MCP_ALLOWED_API_HOSTS` | Your API hostname, otherwise the server refuses to send tokens to it.                        |

### How auth resolution works

On the first authenticated tool call, the MCP looks for a token in this order:

1. In-memory cache (set during this MCP process's lifetime)
2. `FERRLABS_API_TOKEN` (or `FERRFLOW_API_TOKEN`) env var
3. Persisted token file (`FERRLABS_MCP_TOKEN_PATH`)
4. **OAuth 2.0 loopback PKCE flow**: opens the user's browser at `FERRLABS_AUTH_URL` (`auth.ferrlabs.com`, the login SPA), captures the callback on `http://127.0.0.1:54321/cb`, then exchanges the code for a session token via `POST /v1/auth/exchange` on `API_URL` (`api.ferrlabs.com`). Token is persisted to step 3 for future sessions.

If you set `FERRLABS_MCP_NO_OAUTH=1`, step 4 is skipped, which is what you want in CI where opening a browser would hang.

> **Auth host split.** `auth.ferrlabs.com` is the user-facing login SPA (where the browser `authorize` step lands); `api.ferrlabs.com` performs the token exchange and serves the OAuth discovery metadata used by the HTTP transport. Configure `FERRLABS_AUTH_URL` for the former and `API_URL` for the latter. They are not interchangeable.

## Smoke test

`pnpm smoke` builds the server, spawns it over stdio, runs the MCP `initialize`/`tools/list` handshake, then calls `health_check` and `get_stats` against the real `api.ferrlabs.com`. Useful to confirm the server boots, registers all tools, and the API is reachable. Exits non-zero on any failure.

```
[PASS] initialize handshake, serverInfo: ferrlabs@6.5.0
[PASS] tools/list, N tools registered
[PASS] tools/call health_check, {"status":"ready", ...}
[PASS] tools/call get_stats, total_releases=N

Smoke: 4/4 OK
```

## FerrVault MCP

`@ferrvault/api-mcp` was merged into `@ferrvault/mcp`, which now talks to the FerrVault API directly instead of the unified FerrLabs API. The former `@ferrvault/mcp` tools (`get_vault`, `list_secrets`, `create_secret`, ...) are gone, replaced by the `*_ferrvault_*` tools. See the [FerrVault MCP README](https://github.com/FerrLabs/FerrVault/tree/main/mcp).

## Reading response headers

`apiRequest` from `@ferrlabs/mcp-core` returns the parsed body only. When a tool needs a response header such as `X-Total-Count`, call `apiRequestWithHeaders`, which takes the same arguments and returns `{ data, headers }`, where `headers` is the standard `Headers` object.

```ts
const { data, headers } = await apiRequestWithHeaders<Issue[]>('/issues', { token });
const total = headers.get('x-total-count');
```

`headers.get` returns `null` when the API did not send the header. Errors, redirects and host checks behave exactly as in `apiRequest`.

## Migrating the sub-MCP package names

The four product sub-MCPs moved to their product's npm scope in 8.0.0. The unified server and the shared core did not move.

| Old name               | New name          |
| ---------------------- | ----------------- |
| `@ferrlabs/mcp-vault`  | `@ferrvault/mcp`  |
| `@ferrlabs/mcp-track`  | `@ferrtrack/mcp`  |
| `@ferrlabs/mcp-growth` | `@ferrgrowth/mcp` |
| `@ferrlabs/mcp-fleet`  | `@ferrfleet/mcp`  |
| `@ferrlabs/mcp`        | unchanged         |
| `@ferrlabs/mcp-core`   | unchanged         |

Update the package name in your MCP client config; nothing else changes. Tools, arguments and environment variables are identical, and the servers still target the same product APIs.

npm has no redirect for a renamed package. The old names stay installable at 7.0.2 forever and are deprecated with a pointer here, but they receive no further releases, security fixes included. Move off them.

The binaries were renamed to match, so `ferrlabs-mcp-track` is now `ferrtrack-mcp`. That matters only if you invoke them directly rather than through `npx`. The GHCR images moved the same way, from `ghcr.io/ferrlabs/mcp-track` to `ghcr.io/ferrlabs/ferrtrack-mcp`; the old image tags stay published but stop receiving new versions.

## Migrating from `@ferrflow/mcp` v3.x

v4.0.0 renames the package and points the MCP at the unified FerrLabs API. To migrate:

1. Replace `@ferrflow/mcp` with `@ferrlabs/mcp` in your MCP client config.
2. Rename `FERRFLOW_API_TOKEN` → `FERRLABS_API_TOKEN` (the old name still works for one release).
3. If you were overriding `API_URL=https://api.ferrflow.com`, drop the override. The default is now `https://api.ferrlabs.com`.

Tokens issued by the legacy FerrFlow-only API are not valid against the unified API. Create a fresh one from `app.ferrlabs.com`.

## License

Mozilla Public License 2.0, see [LICENSE](LICENSE).
