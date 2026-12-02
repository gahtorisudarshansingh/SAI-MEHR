import { useEffect, useRef, useState } from 'react';
import type { Product } from '../data/products';
import { formatInr } from '../utils/shopLogic';
import {
  buildProductInquiryMessage,
  buildWhatsAppUrl,
} from '../utils/business';
import { useCart } from '../context/CartContext';
import { SafePhoto, SafePng } from './SafeImage';

interface QuickViewProps {
  product: Product | null;
  theme: 'day' | 'night';
  onClose: () => void;
}

export function QuickView({ product, theme, onClose }: QuickViewProps) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setQty(1);
    setAdded(false);
  }, [product?.id]);

  // Lock body scroll, trap focus, close on Esc
  useEffect(() => {
    if (!product) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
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
  }, [product, onClose]);

  if (!product) return null;

  const waUrl = buildWhatsAppUrl(buildProductInquiryMessage(product.name));
  const isNight = theme === 'night';

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 340);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 md:p-8 bg-black/72 backdrop-blur-xs animate-fade-slide-up overflow-y-auto overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`relative w-full max-w-4xl max-h-[92dvh] md:max-h-[88dvh] flex flex-col md:grid md:grid-cols-12 overflow-hidden shadow-2xl border ${
          isNight
            ? 'bg-[#171411] text-[#f4efe6] border-white/12'
            : 'bg-[#f8f5ef] text-[#171412] border-[#171412]/12'
        }`}
      >
        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close product quick view"
          className={`absolute top-3 right-3 sm:top-4 sm:right-4 z-30 w-10 h-10 flex items-center justify-center border transition-colors cursor-pointer ${
            isNight
              ? 'bg-[#171411]/90 text-[#f4efe6] border-white/15 hover:bg-[#f4efe6] hover:text-[#12100e]'
              : 'bg-[#f8f5ef]/95 text-[#171412] border-[#171412]/15 hover:bg-[#171412] hover:text-[#f8f5ef]'
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Scrollable Content Region on Mobile, Split 2-Column Grid on Desktop */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain md:contents">
          {/* Left 6 cols: Studio Gallery Panel (compact height on mobile so Add to Bag stays immediately reachable) */}
          <div
            className={`md:col-span-6 h-[220px] sm:h-[280px] md:h-auto md:min-h-[500px] shrink-0 flex items-center justify-center overflow-hidden ${
              isNight ? 'bg-[#1f1b17]' : 'bg-[#efece5]'
            }`}
          >
            {product.isPng && product.pngKey ? (
              <div className="w-full h-full flex items-center justify-center p-6 sm:p-8 md:p-10">
                <SafePng
                  assetKey={product.pngKey}
                  alt={product.name}
                  className="max-h-[180px] sm:max-h-[230px] md:max-h-[360px] max-w-[85%] w-auto h-auto object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.2)]"
                />
              </div>
            ) : (
              <SafePhoto
                src={product.image}
                alt={product.name}
                eager
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Right 6 cols: Scrollable Details + Pinned Purchase Actions */}
          <div className="md:col-span-6 flex flex-col justify-between md:min-h-0 md:overflow-y-auto">
            <div className="p-5 sm:p-7 md:p-10 pb-4 md:pb-6">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)] flex items-center gap-2 pr-10 md:pr-8">
                <span>{product.category}</span>
                {product.tag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{product.tag}</span>
                  </>
                )}
              </p>

              <h3
                id="quickview-title"
                className="mt-2.5 font-display text-[26px] sm:text-[32px] md:text-[36px] font-light leading-[1.12]"
              >
                {product.name}
              </h3>

              <p className="mt-3 text-[19px] sm:text-[20px] font-normal tabular-nums">
                {formatInr(product.price)}
              </p>

              <p className="mt-4 pt-4 border-t border-[var(--border-hairline)] text-[14px] sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {product.blurb}
              </p>
            </div>

            {/* Sticky Purchase Bar so Add to Bag is ALWAYS visible and tappable on mobile */}
            <div
              className={`sticky bottom-0 p-5 sm:p-7 md:p-10 pt-4 md:pt-0 space-y-3 sm:space-y-4 border-t md:border-t-0 ${
                isNight
                  ? 'bg-[#171411]/98 border-white/10'
                  : 'bg-[#f8f5ef]/98 border-[#171412]/10'
              }`}
            >
              {/* Minimalist Quantity Row */}
              <div className="flex items-center justify-between border border-[var(--border-strong)] px-4 py-2">
                <span className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                  Quantity
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 flex items-center justify-center hover:text-[var(--brass)] transition-colors cursor-pointer text-base"
                  >
                    −
                  </button>
                  <span
                    data-testid="quickview-qty"
                    className="w-6 text-center text-sm tabular-nums"
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 flex items-center justify-center hover:text-[var(--brass)] transition-colors cursor-pointer text-base"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`w-full py-3.5 sm:py-4 px-6 text-[12px] tracking-[0.2em] uppercase font-medium transition-colors cursor-pointer ${
                  added
                    ? 'bg-[var(--olive)] text-white'
                    : isNight
                      ? 'bg-[#f4efe6] text-[#12100e] hover:bg-[#c8a96b]'
                      : 'bg-[#171412] text-[#f8f5ef] hover:bg-[var(--brass)]'
                }`}
              >
                {added
                  ? 'Added to Bag'
                  : `Add to Bag · ${formatInr(product.price * qty)}`}
              </button>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center py-3 px-6 text-[11px] tracking-[0.2em] uppercase border border-[var(--border-strong)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
                >
                  Inquire via WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
