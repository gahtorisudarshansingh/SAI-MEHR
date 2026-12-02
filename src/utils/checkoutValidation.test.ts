import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  buildUpiIntentUri,
  calculateAuthoritativeOrder,
  formatOrderReceiptText,
  validateDeliveryAddress,
} from './checkoutValidation';

test('validateDeliveryAddress accepts valid Indian address and normalizes phone', () => {
  const result = validateDeliveryAddress({
    fullName: '  Harpreet Kaur  ',
    phone: '+91 98765-43210',
    email: 'harpreet@example.com',
    addressLine1: '142 Sarabha Nagar Main Road',
    landmark: 'Near Kipps Market',
    city: 'Ludhiana',
    state: 'Punjab',
    pincode: '141001',
    deliveryNote: 'Please call before arrival',
  });

  assert.equal(result.valid, true);
  assert.equal(result.sanitized.fullName, 'Harpreet Kaur');
  assert.equal(result.sanitized.phone, '9876543210');
  assert.equal(result.sanitized.pincode, '141001');
});

test('validateDeliveryAddress rejects invalid phone and PIN code', () => {
  const result = validateDeliveryAddress({
    fullName: 'A',
    phone: '12345',
    email: 'not-an-email',
    addressLine1: '12',
    city: '',
    state: '',
    pincode: '1410',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.email);
  assert.ok(result.errors.addressLine1);
  assert.ok(result.errors.pincode);
});

test('calculateAuthoritativeOrder computes totals strictly from canonical catalog prices', () => {
  const first = PRODUCTS[0];
  const second = PRODUCTS[1];
  const res = calculateAuthoritativeOrder(
    [
      { productId: first.id, qty: 1 },
      { productId: second.id, qty: 2 },
    ],
    PRODUCTS
  );

  assert.equal(res.ok, true);
  if (res.ok) {
    const expectedSub = first.price + second.price * 2;
    assert.equal(res.summary.subtotalInr, expectedSub);
    assert.equal(res.summary.itemCount, 3);
    const expectedShipping = expectedSub >= 5000 ? 0 : 250;
    assert.equal(res.summary.shippingInr, expectedShipping);
    assert.equal(res.summary.totalInr, expectedSub + expectedShipping);
  }
});

test('calculateAuthoritativeOrder rejects unknown product IDs and invalid quantities', () => {
  const unknown = calculateAuthoritativeOrder(
    [{ productId: 'non-existent-sku', qty: 1 }],
    PRODUCTS
  );
  assert.equal(unknown.ok, false);

  const badQty = calculateAuthoritativeOrder(
    [{ productId: PRODUCTS[0].id, qty: 0 }],
    PRODUCTS
  );
  assert.equal(badQty.ok, false);

  const hugeQty = calculateAuthoritativeOrder(
    [{ productId: PRODUCTS[0].id, qty: 99 }],
    PRODUCTS
  );
  assert.equal(hugeQty.ok, false);
});

test('buildUpiIntentUri creates a valid upi://pay deep link', () => {
  const uri = buildUpiIntentUri({
    upiId: 'saimehr@upi',
    payeeName: 'Sai Mehr',
    amountInr: 4990,
    orderRef: 'SM-2026-1001',
  });

  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(uri.includes('pa=saimehr%40upi'));
  assert.ok(uri.includes('am=4990.00'));
  assert.ok(uri.includes('cu=INR'));
});

test('formatOrderReceiptText includes order id, items, and delivery address', () => {
  const calc = calculateAuthoritativeOrder([{ productId: PRODUCTS[0].id, qty: 1 }], PRODUCTS);
  assert.equal(calc.ok, true);
  if (calc.ok) {
    const text = formatOrderReceiptText({
      orderId: 'SM-TEST-01',
      createdAtIso: '2026-12-01T10:00:00.000Z',
      paymentMethod: 'upi',
      paymentStatus: 'pending_verification',
      paymentReference: 'UTR123456789012',
      address: {
        fullName: 'Meera Kapoor',
        phone: '9876543210',
        email: '',
        addressLine1: '24 Model Town',
        landmark: '',
        city: 'Ludhiana',
        state: 'Punjab',
        pincode: '141002',
        deliveryNote: '',
      },
      summary: calc.summary,
    });
    assert.ok(text.includes('SM-TEST-01'));
    assert.ok(text.includes(PRODUCTS[0].name));
    assert.ok(text.includes('24 Model Town'));
  }
});
