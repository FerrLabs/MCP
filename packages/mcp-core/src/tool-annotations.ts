import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ToolAnnotations } from '@modelcontextprotocol/sdk/types.js';

const READ_ONLY_PREFIXES = ['get_', 'list_', 'fetch_'];
const READ_ONLY_NAMES = new Set(['health_check', 'export_my_account']);

const DESTRUCTIVE_PREFIXES = ['delete_', 'revoke_', 'remove_', 'cancel_'];
// Change a paid tier or a member's permissions: not undoable by the caller.
const DESTRUCTIVE_NAMES = new Set([
  'activate_subscription',
  'update_subscription',
  'update_org_member_role',
]);

const OPEN_WORLD_NAMES = new Set(['fetch_docs']);

/**
 * Annotations a client can use to gate tools: read-only tools can be
 * auto-approved, destructive ones should be confirmed. A tool that is neither
 * known read-only nor known additive is treated as destructive, so a new tool
 * fails closed until it is classified here.
 */
export function annotationsFor(name: string): ToolAnnotations {
  const readOnly = READ_ONLY_NAMES.has(name) || READ_ONLY_PREFIXES.some((p) => name.startsWith(p));
  if (readOnly) {
    return {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: OPEN_WORLD_NAMES.has(name),
    };
  }
  const destructive =
    DESTRUCTIVE_NAMES.has(name) || DESTRUCTIVE_PREFIXES.some((p) => name.startsWith(p));
  const additive = /^(create|invite|add|update)_/.test(name) && !destructive;
  return {
    readOnlyHint: false,
    destructiveHint: destructive || !additive,
    idempotentHint:
      name.startsWith('update_') || DESTRUCTIVE_PREFIXES.some((p) => name.startsWith(p)),
    openWorldHint: false,
  };
}

/**
 * Wraps a server so every `server.tool(name, description, schema, handler)`
 * call is registered with the annotations from {@link annotationsFor}.
 */
export function withToolAnnotations(server: McpServer): McpServer {
  return new Proxy(server, {
    get(target, prop, receiver) {
      if (prop !== 'tool') return Reflect.get(target, prop, receiver);
      return (...args: unknown[]) => {
        const [name, ...rest] = args;
        if (typeof name !== 'string' || rest.length !== 3) {
          throw new Error(
            `withToolAnnotations: unsupported tool() signature for ${String(name)}, expected (name, description, schema, handler)`,
          );
        }
        const [description, schema, handler] = rest;
        return (target.tool as (...a: unknown[]) => unknown)(
          name,
          description,
          schema,
          annotationsFor(name),
          handler,
        );
      };
    },
  });
}
