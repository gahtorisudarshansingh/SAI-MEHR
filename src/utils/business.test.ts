import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCartOrderMessage,
  buildConsoleLookMessage,
  buildInstagramUrl,
  buildPhoneHref,
  buildProductInquiryMessage,
  buildWhatsAppUrl,
  hasBracketPlaceholder,
  isContactFieldReady,
} from './business';

test('detects bracket placeholders accurately', () => {
  assert.equal(hasBracketPlaceholder('91[10-DIGIT NUMBER]'), true);
  assert.equal(hasBracketPlaceholder('+91 [PHONE]'), true);
  assert.equal(hasBracketPlaceholder('[FULL ADDRESS], Ludhiana, Punjab [PIN]'), true);
  assert.equal(hasBracketPlaceholder('https://share.google/1vPZaJ98gT2O3WToD'), false);
  assert.equal(isContactFieldReady('91[10-DIGIT NUMBER]'), false);
  assert.equal(isContactFieldReady('919876543210'), true);
});

test('hides WhatsApp, phone, and Instagram links when placeholders are present', () => {
  assert.equal(buildWhatsAppUrl('Hello', '91[10-DIGIT NUMBER]'), null);
  assert.equal(buildPhoneHref('+91 [PHONE]'), null);
  assert.equal(buildInstagramUrl('[@HANDLE]'), null);
});

test('builds encoded WhatsApp, phone, and Instagram URLs when configured', () => {
  const url = buildWhatsAppUrl('Hi Sai Mehr!', '919876543210');
  assert.equal(url, 'https://wa.me/919876543210?text=Hi%20Sai%20Mehr!');
  assert.equal(buildPhoneHref('+91 98765 43210'), 'tel:+919876543210');
  assert.equal(buildInstagramUrl('@saimehrhome'), 'https://instagram.com/saimehrhome');
});

test('formats cart order, product inquiry, and console look messages', () => {
  const inquiry = buildProductInquiryMessage('Brass Jali Lantern');
  assert.equal(
    inquiry,
    "Hi Sai Mehr, I'm interested in the Brass Jali Lantern. Could you share the price and availability?"
  );

  const orderMsg = buildCartOrderMessage(
    [
      { name: 'Brass Jali Lantern', price: 2990, qty: 2 },
      { name: 'Enamelled Brass Diya', price: 1290, qty: 1 },
    ],
    7270
  );
  assert.ok(orderMsg.includes("Hi Sai Mehr, I'd like to order:"));
  assert.ok(orderMsg.includes('2x Brass Jali Lantern (₹2,990)'));
  assert.ok(orderMsg.includes('Total: ₹7,270'));
  assert.ok(orderMsg.includes('Name: ____ City: ____'));

  const consoleMsg = buildConsoleLookMessage([
    { name: 'Brass Enamel Table Lamp', price: 5900 },
  ]);
  assert.ok(consoleMsg.includes('Brass Enamel Table Lamp'));
  assert.ok(consoleMsg.includes('₹5,900'));
});
