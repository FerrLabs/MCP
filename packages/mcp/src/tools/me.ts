import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { apiRequest, getToken, toToolText } from '@ferrlabs/mcp-core';
import { registerTool } from '../register-tool.js';

interface MeProfile {
  id: string;
  email: string;
  email_verified: boolean;
  display_name: string | null;
  avatar_url: string | null;
  timezone: string;
  locale: string;
  preferences: Record<string, unknown>;
  is_staff: boolean;
  created_at: string;
  updated_at: string;
}

interface MeSession {
  id: string;
  ip_address: string | null;
  user_agent: string | null;
  last_active_at: string;
  expires_at: string;
  created_at: string;
}

export function registerMeTools(server: McpServer) {
  registerTool(
    server,
    'update_me',
    'Update the profile of the authenticated user: display name, timezone, locale, avatar URL. Email and password cannot be changed with this tool.',
    {
      display_name: z.string().min(1).max(100).optional(),
      timezone: z.string().min(1).max(64).optional().describe("IANA tz, e.g. 'Europe/Paris'."),
      locale: z
        .string()
        .regex(/^[a-z]{2}(-[A-Z]{2})?$/)
        .optional()
        .describe("BCP 47, e.g. 'en' or 'fr-FR'."),
      avatar_url: z.string().url().nullable().optional(),
    },
    async (patch) => {
      const token = await getToken();
      const body: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(patch)) {
        if (v !== undefined) body[k] = v;
      }
      const me = await apiRequest<MeProfile>('/auth/me', {
        token,
        method: 'PATCH',
        body,
      });
      return { content: [{ type: 'text' as const, text: toToolText(me) }] };
    },
  );

  registerTool(
    server,
    'list_my_sessions',
    'List the active sessions of the authenticated user across devices and browsers, with IP address, user agent and last activity. The current session is not marked.',
    {},
    async () => {
      const token = await getToken();
      const sessions = await apiRequest<MeSession[]>('/me/sessions', { token });
      return { content: [{ type: 'text' as const, text: toToolText(sessions) }] };
    },
  );

  registerTool(
    server,
    'revoke_my_session',
    'Revoke one session of the authenticated user by id, which signs that device out. This includes the current session.',
    {
      session_id: z.string().min(1).describe('Session id (from list_my_sessions)'),
    },
    async ({ session_id }) => {
      const token = await getToken();
      await apiRequest<void>(`/me/sessions/${encodeURIComponent(session_id)}`, {
        token,
        method: 'DELETE',
      });
      return { content: [{ type: 'text' as const, text: `Session ${session_id} revoked.` }] };
    },
  );

  registerTool(
    server,
    'export_my_account',
    'Export the data of the authenticated user (GDPR Article 15): profile, sessions, API token metadata, organization memberships, authored issues and comments, analytics events. The response can be large and is cut at the tool size limit.',
    {},
    async () => {
      const token = await getToken();
      const dump = await apiRequest<unknown>('/auth/me/export', { token });
      return {
        content: [
          {
            type: 'text' as const,
            text: toToolText(dump, {
              narrowWith: 'Export the account from app.ferrlabs.com to get the bundle whole.',
            }),
          },
        ],
      };
    },
  );
}
