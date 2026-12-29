import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { apiRequest, getToken, toToolText } from '@ferrlabs/mcp-core';
import { registerTool } from '../register-tool.js';

interface SubscriptionRow {
  id: string | null;
  product: string;
  tier: string;
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
  updated_at: string;
}

export function registerSubscriptionsTools(server: McpServer) {
  registerTool(
    server,
    'list_subscriptions',
    'List the product subscriptions of an organization. FerrFlow is included free and always listed.',
    {
      org_slug: z.string().min(1).describe('Organization slug'),
    },
    async ({ org_slug }) => {
      const token = await getToken();
      const subs = await apiRequest<SubscriptionRow[]>(
        `/orgs/${encodeURIComponent(org_slug)}/subscriptions`,
        { token },
      );
      return {
        content: [{ type: 'text' as const, text: toToolText(subs) }],
      };
    },
  );

  const PRODUCTS = ['ferrvault', 'ferrtrack', 'ferrgrowth', 'ferrfleet'] as const;
  const TIERS = ['free', 'pro', 'team', 'enterprise'] as const;

  registerTool(
    server,
    'activate_subscription',
    'Activate a product subscription on an organization with a 14-day trial. On an existing subscription it sets the tier, and restarts the trial only if the subscription was canceled. Requires the admin or owner role. No payment is taken.',
    {
      org_slug: z.string().min(1).describe('Organization slug'),
      product: z.enum(PRODUCTS),
      tier: z.enum(TIERS).default('free').describe('Tier (default free).'),
    },
    async ({ org_slug, product, tier }) => {
      const token = await getToken();
      const sub = await apiRequest<SubscriptionRow>(
        `/orgs/${encodeURIComponent(org_slug)}/subscriptions`,
        { token, method: 'POST', body: { product, tier } },
      );
      return { content: [{ type: 'text' as const, text: toToolText(sub) }] };
    },
  );

  registerTool(
    server,
    'update_subscription',
    'Change the tier of an existing product subscription. The change applies immediately, with no payment or proration. Requires the admin or owner role.',
    {
      org_slug: z.string().min(1).describe('Organization slug'),
      product: z.enum(PRODUCTS),
      tier: z.enum(TIERS),
    },
    async ({ org_slug, product, tier }) => {
      const token = await getToken();
      const sub = await apiRequest<SubscriptionRow>(
        `/orgs/${encodeURIComponent(org_slug)}/subscriptions/${encodeURIComponent(product)}`,
        { token, method: 'PATCH', body: { tier } },
      );
      return { content: [{ type: 'text' as const, text: toToolText(sub) }] };
    },
  );

  registerTool(
    server,
    'cancel_subscription',
    'Cancel a product subscription on an organization. The cancellation is immediate, with no refund. Requires the admin or owner role.',
    {
      org_slug: z.string().min(1).describe('Organization slug'),
      product: z.enum(PRODUCTS),
      immediate: z
        .boolean()
        .optional()
        .describe('Ignored by the API: cancellation is always immediate.'),
    },
    async ({ org_slug, product }) => {
      const token = await getToken();
      await apiRequest<void>(
        `/orgs/${encodeURIComponent(org_slug)}/subscriptions/${encodeURIComponent(product)}`,
        { token, method: 'DELETE' },
      );
      return {
        content: [
          {
            type: 'text' as const,
            text: `Subscription ${product} on ${org_slug} canceled.`,
          },
        ],
      };
    },
  );
}
