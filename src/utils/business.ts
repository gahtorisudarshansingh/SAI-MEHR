import { BUSINESS } from '../data/business';

export interface OrderLineItem {
  name: string;
  price: number;
  qty: number;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hi Sai Mehr, I found you on your website and would like to know more.';

/**
 * Returns true if a business field still contains a bracket placeholder
 * like "[PHONE]" or "91[10-DIGIT NUMBER]".
 */
export function hasBracketPlaceholder(value: string): boolean {
  return /\[[^\]]+\]/.test(value);
}

/**
 * Returns true if a business detail is populated and safe to render as a link/line.
 */
export function isContactFieldReady(value: string | undefined | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !hasBracketPlaceholder(trimmed);
}

/**
 * Builds a WhatsApp wa.me link, or returns null when the configured whatsapp number
 * still has a bracket placeholder (so UI can hide broken links cleanly).
 */
export function buildWhatsAppUrl(
  message: string = DEFAULT_WHATSAPP_MESSAGE,
  whatsappNumber: string = BUSINESS.whatsapp
): string | null {
  if (!isContactFieldReady(whatsappNumber)) return null;
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildPhoneHref(phone: string = BUSINESS.phone): string | null {
  if (!isContactFieldReady(phone)) return null;
  return `tel:${phone.replace(/\s+/g, '')}`;
}

export function buildInstagramUrl(handle: string = BUSINESS.instagram): string | null {
  if (!isContactFieldReady(handle)) return null;
  const clean = handle.replace(/^@/, '').trim();
  if (!clean) return null;
  return `https://instagram.com/${encodeURIComponent(clean)}`;
}

export function buildProductInquiryMessage(productName: string): string {
  return `Hi Sai Mehr, I'm interested in the ${productName}. Could you share the price and availability?`;
}

export function formatPlainInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function buildCartOrderMessage(items: OrderLineItem[], total: number): string {
  const lines = items.map(
    (item) => `${item.qty}x ${item.name} (${formatPlainInr(item.price)})`
  );
  return [
    "Hi Sai Mehr, I'd like to order:",
    ...lines,
    `Total: ${formatPlainInr(total)}`,
    'Name: ____ City: ____',
  ].join('\n');
}

export function buildConsoleLookMessage(
  items: Array<{ name: string; price: number }>
): string {
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const lines = items.map(
    (item) => `• ${item.name} (${formatPlainInr(item.price)})`
  );
  return [
    "Hi Sai Mehr, I styled this console look on your website and would love to check availability:",
    ...lines,
    `Estimated total: ${formatPlainInr(total)}`,
  ].join('\n');
}
