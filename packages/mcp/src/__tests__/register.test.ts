import { describe, it, expect, vi } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { register } from '../register.js';

describe('register', () => {
  const registerTool = vi.fn();
  const registerResource = vi.fn();
  register({ registerTool, registerResource } as unknown as McpServer);
  const toolCalls = [...registerTool.mock.calls];
  const toolNames = toolCalls.map(([name]) => name as string);
  const resourceNames = registerResource.mock.calls.map(([name]) => name as string);

  it('registers no duplicate tool names', () => {
    expect(new Set(toolNames).size).toBe(toolNames.length);
  });

  it.each([
    'get_stats',
    'health_check',
    'get_me',
    'create_token',
    'create_org_token',
    'list_orgs',
    'list_projects',
    'get_org',
    'update_me',
    'list_vaults',
    'list_issues',
    'list_subscriptions',
    'cancel_subscription',
    'fetch_docs',
  ])('registers the %s tool', (name) => {
    expect(toolNames).toContain(name);
  });

  it('annotates every tool, and every delete_/revoke_/remove_/cancel_ tool as destructive', () => {
    expect(toolCalls.length).toBeGreaterThan(30);
    for (const [name, config] of toolCalls) {
      const { annotations } = config as { annotations: Record<string, unknown> };
      expect(annotations, name).toEqual(
        expect.objectContaining({ readOnlyHint: expect.any(Boolean) }),
      );
      if (/^(delete|revoke|remove|cancel)_/.test(name)) {
        expect(annotations.destructiveHint, name).toBe(true);
      }
    }
  });

  it('flags the subscription changes that cost money', () => {
    const byName = new Map(
      toolCalls.map(([name, config]) => [
        name as string,
        (config as { annotations: { destructiveHint: boolean } }).annotations,
      ]),
    );
    expect(byName.get('activate_subscription')?.destructiveHint).toBe(true);
    expect(byName.get('update_subscription')?.destructiveHint).toBe(true);
    expect(byName.get('get_me')).toMatchObject({ readOnlyHint: true, destructiveHint: false });
  });

  it('registers the org resources', () => {
    expect(resourceNames).toEqual(['org-overview', 'org-usage']);
  });
});
