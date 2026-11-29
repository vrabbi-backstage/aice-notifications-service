import { randomUUID } from 'node:crypto';
import { TEMPLATES, render } from './templates.js';

export type Notification = {
  id: string;
  channel: 'email' | 'sms';
  recipient: string;
  template: string;
  status: 'queued' | 'sent' | 'failed';
  createdAt: string;
};

export type Response = { status: number; body: unknown };

const store = new Map<string, Notification>();

/** Delivery is stubbed in the demo: logs instead of calling SES/SNS. */
async function deliver(n: Notification, subject: string | undefined, body: string) {
  console.log(JSON.stringify({ level: 'info', msg: 'deliver', channel: n.channel, template: n.template, id: n.id, subject, bodyLength: body.length }));
}

export async function route(method: string, path: string, body: any): Promise<Response> {
  if (method === 'GET' && path === '/templates') {
    return { status: 200, body: TEMPLATES.map(({ id, channels, requiredData }) => ({ id, channels, requiredData })) };
  }
  if (method === 'POST' && path === '/notifications') {
    const t = TEMPLATES.find(x => x.id === body?.template);
    if (!body?.recipient || !['email', 'sms'].includes(body?.channel)) {
      return { status: 400, body: { error: 'channel (email|sms) and recipient are required' } };
    }
    if (!t) return { status: 400, body: { error: `unknown template ${body?.template}`, templates: TEMPLATES.map(x => x.id) } };
    if (!t.channels.includes(body.channel)) return { status: 400, body: { error: `template ${t.id} does not support ${body.channel}` } };
    const missing = t.requiredData.filter(k => body.data?.[k] === undefined);
    if (missing.length) return { status: 400, body: { error: 'missing template data', missing } };
    const n: Notification = {
      id: body.idempotencyKey ?? randomUUID(),
      channel: body.channel,
      recipient: body.recipient,
      template: t.id,
      status: 'queued',
      createdAt: new Date().toISOString(),
    };
    store.set(n.id, n);
    await deliver(n, t.subject && render(t.subject, body.data), render(t.body, body.data));
    n.status = 'sent';
    return { status: 202, body: n };
  }
  const m = path.match(/^\/notifications\/([^/]+)$/);
  if (method === 'GET' && m) {
    const n = store.get(m[1]);
    return n ? { status: 200, body: n } : { status: 404, body: { error: 'not found' } };
  }
  return { status: 404, body: { error: 'route not found' } };
}
