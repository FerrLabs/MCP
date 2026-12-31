# Changelog

All notable changes to `mcp` will be documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [10.20.1] - 2026-12-31

### Bug Fixes

- fix(plugin): connect hosted plugins to the root MCP URL (#561)

## [10.20.0] - 2026-12-31

### Features

- feat(plugin): add FerrLabs Claude Code plugin marketplace (#553)

## [10.19.1] - 2026-12-29

### Refactoring

- refactor(tools): move the annotated tool registration into mcp-core (#558)

## [10.19.0] - 2026-12-29

### Features

- feat(tools): declare a title and safety annotations on every tool (#555)

## [10.18.0] - 2026-12-29

### Features

- feat(http): serve the MCP endpoint at the root URL and under a path prefix (#554)

### Bug Fixes

- fix(tools): make tool and resource descriptions match the API (#556)

## [10.17.5] - 2026-12-04

### Bug Fixes

- fix(core): drop unused exports flagged by knip (#534)

## [10.17.4] - 2026-12-04

### Bug Fixes

- fix(deps): bump cross-spawn to a patched release (#535)

## [10.17.3] - 2026-11-28

### Bug Fixes

- fix(core): clear the remaining Sonar violations (#519)

## [10.17.2] - 2026-11-27

### Bug Fixes

- fix(sonar): count tests as tests, fix open issues, raise coverage (#515)

## [10.17.1] - 2026-11-23

### Bug Fixes

- fix(docker): install corepack explicitly, Node 26 no longer bundles it (#510)

## [10.17.0] - 2026-11-23

### Features

- feat(mcp-core): expose response headers via apiRequestWithHeaders (#509)

## [10.16.0] - 2026-11-18

### Features

- feat(mcp-core): accept live org tokens via /auth/token-info fallback (#500)

## [10.15.0] - 2026-11-10

### Features

- feat(mcp-core): advertise the scopes a server needs in its OAuth metadata (#491)

## [10.14.5] - 2026-11-09

### Refactoring

- refactor: apply sonar quick wins (#489)

## [10.14.4] - 2026-10-31

### Bug Fixes

- fix(oauth): check exchange host against the allowlist and ignore stray callbacks (#482)

## [10.14.3] - 2026-10-26

### Bug Fixes

- fix(transport): validate the bearer before building a server (#474)

## [10.14.2] - 2026-10-25

### Bug Fixes

- fix(core): reject dot segments in API request paths (#470)

## [10.14.1] - 2026-10-24

### Bug Fixes

- fix(deps): override vulnerable transitive deps flagged by pnpm audit (#469)

## [10.14.0] - 2026-10-20

### Features

- feat(tokens): accept an org allowlist in create_token (#457)

## [10.13.0] - 2026-10-14

### Features

- feat(ferrfleet-mcp): add marketplace import and connector tools (#446)

## [10.12.0] - 2026-10-13

### Features

- feat(ferrfleet-mcp): list GitHub installations and create the GitHub connector (#445)

## [10.11.0] - 2026-10-13

### Features

- feat(ferrfleet-mcp): list and set repository bindings of an agent (#444)

## [10.10.0] - 2026-10-13

### Features

- feat(ferrfleet-mcp): add list_runner_pools and runner_pool_id on update_agent (#442)

## [10.9.0] - 2026-10-13

### Features

- feat(ferrfleet-mcp): add create_agent tool (#440)

## [10.8.1] - 2026-10-11

### Bug Fixes

- fix(ferrfleet-mcp): accept the org ids FerrLabs issues (#435)

## [10.8.0] - 2026-10-11

### Features

- feat(ferrfleet-mcp): choose the organization per tool call (#430)

## [10.7.0] - 2026-10-11

### Features

- feat(ferrfleet): send x-ferrfleet-org header when FERRFLEET_ORG_ID is set (#429)

## [10.6.0] - 2026-10-11

### Features

- feat(ferrvault-api-mcp): add create_ferrvault_vault and create_ferrvault_environment tools (#427)

## [10.5.0] - 2026-10-10

### Features

- feat(mcp): update_agent and org token tools (#428)

## [10.4.0] - 2026-10-07

### Features

- feat(vault): add secret copy and service token tools to @ferrvault/api-mcp (#424)

## [10.3.0] - 2026-10-07

### Features

- feat(vault): add secret request tools to @ferrvault/api-mcp (#422)

## [10.2.0] - 2026-10-07

### Features

- feat(vault): add @ferrvault/api-mcp for the FerrVault product API (#421)

## [10.1.0] - 2026-10-03

### Features

- feat(lens): add the @ferrlens/mcp server (#412)

## [10.0.1] - 2026-10-03

### Bug Fixes

- fix(mcp): extract fetch_docs content from the docs article and cache pages (#410)
- fix: restore the node 22 engines floor (#411)

## [10.0.0] - 2026-10-03

### Breaking Changes

- fix(track)!: prefix the FerrTrack issue and project list tools (#408)

### Features

- feat(core): add a --version flag to every server (#406)

### Bug Fixes

- fix(mcp): send invite_org_member to the invitations endpoint (#407)

## [9.5.0] - 2026-10-03

### Features

- feat(growth): upload media through the MCP (#405)

## [9.4.1] - 2026-10-03

### Bug Fixes

- fix(growth): expose form destinations and stop sending an ignored submissions limit (#404)

## [9.4.0] - 2026-10-03

### Features

- feat(growth): add blog post, email template and media tools (#398)

### Bug Fixes

- fix(growth): send get_analytics_summary's window as range_days (#401)

## [9.3.0] - 2026-10-03

### Features

- feat(growth): add site admin tools and fix get_form (#399)

## [9.2.0] - 2026-10-03

### Features

- feat(growth): add funnel, realtime, heatmap, tracking and contact tools (#397)

## [9.1.0] - 2026-10-03

### Features

- feat(growth): add page-level and bulk SEO audit tools (#396)

## [9.0.0] - 2026-09-29

### Breaking Changes

- fix(transport)!: take the OAuth resource from FERRLABS_MCP_PUBLIC_URL and parse Host headers properly (#387)

## [8.2.1] - 2026-09-29

### Bug Fixes

- fix(release): drop the pnpm flags that pnpm 12 rejects (#386)

## [8.2.0] - 2026-09-20

### Features

- feat(mcp): expose resources and prompts alongside the tools (#358)

## [8.1.1] - 2026-09-20

### Bug Fixes

- fix(track,growth): negotiate the API contract by date header instead of a v1 prefix (#355)

## [8.1.0] - 2026-09-07

### Features

- feat(core): cap tool responses instead of dumping the whole payload into the context (#336)

## [8.0.6] - 2026-09-07

### Bug Fixes

- fix(mcp): refuse to mint an API token unless the operator opted into the transcript exposure (#334)

## [8.0.5] - 2026-09-07

### Bug Fixes

- fix(core): release the listener and the per-request server both transports leaked (#333)

## [8.0.4] - 2026-09-07

### Bug Fixes

- fix(core): stop leaking credentials through baseUrl, redirects and shared token state (#331)

## [8.0.3] - 2026-09-05

### Bug Fixes

- perf(ci): cancel superseded pull request runs (#328)

## [8.0.2] - 2026-09-04

### Bug Fixes

- fix(fleet): negotiate the API contract by date header instead of a v1 prefix (#323)

## [8.0.1] - 2026-09-03

### Bug Fixes

- fix(docker): build mcp-core before the workspace install injects it (#322)

## [8.0.0] - 2026-09-03

### Breaking Changes

- refactor!: move product sub-MCPs to their product npm scope (#319)

## [7.0.2] - 2026-09-03

### Bug Fixes

- fix(deps): pin fast-uri, hono, nanoid and qs above their advisories (#321)

## [7.0.1] - 2026-08-12

### Bug Fixes

- fix(docker): injecte les paquets du workspace dans l'image au lieu d'un lien mort (#265)
- fix(ci): accorde pull-requests write au job appelant les reusables (#260)

## [7.0.0] - 2026-08-09

### Breaking Changes

- feat!: appelle l'API FerrLabs à la racine, sans préfixe /v1 (#233)

## [6.5.5] - 2026-07-23

### Bug Fixes

- fix(ci): repair renovate-rebase.yml truncated by the pin sweep (#218)

## [6.5.4] - 2026-07-17

### Bug Fixes

- fix(ci): move pnpm overrides to workspace and patch hono (#209)

## [6.5.3] - 2026-06-13

### Bug Fixes

- fix(transport): harden HTTP transport CORS, bind, host, and body size (#188)

## [6.5.2] - 2026-06-12

### Bug Fixes

- fix(http): add timeout and redirect control to outbound fetch calls (#186)

## [6.5.1] - 2026-06-12

### Bug Fixes

- fix(server): read MCP server version from package.json at runtime (#183)

## [6.5.0] - 2026-06-06

### Features

- feat(mcp): admin tools — org/members/teams/billing/sessions/profile + gets/updates (#165)

## [6.4.1] - 2026-06-06

### Bug Fixes

- fix(http): emit RFC 6749 OAuth error body on 401 so mcp-remote can authenticate (#164)

## [6.4.0] - 2026-05-25

### Features

- feat(mcp): round out CRUD across vault, track, growth sub-MCPs (#150)

## [6.3.3] - 2026-05-25

### Bug Fixes

- fix(mcp-core): port-fallback works on EADDRINUSE (was async-reject vs sync try/catch) (#153)

## [6.3.2] - 2026-05-23

### Bug Fixes

- fix(mcp-core): handle CORS preflight so browser clients can authenticate (#148)

## [6.3.1] - 2026-05-22

### Bug Fixes

- fix(mcp-track): hit api.ferrtrack.com with real route shapes; add project tools (#147)

## [6.3.0] - 2026-05-22

### Features

- feat(mcp): broaden sub-MCP tool surfaces across vault, track, growth, fleet (#145)

## [6.2.2] - 2026-05-22

### Bug Fixes

- fix(mcp-core): clear persisted token + cache on 401 and retry OAuth on next call (#139)

## [6.2.1] - 2026-05-22

### Bug Fixes

- fix(http): point OAuth discovery at api.ferrlabs.com (auth.ferrlabs.com is the SPA, not metadata) (#136)

## [6.2.0] - 2026-05-21

### Features

- feat(http): OAuth protected-resource discovery — 401 + WWW-Authenticate triggers client OAuth flow (#128)

## [6.1.0] - 2026-05-21

### Features

- feat: add @ferrlabs/mcp-track, @ferrlabs/mcp-growth, @ferrlabs/mcp-fleet sub-MCPs (#127)

## [6.0.0] - 2026-05-21

### Breaking Changes

- feat(workspace)!: split MCP into pnpm workspace with shared mcp-core + sub-MCPs (#126)

## [5.2.5] - 2026-05-21

### Bug Fixes

- fix(http): return 404 on unknown session-id so clients can re-init transparently (#125)

## [5.2.4] - 2026-05-21

### Bug Fixes

- fix(api-client): forward token via Authorization Bearer too + surface non-JSON errors (#124)

## [5.2.3] - 2026-05-21

### Bug Fixes

- fix(docker): reuse node:alpine's built-in UID 1000 user (no addgroup conflict) (#123)

## [5.2.2] - 2026-05-21

### Bug Fixes

- fix(docker): pin app user to UID 1000 so K8s runAsNonRoot validates (#122)

## [5.2.1] - 2026-05-20

### Bug Fixes

- fix(docker): disable husky postinstall in Dockerfile build (no .git in context) (#121)

## [5.2.0] - 2026-05-20

### Features

- feat(transport): dual-transport — stdio default + Streamable HTTP for hosted use (#120)

## [5.1.1] - 2026-05-19

### Bug Fixes

- fix(auth): use rundll32 on Windows to avoid cmd & parsing breaking the OAuth URL (#119)

## [5.1.0] - 2026-05-19

### Features

- feat(auth): OAuth 2.0 loopback PKCE flow + persistence (closes #113) (#117)

## [Unreleased]

### Features

- feat(auth): OAuth 2.0 loopback PKCE flow on first authenticated tool call — the MCP opens `auth.ferrlabs.com` in the user's browser, captures the callback on a loopback port, and persists the token. No more manual `FERRLABS_API_TOKEN` paste for desktop users (#113)
- feat(auth): token persistence per OS conventions (`%APPDATA%\ferrlabs\mcp\token.json` on Windows, `~/.config/ferrlabs/mcp/token.json` on Linux, `~/Library/Application Support/...` on macOS). File mode `0600` on Unix.
- feat(auth): new env knobs — `FERRLABS_AUTH_URL` (override auth host), `FERRLABS_MCP_NO_OAUTH=1` (disable OAuth fallback for CI), `FERRLABS_MCP_TOKEN_PATH` (override persistence path), `FERRLABS_MCP_NO_PERSIST=1` (in-memory only)
- `FERRLABS_API_TOKEN` still works and short-circuits the OAuth dance — safe to keep in CI configs

## [5.0.0] - 2026-05-19

### Breaking Changes

- feat(license)!: relicense from MIT to MPL-2.0 to match FerrFlow (#116)

## [4.0.0] - 2026-05-19

### Breaking Changes

- feat!: rename package from `@ferrflow/mcp` to `@ferrlabs/mcp` (#111)
- feat!: default `API_URL` is now `https://api.ferrlabs.com` (was `https://api.ferrflow.com`) (#111)
- feat!: prefer `FERRLABS_API_TOKEN`; `FERRFLOW_API_TOKEN` accepted as a fallback for one release (#111)
- feat!: authenticated endpoint paths now use the `/v1` prefix to match the unified FerrLabs API router (#111)
- feat!: `revoke_token` switched from `POST /tokens/{id}/revoke` to `DELETE /v1/auth/tokens/{id}` (#111)
- feat!: drop FerrFlow CLI-specific tools — `dry_run`, `validate_config`, `read_config`, `read_changelog`, `list_release_tags`, `record_event` removed. They required either a local FerrFlow CLI install or HMAC-signed payloads the MCP doesn't produce. The MCP is now platform-focused; product-specific docs are reachable via `fetch_docs`. (#111)

### Features

- feat(tools): add `list_orgs` and `list_projects` (FerrLabs organizations + projects) (#111)
- feat(tools): add `list_vaults` (FerrVault — secrets management) (#111)
- feat(tools): add `list_issues` (FerrTrack — issue tracker) (#111)
- feat(tools): add `list_subscriptions` (per-product subscription status) (#111)
- feat(tools): add `fetch_docs(product, slug)` — fetch documentation/marketing pages from any FerrLabs product site (ferrflow, ferrvault, ferrtrack, ferrgrowth, ferrfleet, ferrlens, ferrlabs) (#111)

## [3.2.2] - 2026-04-21

### Bug Fixes

- fix(ci): downgrade release.yml pnpm action v6->v5 + FERRFLOW_TOKEN fallback (#94)
- fix(ci): downgrade pnpm/action-setup v6 -> v5 with pinned version (#93)
- fix(ci): rebrand GHCR + GitHub URLs from ferrflow-org to ferrlabs (#91)

## [3.2.1] - 2026-04-01

## [3.2.0] - 2026-04-01

### Features

- feat(tools): add validate_config tool (#67)

## [3.1.0] - 2026-04-01

### Features

- feat: publish @ferrflow/mcp to npm on release (#64)

## [3.0.0] - 2026-04-01

### Breaking Changes

- chore!: remove Docker and HTTP transport, stdio only (#58)

### Features

- feat(tools): add dry_run tool (#55)

## [2.1.0] - 2026-03-31

### Features

- feat(tools): add dry_run tool (#55)

## [1.1.0] - 2026-04-01

### Features

- feat: add stdio transport for local usage (#52)
- feat(tools): add read_changelog tool (#49)
- feat(tools): add list_release_tags tool (#46)

## [0.3.1] - 2026-03-29

### Bug Fixes

- fix(ci): trigger Docker builds on tag creation and use v* tag format (#29)

## [0.3.0] - 2026-03-28

### Features

- feat: add read_config tool (#24)
- feat: initial release
- feat(config): migrate ferrflow config from TOML to JSON
- feat: add Dockerfile and Docker build to CI
- feat: add CI with FerrFlow release action
- feat: initialize MCP server with project templates

### Bug Fixes

- fix: add /health endpoint for K8S readiness probe
- fix: add @types/node for HTTP server types
- fix: use HTTP transport and push latest tag
- fix: pin FerrFlow action to @v0

## [0.2.0] - 2026-03-26

### Features

- feat: initial release
- feat(config): migrate ferrflow config from TOML to JSON
- feat: add Dockerfile and Docker build to CI
- feat: add CI with FerrFlow release action
- feat: initialize MCP server with project templates

### Bug Fixes

- fix: add /health endpoint for K8S readiness probe
- fix: add @types/node for HTTP server types
- fix: use HTTP transport and push latest tag
- fix: pin FerrFlow action to @v0
