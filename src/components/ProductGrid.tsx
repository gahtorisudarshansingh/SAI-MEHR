import { useMemo, useState } from 'react';
import {
  CATEGORIES,
  PRODUCTS,
  type Category,
  type Product,
} from '../data/products';
import {
  filterAndSortProducts,
  formatInr,
  type SortOption,
} from '../utils/shopLogic';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  theme: 'day' | 'night';
  selectedCategory: Category | 'All';
  onSelectCategory: (cat: Category | 'All') => void;
  maxPrice: number | null;
  onClearMaxPrice: () => void;
  onQuickView: (product: Product) => void;
}

const INITIAL_VISIBLE_ALL = 12;

export function ProductGrid({
  theme,
  selectedCategory,
  onSelectCategory,
  maxPrice,
  onClearMaxPrice,
  onQuickView,
}: ProductGridProps) {
  const [sort, setSort] = useState<SortOption>('featured');
  const [expandedAll, setExpandedAll] = useState(false);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(PRODUCTS, {
        category: selectedCategory,
        maxPrice,
        sort,
      }),
    [selectedCategory, maxPrice, sort]
  );

  const isFilteredView = selectedCategory !== 'All' || maxPrice !== null;
  const displayedProducts =
    isFilteredView || expandedAll
      ? filtered
      : filtered.slice(0, INITIAL_VISIBLE_ALL);

  const remainingCount = filtered.length - displayedProducts.length;

  return (
    <section
      id="shop"
      aria-labelledby="shop-heading"
      className="relative z-10 bg-[var(--bg-page)] text-[var(--text-primary)] py-20 sm:py-28 transition-colors duration-500"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-[var(--brass)]">
              The Permanent Collection
            </p>
            <h2
              id="shop-heading"
              className="mt-3 font-display font-light tracking-[-0.015em] leading-[1.02] text-[var(--text-primary)]"
              style={{
                fontSize: 'clamp(36px, 4.8vw, 64px)',
                textWrap: 'balance',
              }}
            >
              Curated Objects for the Home
            </h2>
          </div>

          <p className="text-[14px] sm:text-[15px] text-[var(--text-secondary)] max-w-md leading-relaxed">
            Small-batch porcelain lamps, cast brass vessels, everlasting botanicals, and hand-finished textiles available directly from our Ludhiana atelier.
          </p>
        </div>

        {/* Clean Architectural Filter Bar (Horizontal Underline Tabs, Zero Pills) */}
        <div className="sticky top-[72px] sm:top-[80px] z-20 -mx-6 sm:-mx-10 lg:-mx-14 px-6 sm:px-10 lg:px-14 py-4 bg-[var(--bg-page)]/95 backdrop-blur-md border-b border-[var(--border-hairline)] mb-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div
              role="group"
              aria-label="Filter collection by category"
              className="flex items-center lg:flex-wrap gap-x-4 xl:gap-x-5 gap-y-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-0.5 lg:pb-0"
            >
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('All');
                  setExpandedAll(false);
                }}
                aria-pressed={selectedCategory === 'All'}
                className={`relative py-1 text-[11px] tracking-[0.1em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'text-[var(--text-primary)] font-medium after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                All ({PRODUCTS.length})
              </button>

              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    aria-pressed={active}
                    className={`relative py-1 text-[11px] tracking-[0.1em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--text-primary)] font-medium after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Optional price cap & Sort */}
            <div className="flex items-center justify-between lg:justify-end gap-5 shrink-0">
              {typeof maxPrice === 'number' && (
                <button
                  type="button"
                  onClick={onClearMaxPrice}
                  className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-[var(--brass)] border-b border-[var(--brass)] pb-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Under {formatInr(maxPrice)}</span>
                  <span aria-hidden="true">×</span>
                </button>
              )}

              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="shop-sort-select"
                  className="text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] whitespace-nowrap"
                >
                  Sort
                </label>
                <select
                  id="shop-sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="bg-transparent text-[var(--text-primary)] border-b border-[var(--border-strong)] py-1 pr-6 text-[12px] tracking-[0.06em] cursor-pointer focus-visible:outline-[var(--brass)]"
                >
                  <option value="featured" className="text-[#171412] bg-[#f8f5ef]">
                    Featured
                  </option>
                  <option value="price-asc" className="text-[#171412] bg-[#f8f5ef]">
                    Price: Low to High
                  </option>
                  <option value="price-desc" className="text-[#171412] bg-[#f8f5ef]">
                    Price: High to Low
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Product Gallery Grid */}
        {displayedProducts.length === 0 ? (
          <div className="py-20 text-center border border-[var(--border-hairline)]">
            <p className="font-display text-3xl font-light text-[var(--text-primary)]">
              No pieces match this selection.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('All');
                onClearMaxPrice();
              }}
              className="mt-6 inline-flex items-center border border-[var(--border-strong)] px-7 py-3 text-[11px] tracking-[0.18em] uppercase hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div
              data-testid="product-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-12"
            >
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  theme={theme}
                  onQuickView={onQuickView}
                />
              ))}
            </div>

            {!isFilteredView && remainingCount > 0 && (
              <div className="mt-16 flex flex-col items-center">
                <p className="text-[12px] tracking-[0.14em] uppercase text-[var(--text-muted)] tabular-nums mb-4">
                  Showing {displayedProducts.length} of {filtered.length} Pieces
                </p>
                <button
                  type="button"
                  onClick={() => setExpandedAll(true)}
                  className="inline-flex items-center justify-center border border-[var(--border-strong)] px-10 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors duration-300 cursor-pointer whitespace-nowrap"
                >
                  View Complete Collection ({filtered.length})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
