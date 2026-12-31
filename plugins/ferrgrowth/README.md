# FerrGrowth

Connects Claude to the FerrGrowth MCP server at `https://mcp.ferrgrowth.com/mcp`, so you can manage sites, pages, blog posts, forms, contacts and redirects, read analytics and run SEO audits.

## Setup

You need a FerrLabs account with access to FerrGrowth. In Claude Code, install the plugin:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrgrowth@ferrlabs
```

Then run `/mcp`, select the `ferrgrowth` server and authenticate. You are sent to `auth.ferrlabs.com`, where you choose the organizations and scopes to grant (`sites:read`, `sites:write`, `sites:admin`). You can revoke access in your FerrLabs settings.

## Examples

- "How did traffic on my main site change over the last 30 days?"
- "Run an SEO audit on the pricing page and list what to fix first."
- "Show the latest submissions of the contact form."

## What it runs and sends

The plugin runs nothing on your machine: it ships no hooks, scripts or packages. Tool calls and their arguments go to `mcp.ferrgrowth.com`, which calls the FerrGrowth API with the access you granted. Tool results are returned into your Claude conversation. Results can include contacts, form submissions and visitor analytics. Some tools publish pages, change which release is live or delete content.

## Help

Tools: https://github.com/FerrLabs/FerrGrowth/tree/main/mcp. Support: https://ferrlabs.com/contact/. Privacy policy: https://ferrlabs.com/privacy/.
