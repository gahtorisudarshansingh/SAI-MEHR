import type { Product } from '../data/products';

export type PaymentMethod = 'razorpay' | 'upi';

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  deliveryNote: string;
}

export interface AddressValidationResult {
  valid: boolean;
  sanitized: DeliveryAddress;
  errors: Partial<Record<keyof DeliveryAddress, string>>;
}

export interface CheckoutItemInput {
  productId: string;
  qty: number;
}

export interface AuthoritativeOrderLine {
  productId: string;
  name: string;
  unitPriceInr: number;
  qty: number;
  lineTotalInr: number;
}

export interface AuthoritativeOrderSummary {
  lines: AuthoritativeOrderLine[];
  itemCount: number;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
}

export interface OrderReceipt {
  orderId: string;
  createdAtIso: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending_verification' | 'preview_confirmed';
  paymentReference: string;
  address: DeliveryAddress;
  summary: AuthoritativeOrderSummary;
}

export const FREE_SHIPPING_THRESHOLD_INR = 5000;
export const FLAT_INSURED_SHIPPING_INR = 250;
export const MAX_QTY_PER_ITEM = 20;

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateDeliveryAddress(
  input: Partial<DeliveryAddress> | null | undefined
): AddressValidationResult {
  const sanitized: DeliveryAddress = {
    fullName: cleanText(input?.fullName, 100),
    phone: normalizeIndianPhone(cleanText(input?.phone, 24)),
    email: cleanText(input?.email, 120),
    addressLine1: cleanText(input?.addressLine1, 180),
    landmark: cleanText(input?.landmark, 120),
    city: cleanText(input?.city, 80),
    state: cleanText(input?.state, 80),
    pincode: cleanText(input?.pincode, 12).replace(/\D/g, ''),
    deliveryNote: cleanText(input?.deliveryNote, 240),
  };

  const errors: Partial<Record<keyof DeliveryAddress, string>> = {};

  if (sanitized.fullName.length < 2) {
    errors.fullName = 'Please enter the recipient full name.';
  }

  if (!/^[6-9]\d{9}$/.test(sanitized.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (
    sanitized.email.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitized.email)
  ) {
    errors.email = 'Enter a valid email address or leave blank.';
  }

  if (sanitized.addressLine1.length < 5) {
    errors.addressLine1 = 'Please enter house/flat number and street address.';
  }

  if (sanitized.city.length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (sanitized.state.length < 2) {
    errors.state = 'Please enter your state.';
  }

  if (!/^\d{6}$/.test(sanitized.pincode)) {
    errors.pincode = 'Enter a valid 6-digit Indian PIN code.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

/**
 * Computes authoritative INR order totals strictly from the canonical product catalog.
 * Never trusts client-submitted prices or totals.
 */
export function calculateAuthoritativeOrder(
  items: readonly CheckoutItemInput[],
  catalog: readonly Product[]
): { ok: true; summary: AuthoritativeOrderSummary } | { ok: false; error: string } {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: 'Your shopping bag is empty.' };
  }
  if (items.length > 50) {
    return { ok: false, error: 'Too many line items in one order.' };
  }

  const byId = new Map(catalog.map((p) => [p.id, p]));
  const aggregatedQty = new Map<string, number>();

  for (const entry of items) {
    if (!entry || typeof entry.productId !== 'string') {
      return { ok: false, error: 'Invalid product entry in order.' };
    }
    const product = byId.get(entry.productId);
    if (!product) {
      return { ok: false, error: `Unknown catalog item: ${entry.productId}` };
    }
    if (!Number.isInteger(entry.qty) || entry.qty < 1 || entry.qty > MAX_QTY_PER_ITEM) {
      return {
        ok: false,
        error: `Quantity for ${product.name} must be between 1 and ${MAX_QTY_PER_ITEM}.`,
      };
    }
    const nextQty = (aggregatedQty.get(product.id) ?? 0) + entry.qty;
    if (nextQty > MAX_QTY_PER_ITEM) {
      return {
        ok: false,
        error: `Maximum ${MAX_QTY_PER_ITEM} units allowed per item.`,
      };
    }
    aggregatedQty.set(product.id, nextQty);
  }

  const lines: AuthoritativeOrderLine[] = [];
  let itemCount = 0;
  let subtotalInr = 0;

  for (const [productId, qty] of aggregatedQty.entries()) {
    const product = byId.get(productId)!;
    const lineTotalInr = product.price * qty;
    lines.push({
      productId: product.id,
      name: product.name,
      unitPriceInr: product.price,
      qty,
      lineTotalInr,
    });
    itemCount += qty;
    subtotalInr += lineTotalInr;
  }

  const shippingInr =
    subtotalInr >= FREE_SHIPPING_THRESHOLD_INR ? 0 : FLAT_INSURED_SHIPPING_INR;
  const totalInr = subtotalInr + shippingInr;

  return {
    ok: true,
    summary: {
      lines,
      itemCount,
      subtotalInr,
      shippingInr,
      totalInr,
    },
  };
}

export function buildUpiIntentUri(params: {
  upiId: string;
  payeeName: string;
  amountInr: number;
  orderRef: string;
}): string {
  const cleanUpi = params.upiId.trim();
  const cleanName = params.payeeName.trim() || 'Sai Mehr';
  const amount = Math.max(1, Math.round(params.amountInr * 100) / 100).toFixed(2);
  const note = `Sai Mehr Order ${params.orderRef}`.slice(0, 60);

  const query = new URLSearchParams({
    pa: cleanUpi,
    pn: cleanName,
    tr: params.orderRef,
    tn: note,
    am: amount,
    cu: 'INR',
  });

  return `upi://pay?${query.toString()}`;
}

export function formatOrderReceiptText(receipt: OrderReceipt): string {
  const formatAmount = (val: number) =>
    `₹${val.toLocaleString('en-IN')}`;

  const lines = receipt.summary.lines.map(
    (line) =>
      `• ${line.name} × ${line.qty} — ${formatAmount(line.lineTotalInr)}`
  );

  const addrParts = [
    receipt.address.addressLine1,
    receipt.address.landmark,
    `${receipt.address.city}, ${receipt.address.state} - ${receipt.address.pincode}`,
  ].filter(Boolean);

  return [
    `SAI MEHR · ORDER RECEIPT`,
    `Order ID: ${receipt.orderId}`,
    `Payment Method: ${receipt.paymentMethod === 'razorpay' ? 'Razorpay Online' : 'UPI Direct Pay'}`,
    `Payment Ref: ${receipt.paymentReference}`,
    ``,
    `Items:`,
    ...lines,
    `Subtotal: ${formatAmount(receipt.summary.subtotalInr)}`,
    `Insured Delivery: ${receipt.summary.shippingInr === 0 ? 'Complimentary' : formatAmount(receipt.summary.shippingInr)}`,
    `Total Payable: ${formatAmount(receipt.summary.totalInr)}`,
    ``,
    `Delivery Address:`,
    `${receipt.address.fullName} (+91 ${receipt.address.phone})`,
    ...addrParts,
    ...(receipt.address.deliveryNote
      ? [`Note: ${receipt.address.deliveryNote}`]
      : []),
  ].join('\n');
}
