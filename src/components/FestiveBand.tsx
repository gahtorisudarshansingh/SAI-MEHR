import type { Category } from '../data/products';
import { STORE_PHOTOS } from '../data/pngAssets';
import { SafePhoto } from './SafeImage';
import { PetalAccent } from './PetalAccent';

interface FestiveBandProps {
  onShopFestive: (category: Category) => void;
}

export function FestiveBand({ onShopFestive }: FestiveBandProps) {
  return (
    <section
      id="festive"
      aria-labelledby="festive-heading"
      className="relative z-10 bg-[#15110e] text-[#f4efe6] py-24 sm:py-32 border-y border-white/10 overflow-hidden"
    >
      <PetalAccent variant="festive" />
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Editorial Festive Narrative */}
        <div className="lg:col-span-5">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#c8a96b]">
            The Festive Capsule
          </p>

          <h2
            id="festive-heading"
            className="mt-4 font-display font-light tracking-[-0.015em] leading-[1.0] text-white"
            style={{
              fontSize: 'clamp(40px, 5.2vw, 72px)',
              textWrap: 'balance',
            }}
          >
            Ceremonial Light,
            <br />
            <span className="italic text-[#e6d2ad]">Composed for Gatherings.</span>
          </h2>

          <p className="mt-6 text-[15px] sm:text-[16px] leading-relaxed text-[#f4efe6]/72 font-light max-w-md">
            Hand-pierced brass jali lanterns, cloisonné diyas, fluted glass hurricanes, and heirloom festive gift pieces curated to carry the quiet warmth of Diwali through every celebration of the year.
          </p>

          <div className="mt-8 pt-6 border-t border-white/12 flex flex-wrap gap-x-6 gap-y-2 text-[11px] tracking-[0.18em] uppercase text-[#f4efe6]/55">
            <span>Brass Lanterns</span>
            <span aria-hidden="true">·</span>
            <span>Enamelled Diyas</span>
            <span aria-hidden="true">·</span>
            <span>Rangoli Mats</span>
            <span aria-hidden="true">·</span>
            <span>Festive Gifting</span>
          </div>

          <div className="mt-9">
            <button
              type="button"
              onClick={() => onShopFestive('Festive')}
              className="inline-flex items-center justify-center bg-[#f4efe6] text-[#15110e] px-8 py-3.5 text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[#c8a96b] transition-colors duration-300 cursor-pointer whitespace-nowrap"
            >
              Explore Festive Edit
            </button>
          </div>
        </div>

        {/* Right: Architectural Photography Diptych */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
          <div className="sm:col-span-7 aspect-[4/5] overflow-hidden bg-[#1f1914]">
            <SafePhoto
              src={STORE_PHOTOS.candleSconce}
              alt="Forged brass wall sconces and warm evening candlelight at Sai Mehr"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="sm:col-span-5 flex flex-col justify-between gap-5">
            <div className="aspect-[4/4] sm:aspect-auto sm:flex-1 overflow-hidden bg-[#1f1914]">
              <SafePhoto
                src={STORE_PHOTOS.glassBirdsShelf}
                alt="Handcrafted crystal, gilded brass, and festive tableware curated at Sai Mehr"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 bg-[#1d1814] border border-white/10">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#c8a96b]">
                Bespoke Gifting
              </p>
              <p className="mt-2 font-display text-[22px] font-light leading-snug text-[#f4efe6]">
                Curated hampers &amp; festive room dressing prepared to order in our Ludhiana atelier.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
