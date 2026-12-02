import { useRef, useState } from 'react';
import { STORE_PHOTOS, STORE_VIDEOS } from '../data/pngAssets';
import { useVideoScrub } from '../hooks/useVideoScrub';

interface HeroProps {
  onExploreCollection: () => void;
  onExploreLookbook: () => void;
}

export function Hero({ onExploreCollection, onExploreLookbook }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  // Smooth horizontal mouse/touch video scrub across the boutique walkthrough
  useVideoScrub(videoRef, !videoFailed);

  return (
    <section
      id="top"
      aria-label="Sai Mehr Home Decor Atelier"
      className="relative h-screen min-h-[680px] max-h-[1080px] w-full overflow-hidden bg-[#12100e] text-[#f8f5ef]"
    >
      {/* Full-Bleed Real Boutique Walkthrough Film (with crisp high-res photo poster) */}
      <div className="absolute inset-0">
        {!videoFailed ? (
          <video
            ref={videoRef}
            src={STORE_VIDEOS.interior}
            poster={STORE_PHOTOS.shelfWide}
            muted
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
        ) : (
          <img
            src={STORE_PHOTOS.shelfWide}
            alt="Inside the Sai Mehr home decor boutique"
            className="w-full h-full object-cover object-center"
          />
        )}

        {/* Measured architectural scrims: crisp top header readability & luminous bottom-left editorial stage */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent"
        />
      </div>

      {/* Editorial Campaign Content */}
      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-28 pb-16 sm:pb-20 flex flex-col justify-end">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 max-w-2xl">
            <p className="text-[11px] sm:text-[12px] tracking-[0.24em] uppercase text-[#e6d7bd] mb-5">
              Ludhiana Atelier · Curated by Deepika Oberai Sehgal
            </p>

            <h1
              className="font-display font-light tracking-[-0.015em] leading-[0.97] text-white"
              style={{
                fontSize: 'clamp(46px, 6.8vw, 96px)',
                textWrap: 'balance',
              }}
            >
              Objects of Warmth,
              <br />
              <span className="italic font-light text-[#ebdcc2]">
                Composed for Living.
              </span>
            </h1>

            <p className="mt-6 text-[15px] sm:text-[17px] leading-relaxed text-white/80 max-w-lg font-light">
              Fine porcelain lighting, hand-cast brass accents, everlasting botanicals, and heirloom textiles curated to bring quiet poise to every room.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex items-center justify-center bg-[#f8f5ef] text-[#171412] px-8 py-3.5 text-[12px] tracking-[0.18em] uppercase font-medium hover:bg-[#c8a96b] hover:text-[#12100e] transition-colors duration-300 cursor-pointer whitespace-nowrap"
              >
                Explore the Collection
              </button>

              <button
                type="button"
                onClick={onExploreLookbook}
                className="inline-flex items-center gap-2.5 text-[12px] tracking-[0.18em] uppercase text-white/90 hover:text-[#ebdcc2] pb-1 border-b border-white/40 hover:border-[#ebdcc2] transition-colors duration-300 cursor-pointer whitespace-nowrap"
              >
                <span>View the Lookbook</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Quiet right-side interactive film scrubber cue */}
          <div className="hidden lg:flex lg:col-span-4 flex-col items-end justify-end pb-1">
            <div className="flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-white/65">
              <span className="w-10 h-[1px] bg-white/40" aria-hidden="true" />
              <span>Glide cursor to tour the boutique</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
