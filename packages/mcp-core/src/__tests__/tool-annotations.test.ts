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
  ])('marks %s destructive', (name) => {
    expect(annotationsFor(name)).toMatchObject({ readOnlyHint: false, destructiveHint: true });
  });

  it.each(['create_token', 'create_team', 'invite_org_member', 'update_me', 'add_team_member'])(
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
  it('inserts annotations between the schema and the handler', () => {
    const tool = vi.fn();
    const server = withToolAnnotations({ tool } as unknown as McpServer);
    const handler = async () => ({ content: [] });
    server.tool('delete_team', 'desc', {}, handler);
    expect(tool).toHaveBeenCalledWith(
      'delete_team',
      'desc',
      {},
      expect.objectContaining({ destructiveHint: true }),
      handler,
    );
  });
});
