import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  cartReducer,
  getCartCount,
  getCartSubtotal,
  INITIAL_CART_STATE,
} from './cartReducer';

test('cartReducer adds, increments, updates qty, removes, and clears items', () => {
  const first = PRODUCTS[0];
  const second = PRODUCTS[1];

  let state = cartReducer(INITIAL_CART_STATE, { type: 'ADD', product: first, qty: 1 });
  assert.equal(getCartCount(state.items), 1);
  assert.equal(getCartSubtotal(state.items), first.price);

  state = cartReducer(state, { type: 'ADD', product: first, qty: 2 });
  assert.equal(getCartCount(state.items), 3);

  state = cartReducer(state, { type: 'ADD', product: second, qty: 1 });
  assert.equal(getCartCount(state.items), 4);
  assert.equal(getCartSubtotal(state.items), first.price * 3 + second.price);

  state = cartReducer(state, { type: 'SET_QTY', productId: first.id, qty: 1 });
  assert.equal(getCartCount(state.items), 2);

  // Setting qty to 0 removes the item
  state = cartReducer(state, { type: 'SET_QTY', productId: first.id, qty: 0 });
  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].product.id, second.id);

  state = cartReducer(state, { type: 'REMOVE', productId: second.id });
  assert.equal(state.items.length, 0);

  state = cartReducer(state, { type: 'ADD', product: first, qty: 2 });
  state = cartReducer(state, { type: 'CLEAR' });
  assert.equal(state.items.length, 0);
  assert.equal(getCartSubtotal(state.items), 0);
});
