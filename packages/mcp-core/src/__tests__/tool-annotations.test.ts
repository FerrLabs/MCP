import { describe, it, expect } from 'vitest';
import { annotationsFor } from '../tool-annotations.js';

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
