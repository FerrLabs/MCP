# FerrFleet

Connects Claude to the FerrFleet MCP server at `https://mcp.ferrfleet.com/mcp`, so you can manage agents, runs, workflows, connectors and event rules.

## Setup

You need a FerrLabs account with access to FerrFleet. In Claude Code, install the plugin:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrfleet@ferrlabs
```

Then run `/mcp`, select the `ferrfleet` server and authenticate. You are sent to `auth.ferrlabs.com`, where you choose the organizations and scopes to grant (`agents:read`, `agents:run`). You can revoke access in your FerrLabs settings.

## Examples

- "Which agent runs failed today, and why?"
- "Show the transcript of the last review run."
- "List my workflows and when each one last ran."

## What it runs and sends

The plugin runs nothing on your machine: it ships no hooks, scripts or packages. Tool calls and their arguments go to `mcp.ferrfleet.com`, which calls the FerrFleet API with the access you granted. Tool results are returned into your Claude conversation. Run transcripts can include code from your repositories. Some tools start runs, which spend quota, or change and delete agents, workflows and rules.

## Help

Tools: https://github.com/FerrLabs/FerrFleet/tree/main/mcp. Support: https://ferrlabs.com/contact/. Privacy policy: https://ferrlabs.com/privacy/.
