import { useEffect, useRef } from 'react';
import { GALLERY_PHOTOS } from '../data/pngAssets';
import { SafePhoto } from './SafeImage';

interface GalleryLightboxProps {
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
}

export function GalleryLightbox({
  activeIndex,
  onChangeIndex,
}: GalleryLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onChangeIndex(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((activeIndex + 1) % GALLERY_PHOTOS.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex(
          (activeIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus();
    };
  }, [activeIndex, onChangeIndex]);

  if (activeIndex === null) return null;
  const current = GALLERY_PHOTOS[activeIndex] ?? GALLERY_PHOTOS[0];
  const padNum = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sai Mehr boutique gallery"
      className="fixed inset-0 z-50 bg-[#0d0a08]/95 backdrop-blur-md flex flex-col justify-between p-5 sm:p-10 animate-fade-slide-up"
      onClick={(e) => {
        if (e.target === e.currentTarget) onChangeIndex(null);
      }}
    >
      {/* Top Bar */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between text-[#f8f5ef]">
        <div className="flex items-center gap-4">
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#c5a467]">
            Atelier Archive
          </span>
          <span
            aria-hidden="true"
            className="w-6 h-[1px] bg-[#f8f5ef]/20 hidden sm:inline-block"
          />
          <span className="text-[12px] tracking-[0.18em] text-[#f8f5ef]/60 tabular-nums">
            {padNum(activeIndex + 1)} / {padNum(GALLERY_PHOTOS.length)}
          </span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => onChangeIndex(null)}
          aria-label="Close gallery lightbox"
          className="h-10 px-4 border border-[#f8f5ef]/20 text-[11px] uppercase tracking-[0.22em] text-[#f8f5ef]/85 hover:bg-[#f8f5ef] hover:text-[#15110e] transition-colors cursor-pointer"
        >
          Close ×
        </button>
      </div>

      {/* Main Photograph Stage */}
      <div
        className="w-full max-w-5xl mx-auto my-6 flex-1 min-h-0 flex items-center justify-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) onChangeIndex(null);
        }}
      >
        <figure className="relative max-h-full max-w-full flex flex-col items-center">
          <div className="relative overflow-hidden border border-[#f8f5ef]/12 bg-[#17120e] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
            <SafePhoto
              src={current.src}
              alt={current.caption}
              eager
              className="block max-h-[68vh] w-auto max-w-[90vw] sm:max-w-[78vw] object-contain"
            />
          </div>
          <figcaption className="mt-5 text-center font-heading text-xl sm:text-2xl font-light text-[#f8f5ef]/90 tracking-[0.01em] max-w-2xl">
            {current.caption}
          </figcaption>
        </figure>
      </div>

      {/* Bottom Controls */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between border-t border-[#f8f5ef]/12 pt-5">
        <button
          type="button"
          onClick={() =>
            onChangeIndex(
              (activeIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
            )
          }
          aria-label="Previous boutique photo"
          className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#f8f5ef]/80 hover:text-[#c5a467] transition-colors cursor-pointer py-2"
        >
          <span aria-hidden="true">←</span>
          <span>Previous</span>
        </button>

        <div className="hidden sm:flex items-center gap-2">
          {GALLERY_PHOTOS.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-label={`View gallery image ${idx + 1}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={`h-[2px] transition-all cursor-pointer ${
                idx === activeIndex
                  ? 'w-8 bg-[#c5a467]'
                  : 'w-4 bg-[#f8f5ef]/25 hover:bg-[#f8f5ef]/55'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            onChangeIndex((activeIndex + 1) % GALLERY_PHOTOS.length)
          }
          aria-label="Next boutique photo"
          className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#f8f5ef]/80 hover:text-[#c5a467] transition-colors cursor-pointer py-2"
        >
          <span>Next</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
