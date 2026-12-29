import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createToolHarness, lastRequest, makeResponse, mockFetch } from './harness.js';
import { registerSubscriptionsTools } from '../subscriptions.js';

const harness = createToolHarness();

describe('subscriptions tools', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    registerSubscriptionsTools(harness.server);
  });

  it('list_subscriptions reads the escaped org subscriptions collection', async () => {
    mockFetch.mockResolvedValue(makeResponse([{ id: 's1', product: 'ferrvault' }]));

    const result = await harness.call('list_subscriptions', { org_slug: 'acme corp' });

    const req = lastRequest();
    expect(req.url).toMatch(/\/orgs\/acme%20corp\/subscriptions$/);
    expect(req.method).toBe('GET');
    expect(req.headers['x-api-token']).toBe('test-token');
    expect(result.content[0].text).toContain('ferrvault');
  });

  it('activate_subscription posts product and tier', async () => {
    mockFetch.mockResolvedValue(makeResponse({ id: 's1', status: 'trialing' }));

    const result = await harness.call('activate_subscription', {
      org_slug: 'acme',
      product: 'ferrtrack',
      tier: 'pro',
    });

    const req = lastRequest();
    expect(req.url).toMatch(/\/orgs\/acme\/subscriptions$/);
    expect(req.method).toBe('POST');
    expect(req.body).toEqual({ product: 'ferrtrack', tier: 'pro' });
    expect(result.content[0].text).toContain('trialing');
  });

  it('update_subscription patches only the tier on the product path', async () => {
    mockFetch.mockResolvedValue(makeResponse({ id: 's1', tier: 'team' }));

    await harness.call('update_subscription', {
      org_slug: 'acme',
      product: 'ferrgrowth',
      tier: 'team',
    });

    const req = lastRequest();
    expect(req.url).toMatch(/\/orgs\/acme\/subscriptions\/ferrgrowth$/);
    expect(req.method).toBe('PATCH');
    expect(req.body).toEqual({ tier: 'team' });
  });

  it.each([{}, { immediate: true }, { immediate: false }])(
    'cancel_subscription with %j deletes without a query and reports an immediate cancel',
    async (args) => {
      mockFetch.mockResolvedValue(makeResponse(undefined, 204));

      const result = await harness.call('cancel_subscription', {
        org_slug: 'acme',
        product: 'ferrfleet',
        ...args,
      });

      const req = lastRequest();
      expect(req.url).toMatch(/\/orgs\/acme\/subscriptions\/ferrfleet$/);
      expect(req.method).toBe('DELETE');
      expect(result.content[0].text).toBe('Subscription ferrfleet on acme canceled.');
    },
  );

  it.each(['activate_subscription', 'update_subscription', 'cancel_subscription'])(
    '%s does not offer a product the API rejects',
    (tool) => {
      const schema = vi
        .mocked(harness.server.tool)
        .mock.calls.find(([name]) => name === tool)?.[2] as unknown as {
        product: { options: string[] };
      };

      expect(schema.product.options).toEqual(['ferrvault', 'ferrtrack', 'ferrgrowth', 'ferrfleet']);
    },
  );

  it('propagates API errors rather than reporting success', async () => {
    mockFetch.mockResolvedValue(makeResponse({ message: 'billing info required' }, 402));

    await expect(
      harness.call('activate_subscription', {
        org_slug: 'acme',
        product: 'ferrvault',
        tier: 'pro',
      }),
    ).rejects.toThrow();
  });
});
