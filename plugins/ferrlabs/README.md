# FerrLabs

Connects Claude to the FerrLabs MCP server at `https://mcp.ferrlabs.com/mcp`, so you can look up and manage your FerrLabs organizations, members, teams and subscriptions, and list projects, FerrTrack issues, FerrVault vaults and API token metadata.

## Setup

You need a FerrLabs account. In Claude Code, install the plugin:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrlabs@ferrlabs
```

Then run `/mcp`, select the `ferrlabs` server and authenticate. You are sent to `auth.ferrlabs.com`, where you choose the organizations and scopes to grant. Read-only access is enough for the examples below. You can revoke access in your FerrLabs settings.

## Examples

- "Which FerrLabs organizations am I in, and who are the admins of acme?"
- "Show this month's usage against the plan limits for acme."
- "List the open FerrTrack issues in the website project of acme."

## What it runs and sends

The plugin runs nothing on your machine: it ships no hooks, scripts or packages. Tool calls and their arguments go to `mcp.ferrlabs.com`, which calls the FerrLabs API with the access you granted and fetches FerrLabs product websites for documentation. Tool results, which can include member names, email addresses and account details, are returned into your Claude conversation. Some tools change data, such as inviting or removing members and changing or cancelling subscriptions.

## Help

Support: https://ferrlabs.com/contact/. Privacy policy: https://ferrlabs.com/privacy/.
