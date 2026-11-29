export type Template = { id: string; channels: Array<'email' | 'sms'>; requiredData: string[]; subject?: string; body: string };

export const TEMPLATES: Template[] = [
  {
    id: 'order-confirmation',
    channels: ['email', 'sms'],
    requiredData: ['orderId', 'total', 'currency'],
    subject: 'Your ShopFlow order {{orderId}} is confirmed',
    body: 'Thanks for your order {{orderId}}. Total: {{total}} {{currency}}.',
  },
  {
    id: 'payment-receipt',
    channels: ['email'],
    requiredData: ['paymentId', 'amount', 'currency'],
    subject: 'Receipt for payment {{paymentId}}',
    body: 'We received {{amount}} {{currency}}. Payment reference {{paymentId}}.',
  },
  {
    id: 'shipping-update',
    channels: ['email', 'sms'],
    requiredData: ['orderId', 'trackingUrl'],
    subject: 'Order {{orderId}} has shipped',
    body: 'Track your parcel: {{trackingUrl}}',
  },
];

export function render(text: string, data: Record<string, unknown>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => String(data[k] ?? ''));
}
