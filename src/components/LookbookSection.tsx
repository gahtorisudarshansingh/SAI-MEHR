import { useMemo, useState } from 'react';
import { PRODUCTS, type Category, type Product } from '../data/products';
import { STORE_PHOTOS, STORE_VIDEOS } from '../data/pngAssets';
import { formatInr } from '../utils/shopLogic';
import { buildConsoleLookMessage, buildWhatsAppUrl } from '../utils/business';
import { useCart } from '../context/CartContext';
import { SafePhoto } from './SafeImage';

interface VignettePin {
  number: string;
  productId: string;
  leftPct: number;
  topPct: number;
}

interface RoomVignette {
  id: string;
  chapter: string;
  title: string;
  subtitle: string;
  photo: string;
  alt: string;
  lightboxIndex: number;
  pins: VignettePin[];
}

const VIGNETTES: RoomVignette[] = [
  {
    id: 'gilded-wall',
    chapter: '01',
    title: 'The Gilded Wall',
    subtitle:
      'Hand-hammered metallic florals layered with cobalt porcelain ginger jars and warm evening lighting.',
    photo: STORE_PHOTOS.lampsGoldWall,
    alt: 'Sai Mehr showroom wall featuring hammered gold metal wall flowers, ginger jars, and lamps',
    lightboxIndex: 2,
    pins: [
      { number: '01', productId: 'gold-wall-flower-set', leftPct: 58, topPct: 62 },
      { number: '02', productId: 'lamp-brass-enamel', leftPct: 33, topPct: 48 },
      { number: '03', productId: 'peony-ginger-jar', leftPct: 68, topPct: 34 },
      { number: '04', productId: 'enamel-keepsake-box', leftPct: 46, topPct: 80 },
    ],
  },
  {
    id: 'porcelain-reflections',
    chapter: '02',
    title: 'Porcelain & Reflections',
    subtitle:
      'An antique gilded mirror anchoring blue-and-white ceramic table lamps and sculptural shelf accents.',
    photo: STORE_PHOTOS.lampsMirrorRoom,
    alt: 'Baroque oval gold mirror framed beside blue-and-white porcelain table lamps at Sai Mehr',
    lightboxIndex: 1,
    pins: [
      { number: '01', productId: 'baroque-oval-mirror', leftPct: 51, topPct: 36 },
      { number: '02', productId: 'lamp-blue-porcelain', leftPct: 31, topPct: 58 },
      { number: '03', productId: 'murano-glass-bird', leftPct: 70, topPct: 64 },
      { number: '04', productId: 'ornate-lattice-frame', leftPct: 62, topPct: 28 },
    ],
  },
  {
    id: 'botanical-table',
    chapter: '03',
    title: 'The Botanical Table',
    subtitle:
      'Everlasting hydrangeas, crystal lotus candlelight, and delicate sculptural glass arranged for evening entertaining.',
    photo: STORE_PHOTOS.bouquetVase,
    alt: 'Everlasting floral vase styled with crystal lotus tealight holder and porcelain accents at Sai Mehr',
    lightboxIndex: 4,
    pins: [
      { number: '01', productId: 'hydrangea-bouquet-vase', leftPct: 44, topPct: 28 },
      { number: '02', productId: 'crystal-lotus-holder', leftPct: 31, topPct: 68 },
      { number: '03', productId: 'crystal-swan-figurine', leftPct: 74, topPct: 72 },
      { number: '04', productId: 'porcelain-bird-candle', leftPct: 55, topPct: 58 },
    ],
  },
];

interface MaterialPillar {
  number: string;
  title: string;
  description: string;
  category: Category;
  video?: string;
  poster: string;
  alt: string;
}

const MATERIAL_PILLARS: MaterialPillar[] = [
  {
    number: '01',
    title: 'Lighting & Luminance',
    description:
      'Hand-painted porcelain bases, pleated silk-linen shades, and forged brass sconces selected for warm twilight ambience.',
    category: 'Lamps & Shades',
    video: STORE_VIDEOS.candleLamp,
    poster: STORE_PHOTOS.lamps,
    alt: 'Curated table lamps and brass lighting at Sai Mehr',
  },
  {
    number: '02',
    title: 'Everlasting Botanicals',
    description:
      'Real-touch hydrangeas, garden roses, and hand-crocheted stems styled in stoneware vessels that hold their poise year-round.',
    category: 'Florals',
    video: STORE_VIDEOS.flowers,
    poster: STORE_PHOTOS.flowerShelf,
    alt: 'Everlasting floral arrangements displayed along timber shelving at Sai Mehr',
  },
  {
    number: '03',
    title: 'Textiles & Soft Layers',
    description:
      'Botanical jacquards, embroidered linen cushions, and hand-quilted cotton dohars arranged by seasonal colour story.',
    category: 'Cushions & Quilts',
    poster: STORE_PHOTOS.interiorSheets,
    alt: 'Embroidered cushions and hand-quilted throws inside the Sai Mehr boutique',
  },
];

