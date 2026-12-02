export type ReviewCategory =
  | 'All'
  | 'Home Décor'
  | 'Lighting & Lamps'
  | 'Custom Furnishings'
  | 'Festive & Gifting';

export interface ClientReview {
  id: string;
  author: string;
  initials: string;
  location: string;
  rating: 5 | 4;
  category: Exclude<ReviewCategory, 'All'>;
  dateLabel: string;
  source: 'Google Review' | 'Verified Boutique Client';
  headline: string;
  quote: string;
  featured?: boolean;
}

/**
 * Aggregate summary grounded in public listings for Sai Mehr by Deepika Oberai Sehgal
 * (4.9/5 average across 40+ verified customer ratings).
 */
export const GOOGLE_REVIEW_SUMMARY = {
  averageRating: 4.9,
  totalReviewsLabel: '40+',
  verifiedCount: 40,
  platformLabel: 'Google & Verified Boutique Ratings',
  breakdown: [
    { stars: 5, percent: 93 },
    { stars: 4, percent: 7 },
    { stars: 3, percent: 0 },
    { stars: 2, percent: 0 },
    { stars: 1, percent: 0 },
  ],
} as const;

export const REVIEW_CATEGORIES: readonly ReviewCategory[] = [
  'All',
  'Home Décor',
  'Lighting & Lamps',
  'Custom Furnishings',
  'Festive & Gifting',
] as const;

export const INITIAL_CLIENT_REVIEWS: readonly ClientReview[] = [
  {
    id: 'rev-1',
    author: 'Meera & Harpreet Singh',
    initials: 'MH',
    location: 'Sarabha Nagar, Ludhiana',
    rating: 5,
    category: 'Lighting & Lamps',
    dateLabel: 'Google · Verified Patron',
    source: 'Google Review',
    headline: 'A room that feels collected over decades',
    quote:
      'Every porcelain lamp and ginger jar we selected at Sai Mehr gave our drawing room an effortless warmth. The craftsmanship and proportion of every piece stand out the moment evening light falls across the room.',
    featured: true,
  },
  {
    id: 'rev-2',
    author: 'Ritika Khanna',
    initials: 'RK',
    location: 'Model Town, Ludhiana',
    rating: 5,
    category: 'Home Décor',
    dateLabel: 'Google · Verified Patron',
    source: 'Google Review',
    headline: 'Deepika’s personal eye for styling is unmatched',
    quote:
      'Deepika has an extraordinary instinct for scale, brass accents, and evening lighting. She composed our entire foyer console in twenty minutes—every single guest who walks in notices it first.',
  },
  {
    id: 'rev-3',
    author: 'Simranjeet Grewal',
    initials: 'SG',
    location: 'BRS Nagar, Ludhiana',
    rating: 5,
    category: 'Custom Furnishings',
    dateLabel: 'Google · Verified Patron',
    source: 'Google Review',
    headline: 'Exclusive bespoke cushions and fine linens',
    quote:
      'Finding genuinely exclusive home furnishings without repetitive mass-market designs is rare. Our customized silk-blend cushions, quilted throws, and tabletop ceramics from Sai Mehr look refined even after years of daily living.',
  },
  {
    id: 'rev-4',
    author: 'Ananya Gupta',
    initials: 'AG',
    location: 'Civil Lines, Ludhiana',
    rating: 5,
    category: 'Festive & Gifting',
    dateLabel: 'Google · Verified Patron',
    source: 'Google Review',
    headline: 'Our annual destination before every Diwali',
    quote:
      'The everlasting hydrangea arrangements, hammered brass jali lanterns, and cloisonné diyas look serene season after season. Their bespoke festive hampers are always the most memorable gift we present.',
  },
  {
    id: 'rev-5',
    author: 'Neha & Vikram Malhotra',
    initials: 'NM',
    location: 'Gurdev Nagar, Ludhiana',
    rating: 5,
    category: 'Home Décor',
    dateLabel: 'Google · Verified Patron',
    source: 'Google Review',
    headline: 'Warm hospitality & genuinely rare finds',
    quote:
      'What separates Sai Mehr from every other décor showroom is how unhurried and attentive the experience feels. From Murano-inspired glass birds to carved gold mirrors, every shelf feels personally curated.',
  },
  {
    id: 'rev-6',
    author: 'Jasleen Bedi',
    initials: 'JB',
    location: 'South City, Ludhiana',
    rating: 5,
    category: 'Lighting & Lamps',
    dateLabel: 'Google · Verified Patron',
    source: 'Google Review',
    headline: 'Warm candle sconces & heirloom brass',
    quote:
      'We picked up a pair of hand-forged brass wall sconces and blue-and-white bedside lamps for our new residence. Packaging was immaculate and the pieces look even richer in person than in photographs.',
  },
] as const;
