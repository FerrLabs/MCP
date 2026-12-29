import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { apiRequest, getToken, toToolText } from '@ferrlabs/mcp-core';
import { registerTool } from '../register-tool.js';

interface OrgWithMemberCount {
  id: string;
  slug: string;
  name: string;
  member_count: number;
  created_at: string;
}

interface ProjectWithCounts {
  id: string;
  slug: string;
  name: string;
  issue_count: number;
  vault_count: number;
  created_at: string;
}

export async function fetchOrgs(): Promise<OrgWithMemberCount[]> {
  const token = await getToken();
  return apiRequest<OrgWithMemberCount[]>('/orgs', { token });
}

export async function listOrgSlugs(): Promise<string[]> {
  const orgs = await fetchOrgs();
  return orgs.map((org) => org.slug);
}

export function registerOrgsTools(server: McpServer) {
  registerTool(
    server,
    'list_orgs',
    'List FerrLabs organizations the authenticated user belongs to',
    {},
    async () => {
      const orgs = await fetchOrgs();
      return {
        content: [{ type: 'text' as const, text: toToolText(orgs) }],
      };
    },
  );

  registerTool(
    server,
    'list_projects',
    'List projects inside a FerrLabs organization',
    {
      org_slug: z.string().min(1).describe('Organization slug (from list_orgs)'),
    },
    async ({ org_slug }) => {
      const token = await getToken();
      const projects = await apiRequest<ProjectWithCounts[]>(
        `/orgs/${encodeURIComponent(org_slug)}/projects`,
        { token },
      );
      return {
        content: [{ type: 'text' as const, text: toToolText(projects) }],
      };
    },
  );
}