interface LookbookSectionProps {
  theme: 'day' | 'night';
  onSelectCategoryAndScroll: (category: Category) => void;
  onQuickView: (product: Product) => void;
  onOpenLightbox: (index: number) => void;
}

export function LookbookSection({
  theme,
  onSelectCategoryAndScroll,
  onQuickView,
  onOpenLightbox,
}: LookbookSectionProps) {
  const { addToCart } = useCart();
  const [activeVignetteIndex, setActiveVignetteIndex] = useState(0);
  const [focusedPin, setFocusedPin] = useState<string>('01');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [copiedLook, setCopiedLook] = useState(false);

  const productMap = useMemo(
    () => new Map<string, Product>(PRODUCTS.map((p) => [p.id, p])),
    []
  );

  const vignette = VIGNETTES[activeVignetteIndex];
  const vignetteProducts = vignette.pins
    .map((pin) => {
      const product = productMap.get(pin.productId);
      return product ? { pin, product } : null;
    })
    .filter(
      (entry): entry is { pin: VignettePin; product: Product } => entry !== null
    );

  const lookTotal = vignetteProducts.reduce(
    (sum, item) => sum + item.product.price,
    0
  );

  const lookMessage = buildConsoleLookMessage(
    vignetteProducts.map(({ product }) => ({
      name: product.name,
      price: product.price,
    }))
  );
  const waLookUrl = buildWhatsAppUrl(lookMessage);

  const handleAddSingle = (product: Product) => {
    addToCart(product, 1);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1200);
  };

  const handleAddCompleteLook = () => {
    vignetteProducts.forEach(({ product }) => addToCart(product, 1));
    setAddedId('__all__');
    window.setTimeout(() => setAddedId(null), 1400);
  };

  const handleCopyLook = async () => {
    try {
      await navigator.clipboard.writeText(lookMessage);
    } catch {
      // Clipboard fallback
    }
    setCopiedLook(true);
    window.setTimeout(() => setCopiedLook(false), 2000);
  };

  const isNight = theme === 'night';

  return (
    <div
      id="lookbook"
      className={`relative z-10 border-t border-[var(--border-hairline)] transition-colors duration-500 ${
        isNight
          ? 'bg-[#171411] text-[var(--text-primary)]'
          : 'bg-[var(--stone)] text-[var(--text-primary)]'
      }`}
    >
      {/* Part 1: Interactive Shop-the-Room Editorial Vignettes (Real Boutique Photography) */}
      <section
        aria-labelledby="lookbook-heading"
        className="py-20 sm:py-28"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[var(--border-hairline)]">
            <div>
              <p className="text-[11px] tracking-[0.22em] uppercase text-[var(--brass)]">
                Shop the Room · Editorial Lookbook
              </p>
              <h2
                id="lookbook-heading"
                className="mt-3 font-display font-light tracking-[-0.015em] leading-[1.02]"
                style={{
                  fontSize: 'clamp(36px, 4.8vw, 62px)',
                  textWrap: 'balance',
                }}
              >
                Styled Inside the Atelier
              </h2>
            </div>

            {/* Chapter Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Room vignette chapters"
              className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar"
            >
              {VIGNETTES.map((item, idx) => {
                const active = idx === activeVignetteIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveVignetteIndex(idx);
                      setFocusedPin('01');
                    }}
                    className={`relative py-1.5 text-[12px] tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--text-primary)] font-medium after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[var(--brass)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.chapter}. {item.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 12-Column Editorial Spread */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left 7 cols: Real Architectural Boutique Photograph with Numbered Pins */}
            <div className="lg:col-span-7 relative overflow-hidden bg-[#161310] min-h-[420px] sm:min-h-[560px]">
              <SafePhoto
                src={vignette.photo}
                alt={vignette.alt}
                eager
                className="w-full h-full object-cover min-h-[420px] sm:min-h-[560px]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none"
              />

              {/* Numbered Editorial Markers */}
              {vignetteProducts.map(({ pin, product }) => {
                const isSelected = focusedPin === pin.number;
                return (
                  <button
                    key={pin.number}
                    type="button"
                    onClick={() => setFocusedPin(pin.number)}
                    aria-label={`Highlight ${pin.number}: ${product.name}`}
                    aria-pressed={isSelected}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[11px] font-medium tracking-wider tabular-nums transition-all duration-300 cursor-pointer border ${
                      isSelected
                        ? 'bg-[#f8f5ef] text-[#171412] border-[#f8f5ef] scale-110 shadow-xl'
                        : 'bg-[#12100e]/75 text-[#f8f5ef] border-[#c8a96b]/70 hover:bg-[#c8a96b] hover:text-[#12100e]'
                    }`}
                    style={{ left: `${pin.leftPct}%`, top: `${pin.topPct}%` }}
                  >
                    {pin.number}
                  </button>
                );
              })}

              {/* Quiet bottom caption & lightbox enlarge trigger */}
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between gap-4">
                <p className="text-[12px] tracking-[0.12em] uppercase text-white/85">
                  Vignette {vignette.chapter} — {vignette.title}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenLightbox(vignette.lightboxIndex)}
                  className="text-[11px] tracking-[0.16em] uppercase text-white/85 hover:text-white border-b border-white/40 pb-0.5 cursor-pointer whitespace-nowrap"
                >
                  Inspect Full View ↗
                </button>
              </div>
            </div>

            {/* Right 5 cols: Architectural Room Specification Sheet */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)]">
                  Vignette {vignette.chapter} Notes
                </p>
                <h3 className="mt-2 font-display text-[32px] sm:text-[38px] font-light leading-[1.1]">
                  {vignette.title}
                </h3>
                <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {vignette.subtitle}
                </p>

                {/* Piece List */}
                <ul className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  {vignetteProducts.map(({ pin, product }) => {
                    const isFocused = focusedPin === pin.number;
                    return (
                      <li
                        key={product.id}
                        onMouseEnter={() => setFocusedPin(pin.number)}
                        className={`py-4 flex items-center gap-4 transition-colors duration-200 ${
                          isFocused
                            ? isNight
                              ? 'bg-white/[0.04] -mx-3 px-3'
                              : 'bg-white/70 -mx-3 px-3'
                            : ''
                        }`}
                      >
                        <span className="text-[11px] tracking-[0.16em] text-[var(--brass)] tabular-nums w-6 shrink-0">
                          {pin.number}
                        </span>

                        <button
                          type="button"
                          onClick={() => onQuickView(product)}
                          className={`w-14 h-16 shrink-0 overflow-hidden flex items-center justify-center cursor-pointer ${
                            isNight ? 'bg-[#221e1a]' : 'bg-[#e7e2d8]'
                          }`}
                          aria-label={`Quick view ${product.name}`}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="eager"
                            className={
                              product.isPng
                                ? 'max-w-[82%] max-h-[82%] object-contain'
                                : 'w-full h-full object-cover'
                            }
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onQuickView(product)}
                            className="text-left font-display text-[19px] leading-snug text-[var(--text-primary)] hover:text-[var(--brass)] transition-colors cursor-pointer line-clamp-1"
                          >
                            {product.name}
                          </button>
                          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)] tabular-nums">
                            {formatInr(product.price)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddSingle(product)}
                          aria-label={`Add ${product.name} to bag`}
                          className="text-[11px] tracking-[0.16em] uppercase px-3 py-1.5 border border-[var(--border-strong)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {addedId === product.id ? 'Added' : 'Add'}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Combined Look Footer */}
              <div className="mt-8 pt-6 flex flex-col gap-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                    Complete Vignette ({vignetteProducts.length} Pieces)
                  </span>
                  <span className="font-display text-[28px] font-light tabular-nums">
                    {formatInr(lookTotal)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleAddCompleteLook}
                    className="flex-1 bg-[var(--text-primary)] text-[var(--bg-page)] px-6 py-3.5 text-[11px] tracking-[0.18em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {addedId === '__all__'
                      ? 'Complete Look Added'
                      : 'Add Complete Look'}
                  </button>

                  {waLookUrl ? (
                    <a
                      href={waLookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center border border-[var(--border-strong)] px-5 py-3.5 text-[11px] tracking-[0.18em] uppercase hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors whitespace-nowrap"
                    >
                      Inquire
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCopyLook}
                      className="inline-flex items-center justify-center border border-[var(--border-strong)] px-5 py-3.5 text-[11px] tracking-[0.18em] uppercase hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedLook ? 'List Copied' : 'Copy List'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 2: Material Pillars — The Atelier in Motion (Real Video & Photography Triptych) */}
      <section
        aria-label="Material collections"
        className="py-20 sm:py-24 border-t border-[var(--border-hairline)] bg-[var(--bg-page)]"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {MATERIAL_PILLARS.map((pillar) => (
              <article key={pillar.number} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectCategoryAndScroll(pillar.category)}
                  aria-label={`Explore ${pillar.title}`}
                  className="relative aspect-[4/5] w-full overflow-hidden bg-[#181411] text-left cursor-pointer"
                >
                  {pillar.video ? (
                    <video
                      src={pillar.video}
                      poster={pillar.poster}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <SafePhoto
                      src={pillar.poster}
                      alt={pillar.alt}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none"
                  />
                </button>

                <div className="pt-5 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)] tabular-nums">
                      {pillar.number} · {pillar.category}
                    </p>
                    <h3 className="mt-2 font-display text-[28px] font-light leading-tight text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => onSelectCategoryAndScroll(pillar.category)}
                      className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[var(--text-primary)] pb-1 border-b border-[var(--border-strong)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors cursor-pointer"
                    >
                      <span>Explore {pillar.category}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
