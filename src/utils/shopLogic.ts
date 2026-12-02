import type { Category, Product } from '../data/products';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatInr(amount: number): string {
  return inrFormatter.format(amount);
}

export interface ProductFilterOptions {
  category: Category | 'All';
  maxPrice?: number | null;
  sort: SortOption;
}

export function filterAndSortProducts(
  products: readonly Product[],
  options: ProductFilterOptions
): Product[] {
  const { category, maxPrice, sort } = options;

  let filtered = products.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (typeof maxPrice === 'number' && p.price > maxPrice) return false;
    return true;
  });

  if (sort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  return filtered;
}
