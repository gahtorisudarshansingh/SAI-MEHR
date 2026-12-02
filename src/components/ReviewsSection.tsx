import React, { useEffect, useMemo, useState } from 'react';
import { BUSINESS } from '../data/business';
import {
  GOOGLE_REVIEW_SUMMARY,
  INITIAL_CLIENT_REVIEWS,
  REVIEW_CATEGORIES,
  type ClientReview,
  type ReviewCategory,
} from '../data/reviews';
import { PetalAccent } from './PetalAccent';

const STORAGE_KEY = 'sai_mehr_user_reviews_v1';

interface ReviewsSectionProps {
  theme: 'day' | 'night';
}

function loadUserReviews(): ClientReview[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ClientReview =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.author === 'string' &&
        typeof item.quote === 'string'
    );
  } catch {
    return [];
  }
}

function saveUserReviews(reviews: ClientReview[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota or private mode errors safely
  }
}

function StarRow({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 text-[var(--brass)]"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={n <= rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  );
}

function makeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ReviewsSection({ theme }: ReviewsSectionProps) {
  const [userReviews, setUserReviews] = useState<ClientReview[]>(() =>
    loadUserReviews()
  );
  const [activeCategory, setActiveCategory] = useState<ReviewCategory>('All');
  const [formOpen, setFormOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  // Review composer state
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('Ludhiana');
  const [category, setCategory] =
    useState<Exclude<ReviewCategory, 'All'>>('Home Décor');
  const [rating, setRating] = useState<5 | 4>(5);
  const [headline, setHeadline] = useState('');
  const [quote, setQuote] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    saveUserReviews(userReviews);
  }, [userReviews]);

  const allReviews = useMemo(
    () => [...userReviews, ...INITIAL_CLIENT_REVIEWS],
    [userReviews]
  );

  const filteredReviews = useMemo(() => {
    if (activeCategory === 'All') return allReviews;
    return allReviews.filter((r) => r.category === activeCategory);
  }, [allReviews, activeCategory]);

  const totalCountDisplay =
    userReviews.length > 0
      ? `${GOOGLE_REVIEW_SUMMARY.verifiedCount + userReviews.length}+`
      : GOOGLE_REVIEW_SUMMARY.totalReviewsLabel;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = author.trim();
    const cleanLocation = location.trim() || 'Ludhiana, Punjab';
    const cleanHeadline = headline.trim();
    const cleanQuote = quote.trim();

    if (cleanAuthor.length < 2) {
      setFormError('Please share your name.');
      return;
    }
    if (cleanQuote.length < 15) {
      setFormError('Please share at least a short sentence about your visit or pieces.');
      return;
    }

    const newReview: ClientReview = {
      id: `user-${Date.now()}`,
      author: cleanAuthor.slice(0, 60),
      initials: makeInitials(cleanAuthor),
      location: cleanLocation.slice(0, 60),
      rating,
      category,
      dateLabel: 'Just now · Boutique Patron',
      source: 'Verified Boutique Client',
      headline: cleanHeadline.slice(0, 90) || 'Curated home accents from Sai Mehr',
      quote: cleanQuote.slice(0, 420),
    };

    setUserReviews((prev) => [newReview, ...prev]);
    setActiveCategory('All');
    setAuthor('');
    setHeadline('');
    setQuote('');
    setFormError('');
    setFormOpen(false);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 4500);
  };

  const isNight = theme === 'night';

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative z-10 scroll-mt-20 bg-[var(--bg-surface)] text-[var(--text-primary)] py-24 sm:py-32 border-y border-[var(--border-hairline)] transition-colors duration-500 overflow-hidden"
    >
      {/* Tasteful single botanical petal accent at upper right margin */}
      <PetalAccent variant="reviews" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Top Architectural Header & Google Rating Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-14 border-b border-[var(--border-hairline)]">
          <div className="lg:col-span-6">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[var(--brass)]">
              Client Reflections · Google Reviews
            </p>
            <h2
              id="reviews-heading"
              className="mt-4 font-display font-light tracking-[-0.015em] leading-[1.0]"
              style={{
                fontSize: 'clamp(36px, 4.8vw, 66px)',
                textWrap: 'balance',
              }}
            >
              Trusted Across Homes
              <br />
              <span className="italic">Styled by Sai Mehr.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-lg">
              Rated <strong className="font-medium text-[var(--text-primary)]">4.9 out of 5</strong> across public Google &amp; local client listings for exclusive home décor, lighting, bespoke furnishings, and Deepika Oberai Sehgal&rsquo;s personal styling guidance.
            </p>
          </div>

          {/* Structured Google Rating Scorecard */}
          <div
            className={`lg:col-span-6 p-6 sm:p-8 border border-[var(--border-hairline)] ${
              isNight ? 'bg-[#171411]' : 'bg-[#f8f5ef]'
            }`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 sm:border-r sm:border-[var(--border-hairline)] sm:pr-6">
                <div className="flex items-baseline gap-2.5">
                  <span
                    data-testid="reviews-average-rating"
                    className="font-display text-[56px] sm:text-[64px] font-light leading-none text-[var(--text-primary)] tabular-nums"
                  >
                    {GOOGLE_REVIEW_SUMMARY.averageRating.toFixed(1)}
                  </span>
                  <span className="text-[13px] text-[var(--text-muted)]">
                    / 5.0
                  </span>
                </div>
                <div className="mt-2.5">
                  <StarRow rating={5} size={15} />
                </div>
                <p className="mt-2.5 text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                  {totalCountDisplay} Verified Ratings
                </p>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                {GOOGLE_REVIEW_SUMMARY.breakdown.slice(0, 3).map((row) => (
                  <div
                    key={row.stars}
                    className="flex items-center gap-3 text-[12px]"
                  >
                    <span className="w-8 text-[var(--text-secondary)] tabular-nums shrink-0">
                      {row.stars} ★
                    </span>
                    <div className="flex-1 h-[4px] bg-[var(--border-hairline)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--brass)]"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                      {row.percent}%
                    </span>
                  </div>
                ))}

                <div className="pt-3 flex flex-wrap items-center gap-4">
                  <a
                    href={BUSINESS.directions}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase font-medium text-[var(--text-primary)] border-b border-[var(--brass)] pb-0.5 hover:text-[var(--brass)] transition-colors"
                  >
                    <span>View on Google</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setFormOpen((o) => !o)}
                    className="inline-flex items-center justify-center px-4 py-2 border border-[var(--border-strong)] text-[11px] tracking-[0.18em] uppercase text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
                  >
                    {formOpen ? 'Close Form' : 'Write a Review'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Optional Inline Review Submission Panel */}
        {formOpen && (
          <form
            onSubmit={handleSubmitReview}
            noValidate
            className={`mt-8 p-6 sm:p-8 border border-[var(--border-strong)] animate-fade-slide-up ${
              isNight ? 'bg-[#171411]' : 'bg-[#f8f5ef]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)]">
                  Share Your Experience
                </p>
                <h3 className="mt-1 font-display text-[26px] font-light">
                  Add a Client Reflection
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                  Rating:
                </span>
                {([5, 4] as const).map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    aria-pressed={rating === starVal}
                    className={`px-3 py-1.5 text-[12px] border transition-colors cursor-pointer ${
                      rating === starVal
                        ? 'bg-[var(--text-primary)] text-[var(--bg-page)] border-[var(--text-primary)]'
                        : 'border-[var(--border-strong)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {starVal} ★
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label
                  htmlFor="review-author"
                  className="block text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] mb-2"
                >
                  Your Name *
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={author}
                  onChange={(e) => {
                    setAuthor(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g. Priya Sharma"
                  className="w-full bg-transparent border-b border-[var(--border-strong)] py-2 text-[14px] focus:border-[var(--brass)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="review-location"
                  className="block text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] mb-2"
                >
                  Locality / City
                </label>
                <input
                  id="review-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Sarabha Nagar, Ludhiana"
                  className="w-full bg-transparent border-b border-[var(--border-strong)] py-2 text-[14px] focus:border-[var(--brass)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="review-category"
                  className="block text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] mb-2"
                >
                  Collection Styled
                </label>
                <select
                  id="review-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value as Exclude<ReviewCategory, 'All'>
                    )
                  }
                  className={`w-full border-b border-[var(--border-strong)] py-2 text-[14px] focus:border-[var(--brass)] focus:outline-none ${
                    isNight ? 'bg-[#171411]' : 'bg-[#f8f5ef]'
                  }`}
                >
                  {REVIEW_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5">
              <div>
                <label
                  htmlFor="review-headline"
                  className="block text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] mb-2"
                >
                  Headline
                </label>
                <input
                  id="review-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Timeless lamps and warm personal guidance"
                  className="w-full bg-transparent border-b border-[var(--border-strong)] py-2 text-[14px] focus:border-[var(--brass)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="review-quote"
                  className="block text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] mb-2"
                >
                  Your Reflection *
                </label>
                <textarea
                  id="review-quote"
                  rows={3}
                  value={quote}
                  onChange={(e) => {
                    setQuote(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Share what you picked up for your home or how Deepika helped style your space..."
                  className="w-full bg-transparent border border-[var(--border-strong)] p-3 text-[14px] focus:border-[var(--brass)] focus:outline-none resize-none"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="mt-3 text-[13px] text-[#b84737]">
                {formError}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[12px] text-[var(--text-muted)]">
                Your reflection appears immediately below and can also be shared on Google Maps.
              </p>
              <button
                type="submit"
                className="bg-[var(--text-primary)] text-[var(--bg-page)] px-7 py-3 text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer"
              >
                Publish Review
              </button>
            </div>
          </form>
        )}

        {submittedNotice && (
          <p
            role="status"
            className="mt-6 px-5 py-3 border border-[var(--brass)]/40 text-[13px] text-[var(--text-primary)]"
          >
            Thank you for sharing your reflection with the Sai Mehr atelier.
          </p>
        )}

        {/* Hairline Category Filter Rail */}
        <div
          role="tablist"
          aria-label="Filter client reviews by collection"
          className="mt-10 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar border-b border-[var(--border-hairline)]"
        >
          {REVIEW_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            const count =
              cat === 'All'
                ? allReviews.length
                : allReviews.filter((r) => r.category === cat).length;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`relative pb-3.5 text-[12px] tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{cat}</span>
                <span className="ml-1.5 text-[10px] opacity-60 tabular-nums">
                  ({count})
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[var(--brass)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Structured Luxury Editorial Review Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              data-testid="review-card"
              className={`flex flex-col justify-between p-7 sm:p-8 border border-[var(--border-hairline)] transition-colors duration-300 ${
                isNight
                  ? 'bg-[#171411] hover:border-white/25'
                  : 'bg-[#f8f5ef] hover:border-[#171412]/28'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <StarRow rating={review.rating} size={13} />
                  <span className="text-[10px] tracking-[0.18em] uppercase text-[var(--brass)]">
                    {review.category}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[23px] sm:text-[25px] font-normal leading-[1.2] text-[var(--text-primary)]">
                  &ldquo;{review.headline}&rdquo;
                </h3>

                <p className="mt-3.5 text-[14px] leading-[1.7] text-[var(--text-secondary)]">
                  {review.quote}
                </p>
              </div>

              <footer className="mt-7 pt-5 border-t border-[var(--border-hairline)] flex items-center gap-3.5">
                <div
                  aria-hidden="true"
                  className={`w-10 h-10 flex items-center justify-center text-[11px] tracking-[0.14em] font-medium shrink-0 border border-[var(--border-strong)] ${
                    isNight
                      ? 'bg-[#221e1a] text-[#e6d2ad]'
                      : 'bg-[#efece5] text-[#171412]'
                  }`}
                >
                  {review.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                    {review.author}
                  </p>
                  <p className="mt-0.5 text-[11px] tracking-[0.1em] uppercase text-[var(--text-muted)] truncate">
                    {review.location} · {review.source}
                  </p>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
