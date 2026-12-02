import { STORE_PHOTOS } from '../data/pngAssets';
import { useInView } from '../hooks/useInView';
import { SafePhoto } from './SafeImage';

// PLACEHOLDER STATS: replace with real Sai Mehr milestones before launch.
const PLACEHOLDER_STATS = [
  { label: 'Years Curating Homes', value: '24+' },
  { label: 'Curated Objects In-Store', value: '450+' },
  { label: 'Signature Collections', value: '09' },
  { label: 'Residences Styled', value: '1,800+' },
] as const;

// PLACEHOLDER TESTIMONIALS: replace with real Sai Mehr client quotes before launch.
const PLACEHOLDER_TESTIMONIALS = [
  {
    quote:
      'Every lamp and ginger jar we chose at Sai Mehr gave our drawing room the patina of a home collected over decades rather than furnished in a week.',
    author: 'Meera & Harpreet S.',
    context: 'Living Room Refresh · Ludhiana',
  },
  {
    quote:
      'Deepika has an extraordinary instinct for proportion and evening light. She composed our foyer console in twenty minutes and every guest notices it first.',
    author: 'Ritika K.',
    context: 'Console Styling & Private Gifting',
  },
  {
    quote:
      'The everlasting botanicals and embroidered textiles look serene season after season. It is our first stop ahead of every Diwali gathering.',
    author: 'Ananya G.',
    context: 'Annual Festive Styling Client',
  },
] as const;

interface StoryProps {
  onOpenLightbox: (index: number) => void;
}

export function Story({ onOpenLightbox }: StoryProps) {
  const [ref, visible] = useInView<HTMLElement>({ threshold: 0.1 }, true);

  return (
    <section
      id="story"
      ref={ref}
      aria-labelledby="story-heading"
      className="relative z-10 bg-[var(--bg-page)] text-[var(--text-primary)] py-24 sm:py-32 transition-colors duration-500"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Asymmetric Editorial Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Clean Architectural Boutique Portrait */}
          <div
            className={`lg:col-span-5 reveal-item ${visible ? 'is-visible' : ''}`}
          >
            <button
              type="button"
              onClick={() => onOpenLightbox(0)}
              aria-label="Inspect Sai Mehr boutique interior photograph"
              className="group block w-full overflow-hidden bg-[var(--bg-surface)] cursor-pointer text-left"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <SafePhoto
                  src={STORE_PHOTOS.shelfWide}
                  alt="Inside the Sai Mehr home decor atelier in Ludhiana"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-3 text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                The Ludhiana Showroom · Curated Objects &amp; Lighting
              </p>
            </button>
          </div>

          {/* Right: Founder Narrative */}
          <div
            className={`lg:col-span-7 lg:pl-6 reveal-item ${visible ? 'is-visible' : ''}`}
            style={{ transitionDelay: '100ms' }}
          >
            <p className="text-[11px] tracking-[0.24em] uppercase text-[var(--brass)]">
              The House of Sai Mehr
            </p>
            <h2
              id="story-heading"
              className="mt-4 font-display font-light tracking-[-0.015em] leading-[1.02]"
              style={{
                fontSize: 'clamp(36px, 4.8vw, 64px)',
                textWrap: 'balance',
              }}
            >
              Curated by Hand,
              <br />
              <span className="italic">Composed for Real Living.</span>
            </h2>

            {/* PLACEHOLDER STORY COPY: replace with Deepika's final approved bio copy if needed */}
            <p className="mt-7 text-[15px] sm:text-[16px] leading-[1.75] text-[var(--text-secondary)] max-w-xl">
              Founded by Deepika Oberai Sehgal, Sai Mehr began with a quiet conviction: an enduring room is never assembled from trends, but layered one thoughtful piece at a time. What began with fine bed linens and textiles has evolved into a warm atelier of porcelain lighting, hammered brass lanterns, everlasting botanicals, and seasonal objects selected for how they hold real evening light.
            </p>

            <blockquote className="mt-8 pt-7 border-t border-[var(--border-hairline)] font-display italic text-[24px] sm:text-[29px] font-light leading-[1.3] text-[var(--text-primary)] max-w-xl">
              &ldquo;A home does not need to resemble a catalogue. It simply needs one warm lamp and a corner that makes you exhale.&rdquo;
            </blockquote>

            <p className="mt-6 text-[14px] sm:text-[15px] leading-[1.75] text-[var(--text-secondary)] max-w-xl">
              Whether selecting a single brass diya for a housewarming or dressing an entire console for Diwali, every piece in our boutique is chosen to sit effortlessly alongside what you already treasure.
            </p>
          </div>
        </div>

        {/* Hairline Milestone Strip */}
        <div className="mt-20 sm:mt-24 py-10 border-y border-[var(--border-hairline)] grid grid-cols-2 lg:grid-cols-4 gap-8">
          {PLACEHOLDER_STATS.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-[40px] sm:text-[52px] font-light leading-none text-[var(--brass)] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2.5 text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Unboxed Editorial Client Reflections */}
        <div className="mt-20 sm:mt-24">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[var(--brass)] mb-8">
            From Homes We Have Styled
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
            {PLACEHOLDER_TESTIMONIALS.map((item, idx) => (
              <figure
                key={item.author}
                className={`py-8 md:py-2 flex flex-col justify-between gap-7 ${
                  idx === 0
                    ? 'md:pr-10'
                    : idx === 1
                      ? 'md:px-10'
                      : 'md:pl-10'
                }`}
              >
                <blockquote className="font-display text-[21px] sm:text-[23px] font-light leading-[1.45] text-[var(--text-primary)]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                <figcaption>
                  <p className="text-[13px] font-medium tracking-[0.04em] text-[var(--text-primary)]">
                    {item.author}
                  </p>
                  <p className="mt-1 text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)]">
                    {item.context}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
