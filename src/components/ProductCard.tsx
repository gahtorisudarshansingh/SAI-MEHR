import { useState } from 'react';
import type { Product } from '../data/products';
import { formatInr } from '../utils/shopLogic';
import { useCart } from '../context/CartContext';
import { SafePhoto, SafePng } from './SafeImage';

interface ProductCardProps {
  product: Product;
  theme: 'day' | 'night';
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  theme,
  onQuickView,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  const isNight = theme === 'night';

  return (
    <article className="group flex flex-col">
      {/* Sharp Architectural 4:5 Studio Frame */}
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden transition-colors duration-300 ${
          isNight ? 'bg-[#1c1815]' : 'bg-[var(--stone)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.name}`}
          className="relative w-full h-full block text-left cursor-pointer focus-visible:outline-[var(--brass)]"
        >
          {product.isPng && product.pngKey ? (
            <div className="relative w-full h-full flex items-center justify-center p-7 sm:p-9">
              {/* Whisper-soft grounded studio shadow */}
              <div
                aria-hidden="true"
                className="absolute bottom-7 left-1/2 -translate-x-1/2 w-[56%] h-3 rounded-full pointer-events-none transition-opacity duration-500 group-hover:opacity-65"
                style={{
                  background: isNight
                    ? 'radial-gradient(ellipse at center, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 72%)'
                    : 'radial-gradient(ellipse at center, rgba(23,20,18,0.14) 0%, rgba(23,20,18,0) 72%)',
                }}
              />
              <SafePng
                assetKey={product.pngKey}
                alt={product.name}
                className="relative z-10 max-h-[82%] max-w-[84%] w-auto h-auto object-contain transition-transform duration-500 ease-out group-hover:-translate-y-1 drop-shadow-[0_14px_20px_rgba(0,0,0,0.14)]"
              />
            </div>
          ) : (
            <SafePhoto
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          )}
        </button>

        {/* Quiet bottom quick-add reveal bar (always accessible on focus, glides smoothly on hover) */}
        <div className="absolute inset-x-0 bottom-0 z-20 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300 ease-out">
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to bag`}
            className={`w-full py-3 px-4 text-[11px] tracking-[0.18em] uppercase font-medium transition-colors duration-200 cursor-pointer ${
              added
                ? 'bg-[var(--olive)] text-white'
                : isNight
                  ? 'bg-[#f4efe6] text-[#12100e] hover:bg-[#c8a96b]'
                  : 'bg-[#171412]/95 text-[#f8f5ef] hover:bg-[var(--brass)]'
            }`}
          >
            {added ? 'Added to Bag' : 'Quick Add to Bag'}
          </button>
        </div>
      </div>

      {/* Unboxed Architectural Metadata (Zero Pill Badges) */}
      <div className="pt-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <p className="text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
            <span>{product.category}</span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--brass)]">{product.tag}</span>
              </>
            )}
          </p>

          <h3 className="mt-1.5 font-display text-[20px] sm:text-[22px] font-normal leading-[1.2] text-[var(--text-primary)]">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left hover:text-[var(--brass)] transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1.5">
          <span className="text-[14px] font-normal text-[var(--text-secondary)] tabular-nums">
            {formatInr(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to bag`}
            className={`text-[10px] sm:text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer whitespace-nowrap px-3 py-1.5 sm:px-0 sm:py-0.5 border sm:border-0 sm:border-b ${
              added
                ? 'border-[var(--olive)] bg-[var(--olive)] text-white sm:bg-transparent sm:text-[var(--olive)]'
                : 'border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--brass)] hover:text-[var(--brass)]'
            }`}
          >
            {added ? 'Added' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
}
