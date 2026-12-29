# FerrTrack

Connects Claude to the FerrTrack MCP server at `https://mcp.ferrtrack.com/mcp`, so you can work with issues, comments, cycles, milestones, dependencies and projects, and start agent runs from an issue.

## Setup

You need a FerrLabs account with access to FerrTrack. In Claude Code, install the plugin:

```
/plugin marketplace add FerrLabs/MCP
/plugin install ferrtrack@ferrlabs
```

Then run `/mcp`, select the `ferrtrack` server and authenticate. You are sent to `auth.ferrlabs.com`, where you choose the organizations and scopes to grant (`issues:read`, `issues:write`). You can revoke access in your FerrLabs settings.

## Examples

- "List the open issues of the website project."
- "Create an issue for the broken signup form and add it to the current cycle."
- "What blocks the issues planned for the next milestone?"

## What it runs and sends

The plugin runs nothing on your machine: it ships no hooks, scripts or packages. Tool calls and their arguments go to `mcp.ferrtrack.com`, which calls the FerrTrack API with the access you granted. Tool results are returned into your Claude conversation. Some tools change or delete issues, comments and cycles, and `launch_agent_run` starts an agent on your repositories.

## Help

Tools: https://github.com/FerrLabs/FerrTrack/tree/main/mcp. Support: https://ferrlabs.com/contact/. Privacy policy: https://ferrlabs.com/privacy/.
