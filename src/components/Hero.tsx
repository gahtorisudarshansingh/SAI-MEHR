import { useEffect, useRef, useState } from 'react';
import {
  HERO_PLAYLIST,
  getNextShotIndex,
  shouldLoopClip,
  type HeroShot,
} from '../utils/heroReel';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface HeroProps {
  onExploreCollection: () => void;
  onExploreLookbook: () => void;
}

const SHOT_DURATION_MS = 6200;

interface FullScreenShotLayerProps {
  shot: HeroShot;
  active: boolean;
  preloadHint: boolean;
  reducedMotion: boolean;
}

function FullScreenShotLayer({
  shot,
  active,
  preloadHint,
  reducedMotion,
}: FullScreenShotLayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;

    if (reducedMotion || !active) {
      video.pause();
      return;
    }

    const startFromExcerpt = () => {
      try {
        if (
          Number.isFinite(video.duration) &&
          video.duration > shot.startAtSeconds + 0.4
        ) {
          video.currentTime = shot.startAtSeconds;
        }
      } catch {
        // Safely retried on loadedmetadata
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay gracefully falls back to crisp poster image
        });
      }
    };

    const onLoadedMetadata = () => startFromExcerpt();
    const onTimeUpdate = () => {
      if (
        shouldLoopClip(
          video.currentTime,
          shot.startAtSeconds,
          shot.maxDurationSeconds
        )
      ) {
        video.currentTime = shot.startAtSeconds;
      }
    };

    if (video.readyState >= 1) {
      startFromExcerpt();
    }

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('timeupdate', onTimeUpdate);
    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('timeupdate', onTimeUpdate);
    };
  }, [active, failed, reducedMotion, shot.maxDurationSeconds, shot.startAtSeconds]);

  return (
    <div
      data-hero-shot={shot.id}
      data-active={active ? 'true' : 'false'}
      className={`absolute inset-0 h-full w-full overflow-hidden bg-[#12100e] transition-opacity duration-1000 ease-out ${
        active ? 'opacity-100 z-[2]' : 'opacity-0 z-[1] pointer-events-none'
      }`}
    >
      {!failed && !reducedMotion ? (
        <video
          ref={videoRef}
          src={shot.videoSrc}
          poster={shot.posterSrc}
          autoPlay={active}
          muted
          loop
          playsInline
          preload={active || preloadHint ? 'auto' : 'metadata'}
          onError={() => setFailed(true)}
          style={{ objectPosition: shot.objectPosition ?? 'center center' }}
          className="h-full w-full object-cover scale-[1.01]"
        />
      ) : (
        <img
          src={shot.posterSrc}
          alt={shot.label}
          style={{ objectPosition: shot.objectPosition ?? 'center center' }}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function Hero({ onExploreCollection, onExploreLookbook }: HeroProps) {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => getNextShotIndex(prev, HERO_PLAYLIST.length));
    }, SHOT_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, activeIndex]);

  const activeShot = HERO_PLAYLIST[activeIndex] ?? HERO_PLAYLIST[0];
  const nextIndex = getNextShotIndex(activeIndex, HERO_PLAYLIST.length);

  return (
    <section
      id="top"
      aria-label="Sai Mehr Home Decor Atelier"
      className="relative h-screen min-h-[640px] max-h-[1080px] w-full overflow-hidden bg-[#12100e] text-[#f8f5ef]"
    >
      {/* Single Full-Bleed Crossfading Boutique Film Layer (One video across full screen at a time) */}
      <div className="absolute inset-0" aria-hidden="true">
        {HERO_PLAYLIST.map((shot, idx) => (
          <FullScreenShotLayer
            key={shot.id}
            shot={shot}
            active={idx === activeIndex}
            preloadHint={idx === nextIndex}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Architectural scrims for crisp serif readability over full-bleed motion */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-b from-[#0f0c0a]/62 via-[#0f0c0a]/22 to-[#0f0c0a]/86 pointer-events-none" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-r from-[#0f0c0a]/76 via-[#0f0c0a]/28 to-transparent pointer-events-none" />
      </div>

      {/* Editorial Campaign Overlay */}
      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-28 pb-12 sm:pb-16 flex flex-col justify-end">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 max-w-2xl">
            <p className="text-[11px] sm:text-[12px] tracking-[0.24em] uppercase text-[#e6d7bd] mb-4 sm:mb-5">
              Ludhiana Atelier · Curated by Deepika Oberai Sehgal
            </p>

            <h1
              className="font-display font-light tracking-[-0.015em] leading-[0.97] text-white"
              style={{
                fontSize: 'clamp(44px, 6.6vw, 92px)',
                textWrap: 'balance',
              }}
            >
              Objects of Warmth,
              <br />
              <span className="italic font-light text-[#ebdcc2]">
                Composed for Living.
              </span>
            </h1>

            <p className="mt-5 sm:mt-6 text-[15px] sm:text-[17px] leading-relaxed text-white/84 max-w-lg font-light">
              Fine porcelain lighting, hand-cast brass accents, everlasting botanicals, and heirloom textiles curated to bring quiet poise to every room.
            </p>

            <div className="mt-8 sm:mt-9 flex flex-wrap items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex items-center justify-center bg-[#f8f5ef] text-[#171412] px-7 sm:px-8 py-3.5 text-[12px] tracking-[0.18em] uppercase font-medium hover:bg-[#c8a96b] hover:text-[#12100e] transition-colors duration-300 cursor-pointer whitespace-nowrap"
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

          {/* Quiet Sequential Film Chapter Switcher */}
          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end gap-2.5 pb-1">
            <div className="lg:text-right">
              <p
                data-testid="hero-active-shot-label"
                className="text-[11px] tracking-[0.22em] uppercase text-[#ebdcc2]"
              >
                {activeShot.chapter} · {activeShot.label}
              </p>
              <p className="mt-0.5 text-[12px] text-white/65 font-light">
                {activeShot.subtitle}
              </p>
            </div>

            <div
              role="group"
              aria-label="Boutique film chapter selection"
              className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
            >
              {HERO_PLAYLIST.map((shot, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={selected}
                    aria-label={`Play film ${shot.chapter}: ${shot.label}`}
                    className={`flex items-center gap-1.5 py-1 text-[11px] tracking-[0.18em] uppercase tabular-nums transition-colors cursor-pointer ${
                      selected
                        ? 'text-[#f8f5ef]'
                        : 'text-white/45 hover:text-white/85'
                    }`}
                  >
                    <span>{shot.chapter}</span>
                    <span
                      aria-hidden="true"
                      className={`block h-[1.5px] transition-all duration-300 ${
                        selected ? 'w-7 bg-[#c8a96b]' : 'w-3 bg-white/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
