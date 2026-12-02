import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatInr } from '../utils/shopLogic';
import {
  buildCartOrderMessage,
  buildWhatsAppUrl,
} from '../utils/business';

interface CartDrawerProps {
  theme: 'day' | 'night';
  onProceedToCheckout: () => void;
}

export function CartDrawer({ theme, onProceedToCheckout }: CartDrawerProps) {
  const {
    items,
    count,
    subtotal,
    isOpen,
    closeCart,
    setQty,
    removeFromCart,
    clearCart,
  } = useCart();
  const [copied, setCopied] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCart();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus();
    };
  }, [isOpen, closeCart]);

  const orderMessage = buildCartOrderMessage(
    items.map((item) => ({
      name: item.product.name,
      price: item.product.price,
      qty: item.qty,
    })),
    subtotal
  );

  const waOrderUrl = buildWhatsAppUrl(orderMessage);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const isNight = theme === 'night';

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-black/62 backdrop-blur-xs"
        onClick={closeCart}
      />

      {/* Slide-over Architectural Bag Drawer */}
      <aside
        ref={drawerRef}
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? 'true' : undefined}
        aria-label="Shopping bag"
        className={`absolute top-0 right-0 bottom-0 w-full sm:w-[440px] shadow-2xl flex flex-col transition-transform duration-300 ease-out border-l ${
          isNight
            ? 'bg-[#171411] text-[#f4efe6] border-white/12'
            : 'bg-[#f8f5ef] text-[#171412] border-[#171412]/12'
        } ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="px-7 py-6 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-[28px] font-light leading-none">
              Shopping Bag
            </h2>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)] mt-2 tabular-nums">
              {count} {count === 1 ? 'Piece' : 'Pieces'} Selected
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="w-10 h-10 border border-[var(--border-strong)] flex items-center justify-center hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-10 text-center">
            <p className="font-display text-[28px] font-light">
              Your bag is currently empty.
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--text-secondary)]">
              Explore our curated lamps, porcelain vessels, everlasting botanicals, and home textiles.
            </p>
            <button
              type="button"
              onClick={() => {
                closeCart();
                document
                  .querySelector('#shop')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mt-8 bg-[var(--text-primary)] text-[var(--bg-page)] px-8 py-3.5 text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer"
            >
              Explore Collection
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-7 py-2 divide-y divide-[var(--border-hairline)]">
              {items.map(({ product, qty }) => (
                <li key={product.id} className="py-5 flex gap-5">
                  <div
                    className={`w-20 h-24 overflow-hidden shrink-0 flex items-center justify-center ${
                      isNight ? 'bg-[#221e1a]' : 'bg-[#efece5]'
                    } ${product.isPng ? 'p-2.5' : ''}`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      decoding="async"
                      className={
                        product.isPng
                          ? 'max-w-full max-h-full object-contain'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-[19px] font-normal leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name} from bag`}
                        className="text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer pt-0.5"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[var(--border-strong)]">
                        <button
                          type="button"
                          onClick={() => setQty(product.id, qty - 1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-[13px] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(product.id, qty + 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-[14px] font-normal tabular-nums">
                        {formatInr(product.price * qty)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Footer */}
            <div className="px-7 py-6 border-t border-[var(--border-hairline)] space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                  Estimated Subtotal
                </span>
                <span
                  data-testid="cart-subtotal"
                  className="font-display text-[28px] font-light tabular-nums"
                >
                  {formatInr(subtotal)}
                </span>
              </div>

              <p className="text-[12px] text-[var(--text-muted)]">
                Pay online via Razorpay or UPI with your delivery address, or copy the summary for our Ludhiana boutique.
              </p>

              <button
                type="button"
                data-testid="proceed-checkout-btn"
                onClick={() => {
                  closeCart();
                  onProceedToCheckout();
                }}
                className="w-full inline-flex items-center justify-center py-4 px-6 bg-[var(--text-primary)] text-[var(--bg-page)] text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer"
              >
                Proceed to Online Checkout
              </button>

              {waOrderUrl ? (
                <a
                  href={waOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center py-3.5 px-6 border border-[var(--border-strong)] text-[var(--text-primary)] text-[11px] tracking-[0.18em] uppercase font-medium hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors"
                >
                  Place Order via WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  data-testid="copy-order-summary-btn"
                  onClick={handleCopySummary}
                  className="w-full inline-flex items-center justify-center py-3.5 px-6 border border-[var(--border-strong)] text-[var(--text-primary)] text-[11px] tracking-[0.18em] uppercase font-medium hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
                >
                  {copied ? 'Order Summary Copied' : 'Copy Order Summary for Boutique'}
                </button>
              )}

              <button
                type="button"
                onClick={clearCart}
                className="w-full py-2 text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Clear Bag
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
