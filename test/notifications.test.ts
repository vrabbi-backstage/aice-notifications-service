import { test } from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../src/app.js';

test('sends an order confirmation email', async () => {
  const res = await route('POST', '/notifications', {
    channel: 'email',
    recipient: 'a@b.c',
    template: 'order-confirmation',
    data: { orderId: 'o-1', total: 20, currency: 'USD' },
  });
  assert.equal(res.status, 202);
  assert.equal((res.body as any).status, 'sent');
});

test('rejects missing template data', async () => {
  const res = await route('POST', '/notifications', { channel: 'email', recipient: 'a@b.c', template: 'order-confirmation', data: {} });
  assert.equal(res.status, 400);
  assert.deepEqual((res.body as any).missing, ['orderId', 'total', 'currency']);
});
