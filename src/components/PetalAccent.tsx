import { PNG_ASSETS, type PngAssetKey } from '../data/pngAssets';

interface PetalSpec {
  key: PngAssetKey;
  className: string;
}

const VARIANT_SPECS: Record<'story' | 'festive' | 'reviews', readonly PetalSpec[]> = {
  // Single delicate rose-cream & olive botanical resting quietly in the Atelier margin
  story: [
    {
      key: 'petal-1',
      className:
        'w-12 sm:w-16 top-10 right-6 lg:right-14 rotate-[18deg] opacity-70 petal-breathe',
    },
    {
      key: 'petal-4',
      className:
        'w-9 sm:w-11 top-24 right-14 lg:right-28 -rotate-[26deg] opacity-50 petal-breathe-slow',
    },
  ],
  // Subtle warm marigold petal tucked gently in the Festive Capsule margin
  festive: [
    {
      key: 'petal-7',
      className:
        'w-11 sm:w-14 top-8 right-6 lg:right-14 rotate-[24deg] opacity-50 petal-breathe-slow',
    },
    {
      key: 'petal-9',
      className:
        'w-8 sm:w-10 bottom-10 left-8 -rotate-[34deg] opacity-35 petal-breathe',
    },
  ],
  // Editorial botanical touch beside the Reviews header
  reviews: [
    {
      key: 'petal-2',
      className:
        'w-11 sm:w-14 top-8 right-6 lg:right-14 rotate-[-16deg] opacity-65 petal-breathe',
    },
  ],
};

interface PetalAccentProps {
  variant: 'story' | 'festive' | 'reviews';
}

/**
 * Sparse, art-directed botanical petal accents using real boutique petal cutouts.
 * Rests quietly at editorial margins — never raining or obstructing copy.
 */
export function PetalAccent({ variant }: PetalAccentProps) {
  const specs = VARIANT_SPECS[variant];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {specs.map((spec) => {
        const asset = PNG_ASSETS[spec.key];
        return (
          <img
            key={spec.key}
            src={asset.src}
            alt=""
            width={asset.width}
            height={asset.height}
            loading="lazy"
            decoding="async"
            className={`absolute h-auto object-contain drop-shadow-[0_10px_18px_rgba(18,16,14,0.16)] ${spec.className}`}
          />
        );
      })}
    </div>
  );
}
