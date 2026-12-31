# FerrVault

Connects Claude to the FerrVault MCP server at `https://mcp.ferrvault.com/mcp`, so you can manage vaults, environments, secrets and secret requests.

## Setup

You need a FerrLabs account with access to FerrVault. In Claude Code, install the plugin:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrvault@ferrlabs
```

Then run `/mcp`, select the `ferrvault` server and authenticate. You are sent to `auth.ferrlabs.com`, where you choose the organizations and scopes to grant (`secrets:read`, `secrets:write`). You can revoke access in your FerrLabs settings.

## Examples

- "Which secrets exist in the production environment of the payments vault, and which expire soon?"
- "Generate a new value for SESSION_KEY in the staging environment without showing it to me."
- "List the pending secret requests of the payments vault."

## What it runs and sends

The plugin runs nothing on your machine: it ships no hooks, scripts or packages. Tool calls and their arguments go to `mcp.ferrvault.com`, which calls the FerrVault API with the access you granted. Tool results are returned into your Claude conversation. Asking Claude to reveal a secret puts its plaintext value in the conversation; copying and generating secrets does not. Some tools change or delete secrets.

## Help

Tools: https://github.com/FerrLabs/FerrVault/tree/main/mcp. Support: https://ferrlabs.com/contact/. Privacy policy: https://ferrlabs.com/privacy/.
