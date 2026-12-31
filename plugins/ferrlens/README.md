# FerrLens

Runs the FerrLens MCP server, so you can check DNS, email authentication, HTTP headers, TLS certificates and SEO of public domains and pages. No account is needed, and every tool is read-only.

## Setup

You need Node.js 22 or later. In Claude Code, install the plugin:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrlens@ferrlabs
```

## Examples

- "Check the SPF, DKIM and DMARC records of example.com."
- "Which security headers is https://example.com missing?"
- "List the TLS certificates issued for example.com."

## What it runs and sends

The plugin downloads the `@ferrlens/mcp` version set in `.mcp.json` from npm and runs it on your machine. The domains, URLs and email addresses you ask about go to `api.ferrlens.com`, without a token. The API limits requests per IP address and refuses private addresses.

## Help

Tools: https://github.com/FerrLabs/FerrLens/tree/main/mcp. Support: https://ferrlabs.com/contact/. Privacy policy: https://ferrlabs.com/privacy/.
