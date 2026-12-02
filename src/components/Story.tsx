import { STORE_PHOTOS } from '../data/pngAssets';
import { useInView } from '../hooks/useInView';
import { SafePhoto } from './SafeImage';
import { PetalAccent } from './PetalAccent';

// PLACEHOLDER STATS: replace with real Sai Mehr milestones before launch.
const PLACEHOLDER_STATS = [
  { label: 'Years Curating Homes', value: '24+' },
  { label: 'Curated Objects In-Store', value: '450+' },
  { label: 'Signature Collections', value: '09' },
  { label: 'Residences Styled', value: '1,800+' },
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
      className="relative z-10 bg-[var(--bg-page)] text-[var(--text-primary)] py-24 sm:py-32 transition-colors duration-500 overflow-hidden"
    >
      <PetalAccent variant="story" />
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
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
      </div>
    </section>
  );
}
