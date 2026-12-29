import { describe, it, expect, vi } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { annotationsFor, withToolAnnotations } from '../tool-annotations.js';

describe('annotationsFor', () => {
  it.each(['get_me', 'list_orgs', 'list_subscriptions', 'fetch_docs', 'health_check'])(
    'marks %s read-only and non-destructive',
    (name) => {
      expect(annotationsFor(name)).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    },
  );

  it.each([
    'delete_team',
    'revoke_token',
    'revoke_org_token',
    'remove_org_member',
    'cancel_subscription',
    'activate_subscription',
    'update_subscription',
    'update_org_member_role',
    'update_org',
    'update_team',
    'update_me',
  ])('marks %s destructive', (name) => {
    expect(annotationsFor(name)).toMatchObject({ readOnlyHint: false, destructiveHint: true });
  });

  it.each(['create_token', 'create_team', 'invite_org_member', 'add_team_member'])(
    'marks %s as an additive write',
    (name) => {
      expect(annotationsFor(name)).toMatchObject({ readOnlyHint: false, destructiveHint: false });
    },
  );

  it('fails closed for an unclassified tool', () => {
    expect(annotationsFor('frobnicate')).toMatchObject({
      readOnlyHint: false,
      destructiveHint: true,
    });
  });

  it('flags fetch_docs as open-world', () => {
    expect(annotationsFor('fetch_docs').openWorldHint).toBe(true);
    expect(annotationsFor('get_me').openWorldHint).toBe(false);
  });
});

describe('withToolAnnotations', () => {
  const handler = async () => ({ content: [] });

  function wrap(titles: Record<string, string> = { delete_team: 'Delete team' }) {
    const tool = vi.fn();
    const registerTool = vi.fn();
    const server = withToolAnnotations({ tool, registerTool } as unknown as McpServer, titles);
    return { server, tool, registerTool };
  }

  it('inserts the title and annotations between the schema and the handler', () => {
    const { server, tool } = wrap();
    server.tool('delete_team', 'desc', {}, handler);
    expect(tool).toHaveBeenCalledWith(
      'delete_team',
      'desc',
      {},
      expect.objectContaining({ title: 'Delete team', destructiveHint: true }),
      handler,
    );
  });

  it('refuses a tool without a title', () => {
    const { server, tool } = wrap();
    expect(() => server.tool('get_me', 'desc', {}, handler)).toThrow(/no title for get_me/);
    expect(tool).not.toHaveBeenCalled();
  });

  it('refuses a tool() signature it cannot annotate', () => {
    const { server, tool } = wrap();
    expect(() => server.tool('delete_team', {}, handler)).toThrow(/unsupported tool\(\) signature/);
    expect(tool).not.toHaveBeenCalled();
  });

  it('refuses registerTool instead of registering an unannotated tool', () => {
    const { server, registerTool } = wrap();
    expect(() => server.registerTool('delete_team', {}, handler)).toThrow(/not supported/);
    expect(registerTool).not.toHaveBeenCalled();
  });
});
