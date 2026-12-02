import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import { filterAndSortProducts, formatInr } from './shopLogic';

test('formatInr formats Indian rupee amounts cleanly without decimals', () => {
  assert.equal(formatInr(1490), '₹1,490');
  assert.equal(formatInr(125000), '₹1,25,000');
});

test('filterAndSortProducts filters by category and maxPrice', () => {
  const lamps = filterAndSortProducts(PRODUCTS, {
    category: 'Lamps & Shades',
    sort: 'featured',
  });
  assert.ok(lamps.length >= 3);
  assert.ok(lamps.every((p) => p.category === 'Lamps & Shades'));

  const under2k = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    maxPrice: 2000,
    sort: 'price-asc',
  });
  assert.ok(under2k.length >= 4);
  assert.ok(under2k.every((p) => p.price <= 2000));
  for (let i = 1; i < under2k.length; i += 1) {
    assert.ok(under2k[i].price >= under2k[i - 1].price);
  }
});

test('filterAndSortProducts sorts descending by price', () => {
  const desc = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    sort: 'price-desc',
  });
  assert.equal(desc.length, PRODUCTS.length);
  for (let i = 1; i < desc.length; i += 1) {
    assert.ok(desc[i].price <= desc[i - 1].price);
  }
});
