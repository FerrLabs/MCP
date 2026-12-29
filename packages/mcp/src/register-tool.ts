import type { McpServer, ToolCallback } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ZodRawShapeCompat } from '@modelcontextprotocol/sdk/server/zod-compat.js';
import { annotationsFor } from '@ferrlabs/mcp-core';
import { TOOL_TITLES, type ToolName } from './tool-titles.js';

export function registerTool<Shape extends ZodRawShapeCompat>(
  server: McpServer,
  name: ToolName,
  description: string,
  inputSchema: Shape,
  handler: ToolCallback<Shape>,
): void {
  const title = TOOL_TITLES[name];
  server.registerTool(
    name,
    { title, description, inputSchema, annotations: { title, ...annotationsFor(name) } },
    handler,
  );
}
