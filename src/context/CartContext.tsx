import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { PRODUCTS, type Product } from '../data/products';
import {
  cartReducer,
  getCartCount,
  getCartSubtotal,
  INITIAL_CART_STATE,
  type CartItem,
} from './cartReducer';

const STORAGE_KEY = 'sai_mehr_cart_v1';

interface StoredEntry {
  id: string;
  qty: number;
}

export interface FlyingItem {
  id: number;
  src: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  popTick: number;
  lastAddedTick: number;
  flyingItems: FlyingItem[];
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: Product,
    qty?: number,
    sourceRect?: DOMRect | null
  ) => void;
  removeFromCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  registerCartButton: (el: HTMLElement | null) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadPersistedCart(): CartItem[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const productById = new Map(PRODUCTS.map((p) => [p.id, p]));
    const hydrated: CartItem[] = [];
    for (const entry of parsed as StoredEntry[]) {
      if (
        entry &&
        typeof entry.id === 'string' &&
        typeof entry.qty === 'number' &&
        entry.qty > 0
      ) {
        const product = productById.get(entry.id);
        if (product) {
          hydrated.push({ product, qty: Math.floor(entry.qty) });
        }
      }
    }
    return hydrated;
  } catch {
    return [];
  }
}

function savePersistedCart(items: CartItem[]): void {
  try {
    if (typeof window === 'undefined') return;
    const minimal: StoredEntry[] = items.map((item) => ({
      id: item.product.id,
      qty: item.qty,
    }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(minimal));
  } catch {
    // Ignore storage quota or private mode errors safely
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(
    cartReducer,
    INITIAL_CART_STATE,
    () => ({ items: loadPersistedCart() })
  );
  const [isOpen, setIsOpen] = useState(false);
  const [popTick, setPopTick] = useState(0);
  const [lastAddedTick, setLastAddedTick] = useState(0);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const cartButtonRef = useRef<HTMLElement | null>(null);
  const flyIdRef = useRef(1);

  useEffect(() => {
    savePersistedCart(state.items);
  }, [state.items]);

  const registerCartButton = useCallback((el: HTMLElement | null) => {
    if (el) {
      cartButtonRef.current = el;
    }
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addToCart = useCallback(
    (product: Product, qty = 1, sourceRect?: DOMRect | null) => {
      dispatch({ type: 'ADD', product, qty });
      setPopTick((n) => n + 1);
      setLastAddedTick((n) => n + 1);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!prefersReduced && sourceRect && cartButtonRef.current) {
        const targetRect = cartButtonRef.current.getBoundingClientRect();
        if (targetRect.width > 0 || targetRect.height > 0) {
          const id = flyIdRef.current++;
          const startX = sourceRect.left + sourceRect.width / 2;
          const startY = sourceRect.top + sourceRect.height / 2;
          const targetX = targetRect.left + targetRect.width / 2;
          const targetY = targetRect.top + targetRect.height / 2;
          setFlyingItems((prev) => [
            ...prev.slice(-3),
            { id, src: product.image, startX, startY, targetX, targetY },
          ]);
          window.setTimeout(() => {
            setFlyingItems((prev) => prev.filter((f) => f.id !== id));
          }, 640);
        }
      }
    },
    []
  );

  const removeFromCart = useCallback((productId: string) => {
    dispatch({ type: 'REMOVE', productId });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    dispatch({ type: 'SET_QTY', productId, qty });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const count = useMemo(() => getCartCount(state.items), [state.items]);
  const subtotal = useMemo(() => getCartSubtotal(state.items), [state.items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      count,
      subtotal,
      isOpen,
      popTick,
      lastAddedTick,
      flyingItems,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      setQty,
      clearCart,
      registerCartButton,
    }),
    [
      state.items,
      count,
      subtotal,
      isOpen,
      popTick,
      lastAddedTick,
      flyingItems,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      setQty,
      clearCart,
      registerCartButton,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
