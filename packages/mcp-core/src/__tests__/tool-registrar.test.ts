import { describe, it, expect, vi } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { toolRegistrar } from '../tool-registrar.js';

describe('toolRegistrar', () => {
  it('registers the tool with its title and the annotations its name implies', () => {
    const registerTool = vi.fn();
    const handler = async () => ({ content: [] });

    toolRegistrar({ delete_team: 'Delete team' })(
      { registerTool } as unknown as McpServer,
      'delete_team',
      'desc',
      {},
      handler,
    );

    expect(registerTool).toHaveBeenCalledWith(
      'delete_team',
      {
        title: 'Delete team',
        description: 'desc',
        inputSchema: {},
        annotations: expect.objectContaining({ title: 'Delete team', destructiveHint: true }),
      },
      handler,
    );
  });
});
