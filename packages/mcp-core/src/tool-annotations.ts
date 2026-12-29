import type { ToolAnnotations } from '@modelcontextprotocol/sdk/types.js';

const READ_ONLY_PREFIXES = ['get_', 'list_', 'fetch_'];
const READ_ONLY_NAMES = new Set(['health_check', 'export_my_account']);

const DESTRUCTIVE_PREFIXES = ['delete_', 'revoke_', 'remove_', 'cancel_', 'update_'];
const DESTRUCTIVE_NAMES = new Set(['activate_subscription']);

const ADDITIVE_PREFIXES = ['create_', 'invite_', 'add_'];

const OPEN_WORLD_NAMES = new Set(['fetch_docs']);

function startsWithAny(name: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => name.startsWith(prefix));
}

export function annotationsFor(name: string): ToolAnnotations {
  if (READ_ONLY_NAMES.has(name) || startsWithAny(name, READ_ONLY_PREFIXES)) {
    return {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: OPEN_WORLD_NAMES.has(name),
    };
  }
  const additive = !DESTRUCTIVE_NAMES.has(name) && startsWithAny(name, ADDITIVE_PREFIXES);
  return {
    readOnlyHint: false,
    destructiveHint: !additive,
    idempotentHint: startsWithAny(name, DESTRUCTIVE_PREFIXES),
    openWorldHint: false,
  };
}
