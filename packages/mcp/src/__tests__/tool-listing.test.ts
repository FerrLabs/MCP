import { describe, it, expect } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { register } from '../register.js';
import { TOOL_TITLES, type ToolName } from '../tool-titles.js';

describe('tools/list', () => {
  it('sends a title and both safety hints for every tool', async () => {
    const server = new McpServer({ name: 'test', version: '0.0.0' });
    register(server);
    const client = new Client({ name: 'test', version: '0.0.0' });
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(serverSide), client.connect(clientSide)]);

    const { tools } = await client.listTools();

    expect(tools.map((tool) => tool.name).sort()).toEqual(Object.keys(TOOL_TITLES).sort());
    for (const tool of tools) {
      const title = TOOL_TITLES[tool.name as ToolName];
      expect(tool.title, tool.name).toBe(title);
      expect(tool.annotations, tool.name).toMatchObject({
        title,
        readOnlyHint: expect.any(Boolean),
        destructiveHint: expect.any(Boolean),
      });
    }
    await client.close();
  });
});
