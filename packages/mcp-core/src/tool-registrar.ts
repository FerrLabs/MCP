import type { McpServer, ToolCallback } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ZodRawShapeCompat } from '@modelcontextprotocol/sdk/server/zod-compat.js';
import { annotationsFor } from './tool-annotations.js';

export function toolRegistrar<Name extends string>(titles: Readonly<Record<Name, string>>) {
  return function registerTool<Shape extends ZodRawShapeCompat>(
    server: McpServer,
    name: Name,
    description: string,
    inputSchema: Shape,
    handler: ToolCallback<Shape>,
  ): void {
    const title = titles[name];
    server.registerTool(
      name,
      { title, description, inputSchema, annotations: { title, ...annotationsFor(name) } },
      handler,
    );
  };
}
