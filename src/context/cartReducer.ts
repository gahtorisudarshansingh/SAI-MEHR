import type { Product } from '../data/products';

export interface CartItem {
  product: Product;
  qty: number;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | { type: 'ADD'; product: Product; qty?: number }
  | { type: 'REMOVE'; productId: string }
  | { type: 'SET_QTY'; productId: string; qty: number }
  | { type: 'CLEAR' }
  | { type: 'HYDRATE'; items: CartItem[] };

export const INITIAL_CART_STATE: CartState = {
  items: [],
};

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD': {
      const addQty = Math.max(1, Math.floor(action.qty ?? 1));
      const existing = state.items.find(
        (item) => item.product.id === action.product.id
      );
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.product.id === action.product.id
              ? { ...item, qty: item.qty + addQty }
              : item
          ),
        };
      }
      return {
        items: [...state.items, { product: action.product, qty: addQty }],
      };
    }

    case 'REMOVE':
      return {
        items: state.items.filter(
          (item) => item.product.id !== action.productId
        ),
      };

    case 'SET_QTY': {
      const nextQty = Math.floor(action.qty);
      if (nextQty <= 0) {
        return {
          items: state.items.filter(
            (item) => item.product.id !== action.productId
          ),
        };
      }
      return {
        items: state.items.map((item) =>
          item.product.id === action.productId
            ? { ...item, qty: nextQty }
            : item
        ),
      };
    }

    case 'CLEAR':
      return { items: [] };

    case 'HYDRATE':
      return { items: action.items };

    default:
      return state;
  }
}

export function getCartCount(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function getCartSubtotal(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
}
