// PLACEHOLDER PRICES: replace with real Sai Mehr prices.

import { PNG_ASSETS, PngAssetKey, STORE_PHOTOS } from './pngAssets';

export const CATEGORIES = [
  'Lamps & Shades',
  'Porcelain & Jars',
  'Florals',
  'Candles & Lanterns',
  'Brass & Gold',
  'Cushions & Quilts',
  'Frames & Mirrors',
  'Festive',
  'Gifts',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number; // INR (PLACEHOLDER)
  blurb: string;
  image: string;
  isPng?: boolean;
  pngKey?: PngAssetKey;
  tag?: 'New' | 'Festive' | 'Bestseller';
}

export const CATEGORY_ICONS: Record<Category, PngAssetKey> = {
  'Lamps & Shades': 'lamp-blue-on',
  'Porcelain & Jars': 'ginger-jar',
  Florals: 'crochet-flowers',
  'Candles & Lanterns': 'candles',
  'Brass & Gold': 'brass-box',
  'Cushions & Quilts': 'felt-elephant',
  'Frames & Mirrors': 'frame-gold',
  Festive: 'rangoli',
  Gifts: 'crystal-lotus',
};

export const PRODUCTS: Product[] = [
  // First 13 transparent PNG cut-out products
  {
    id: 'lamp-blue-porcelain',
    name: 'Blue & White Porcelain Table Lamp',
    category: 'Lamps & Shades',
    price: 6850, // PLACEHOLDER
    blurb: 'Hand-painted landscape porcelain base with solid brass collar and pleated warm linen shade.',
    image: PNG_ASSETS['lamp-blue-on'].src,
    isPng: true,
    pngKey: 'lamp-blue-on',
    tag: 'Bestseller',
  },
  {
    id: 'lamp-brass-enamel',
    name: 'Brass Enamel Table Lamp',
    category: 'Lamps & Shades',
    price: 5900, // PLACEHOLDER
    blurb: 'Antique-finish brass base inlaid with olive, burgundy and cobalt enamel work under an ivory drum shade.',
    image: PNG_ASSETS['lamp-brass'].src,
    isPng: true,
    pngKey: 'lamp-brass',
    tag: 'New',
  },
  {
    id: 'peony-ginger-jar',
    name: 'Peony Porcelain Ginger Jar',
    category: 'Porcelain & Jars',
    price: 3450, // PLACEHOLDER
    blurb: 'Classic cobalt-on-cream lidded porcelain temple jar painted with blooming peonies for consoles and shelves.',
    image: PNG_ASSETS['ginger-jar'].src,
    isPng: true,
    pngKey: 'ginger-jar',
    tag: 'Bestseller',
  },
  {
    id: 'brass-jali-lantern',
    name: 'Brass Jali Lantern',
    category: 'Candles & Lanterns',
    price: 2990, // PLACEHOLDER
    blurb: 'Pierced Moroccan-inspired brass filigree lantern that casts warm lattice shadows across evening rooms.',
    image: PNG_ASSETS.lantern.src,
    isPng: true,
    pngKey: 'lantern',
    tag: 'Festive',
  },
  {
    id: 'pillar-candle-trio',
    name: 'Pillar Candle Trio with Brass Trays',
    category: 'Candles & Lanterns',
    price: 1890, // PLACEHOLDER
    blurb: 'Three unscented burgundy, ivory and olive wax pillars resting on finely etched vintage brass coasters.',
    image: PNG_ASSETS.candles.src,
    isPng: true,
    pngKey: 'candles',
  },
  {
    id: 'enamelled-brass-diya',
    name: 'Enamelled Brass Diya',
    category: 'Festive',
    price: 1290, // PLACEHOLDER
    blurb: 'Heavy cast-brass oil lamp detailed with lotus petals in mustard, ivory and turquoise enamel.',
    image: PNG_ASSETS.diya.src,
    isPng: true,
    pngKey: 'diya',
    tag: 'Festive',
  },
  {
    id: 'marigold-garland-set',
    name: 'Marigold Garland',
    category: 'Festive',
    price: 950, // PLACEHOLDER
    blurb: 'Full, festive-grade reusable saffron marigold toran strings for doorways, balconies and pooja corners.',
    image: PNG_ASSETS['marigold-garland'].src,
    isPng: true,
    pngKey: 'marigold-garland',
    tag: 'Festive',
  },
  {
    id: 'lotus-rangoli-mat',
    name: 'Lotus Rangoli Mat',
    category: 'Festive',
    price: 2490, // PLACEHOLDER
    blurb: 'Hand-embroidered textile lotus floor medallion trimmed in antique gold braid for effortless festive welcomes.',
    image: PNG_ASSETS.rangoli.src,
    isPng: true,
    pngKey: 'rangoli',
    tag: 'Festive',
  },
  {
    id: 'crystal-swan-figurine',
    name: 'Crystal Swan',
    category: 'Frames & Mirrors',
    price: 2790, // PLACEHOLDER
    blurb: 'Faceted warm-champagne lead crystal swan accent that catches ambient candlelight on dressing tables.',
    image: PNG_ASSETS['crystal-swan'].src,
    isPng: true,
    pngKey: 'crystal-swan',
    tag: 'New',
  },
  {
    id: 'crystal-lotus-holder',
    name: 'Crystal Lotus Tealight Holder',
    category: 'Gifts',
    price: 1490, // PLACEHOLDER
    blurb: 'Multi-layered golden-tinted crystal lotus blossom designed to refract tealight glow in every direction.',
    image: PNG_ASSETS['crystal-lotus'].src,
    isPng: true,
    pngKey: 'crystal-lotus',
    tag: 'Bestseller',
  },
  {
    id: 'crochet-flower-bouquet',
    name: 'Crochet Flower Bouquet in Brass Jug',
    category: 'Florals',
    price: 2890, // PLACEHOLDER
    blurb: 'Hand-crocheted sunflower, dahlia, daffodils and tiny bee arranged permanently in a brushed brass pitcher.',
    image: PNG_ASSETS['crochet-flowers'].src,
    isPng: true,
    pngKey: 'crochet-flowers',
    tag: 'New',
  },
  {
    id: 'enamel-keepsake-box',
    name: 'Enamel Keepsake Box',
    category: 'Brass & Gold',
    price: 2190, // PLACEHOLDER
    blurb: 'Hinged solid brass trinket casket inlaid with cobalt floral enamel and tiny gilded star details.',
    image: PNG_ASSETS['brass-box'].src,
    isPng: true,
    pngKey: 'brass-box',
    tag: 'Bestseller',
  },
  {
    id: 'felted-elephant-ornament',
    name: 'Needle-Felted Floral Elephant',
    category: 'Gifts',
    price: 1650, // PLACEHOLDER
    blurb: 'Artisan wool-felted keepsake elephant embroidered with marigold, cornflower and burgundy blossoms.',
    image: PNG_ASSETS['felt-elephant'].src,
    isPng: true,
    pngKey: 'felt-elephant',
    tag: 'New',
  },

  // Curated Batch 2 & Store Collection items (with real Sai Mehr photography & cut-outs)
  {
    id: 'ornate-lattice-frame',
    name: 'Ornate Lattice Photo Frame',
    category: 'Frames & Mirrors',
    price: 2290, // PLACEHOLDER
    blurb: 'Openwork baroque antique-gold tabletop frame with delicate scrollwork and botanical insert.',
    image: PNG_ASSETS['frame-gold'].src,
    isPng: true,
    pngKey: 'frame-gold',
    tag: 'Bestseller',
  },
  {
    id: 'festive-lantern-ensemble',
    name: 'Porcelain Lotus & Lantern Festive Ensemble',
    category: 'Festive',
    price: 4950, // PLACEHOLDER
    blurb: 'Complete festive centrepiece combining twin pierced brass lanterns, tapered pillars, marigold rings and rangoli coasters.',
    image: PNG_ASSETS['cut-festive'].src,
    isPng: true,
    pngKey: 'cut-festive',
    tag: 'Festive',
  },
  {
    id: 'stacked-floral-cushions',
    name: 'Stacked Floral & Embroidered Cushion Set',
    category: 'Cushions & Quilts',
    price: 3250, // PLACEHOLDER
    blurb: 'Set of three coordinated botanical jacquard and hand-embroidered cushions edged with contrast piping.',
    image: STORE_PHOTOS.pillows,
    tag: 'Bestseller',
  },
  {
    id: 'baroque-oval-mirror',
    name: 'Baroque Oval Wall Mirror',
    category: 'Frames & Mirrors',
    price: 7490, // PLACEHOLDER
    blurb: 'Sculpted acanthus-leaf gilded oval wall mirror that opens up foyers and console walls with warm reflection.',
    image: STORE_PHOTOS.lampsMirrorRoom,
    tag: 'New',
  },
  {
    id: 'murano-glass-bird',
    name: 'Murano-Style Glass Bird',
    category: 'Brass & Gold',
    price: 4200, // PLACEHOLDER
    blurb: 'Hand-blown amber and cobalt winged glass bird sculpture on a clear pedestal, luminous near window light.',
    image: STORE_PHOTOS.glassBirdsShelf,
    tag: 'New',
  },
  {
    id: 'hydrangea-glazed-bouquet',
    name: 'Hydrangea & Daisy Bouquet in Glazed Vase',
    category: 'Florals',
    price: 4650, // PLACEHOLDER
    blurb: 'Lush everlasting arrangement of snow-white hydrangeas, powder-blue daisies and eucalyptus in a warm taupe stoneware vase.',
    image: STORE_PHOTOS.bouquetVase,
    tag: 'Bestseller',
  },
  {
    id: 'gold-wall-flower-set',
    name: 'Gold Metal Wall Flower Set',
    category: 'Brass & Gold',
    price: 5800, // PLACEHOLDER
    blurb: 'Five-bloom sculptural hammered brass wall installation arranged along a flowing gilded vine.',
    image: STORE_PHOTOS.lampsGoldWall,
    tag: 'Bestseller',
  },

  // Additional curated boutique products across every category (~30 total)
  {
    id: 'marigold-porcelain-lamp',
    name: 'Saffron Floral Porcelain Lamp',
    category: 'Lamps & Shades',
    price: 5490, // PLACEHOLDER
    blurb: 'Ochre-yellow glazed ceramic jar lamp patterned with cream blossoms on a solid brushed brass plinth.',
    image: STORE_PHOTOS.yellowLamp,
    tag: 'New',
  },
  {
    id: 'mercury-glass-table-lamp',
    name: 'Antiqued Mercury Glass Lamp',
    category: 'Lamps & Shades',
    price: 4850, // PLACEHOLDER
    blurb: 'Mottled amber mercury-glass bell shade poised over a slender fluted bronze stem.',
    image: STORE_PHOTOS.decor,
  },
  {
    id: 'ribbed-ceramic-lamp-pair',
    name: 'Gilded Lattice Ceramic Lamp',
    category: 'Lamps & Shades',
    price: 4290, // PLACEHOLDER
    blurb: 'White architectural ceramic base laced with raised gold geometric trim and a crisp pleated empire shade.',
    image: STORE_PHOTOS.framesAndLamps,
  },
  {
    id: 'fluted-ivory-urn-pair',
    name: 'Fluted Ivory & Gold Temple Jars',
    category: 'Porcelain & Jars',
    price: 3890, // PLACEHOLDER
    blurb: 'Tall vertically ribbed matte ivory jars crowned with antique-brass finial lids.',
    image: STORE_PHOTOS.lamps,
  },
  {
    id: 'decorative-ceramic-wall-plates',
    name: 'Heritage Blue & Floral Display Plates',
    category: 'Porcelain & Jars',
    price: 2650, // PLACEHOLDER
    blurb: 'Collectible hand-finished porcelain cabinet plates with stands, ideal for curated shelf layering.',
    image: STORE_PHOTOS.plates,
  },
  {
    id: 'olive-blossom-ceramic-vase',
    name: 'Olive Relief Blossom Ceramic Vase',
    category: 'Porcelain & Jars',
    price: 2150, // PLACEHOLDER
    blurb: 'Glossy olive-green sculptural vessel adorned with three-dimensional white porcelain lilies.',
    image: STORE_PHOTOS.plates,
  },
  {
    id: 'blush-peony-shelf-stems',
    name: 'Blush Garden Rose & Hydrangea Bundle',
    category: 'Florals',
    price: 1950, // PLACEHOLDER
    blurb: 'Real-touch silk roses and French blue hydrangeas curated in boutique colourways for effortless vase styling.',
    image: STORE_PHOTOS.flowerShelf,
  },
  {
    id: 'autumn-maple-urn-arrangement',
    name: 'Autumn Maple & Berry Statement Urn',
    category: 'Florals',
    price: 5200, // PLACEHOLDER
    blurb: 'Full floor-scale botanical arrangement pairing burnt-orange foliage and cream chrysanthemums in an aged stone planter.',
    image: STORE_PHOTOS.shelfWide,
  },
  {
    id: 'scrolled-iron-candle-sconce',
    name: 'Twin Taper Forged Brass Wall Sconce',
    category: 'Candles & Lanterns',
    price: 3690, // PLACEHOLDER
    blurb: 'Heirloom twisted-stem brass wall sconce with acanthus scrollwork for dining rooms and corridors.',
    image: STORE_PHOTOS.candleSconce,
    tag: 'New',
  },
  {
    id: 'amber-hurricane-pillars',
    name: 'Fluted Amber Glass Hurricane Pair',
    category: 'Candles & Lanterns',
    price: 2750, // PLACEHOLDER
    blurb: 'Tall stemmed amber glass candleholders on hammered brass pedestals for dining table warmth.',
    image: STORE_PHOTOS.lamps,
  },
  {
    id: 'gilded-elephant-wall-medallion',
    name: 'Carved Brass Elephant Wall Bust',
    category: 'Brass & Gold',
    price: 6400, // PLACEHOLDER
    blurb: 'Hand-carved antique gold wall sculpture surrounded by botanical ceramic plates in the Sai Mehr studio.',
    image: STORE_PHOTOS.desk,
  },
  {
    id: 'block-print-cotton-quilt',
    name: 'Hand-Quilted Botanical Dohar & Throw',
    category: 'Cushions & Quilts',
    price: 4490, // PLACEHOLDER
    blurb: 'Breathable hand-stitched cotton quilt in muted sage, rose and ivory florals with subtle kantha texture.',
    image: STORE_PHOTOS.interiorSheets,
  },
  {
    id: 'velvet-embroidered-lumbar',
    name: 'Linen & Velvet Embroidered Cushion Pair',
    category: 'Cushions & Quilts',
    price: 1850, // PLACEHOLDER
    blurb: 'Textured neutral linen pillows finished with botanical crewel embroidery for relaxed layering.',
    image: STORE_PHOTOS.interiorBedsheets,
  },
  {
    id: 'vintage-gallery-frame-trio',
    name: 'Antique Brass Gallery Frame Trio',
    category: 'Frames & Mirrors',
    price: 3150, // PLACEHOLDER
    blurb: 'Mismatched heirloom-style oval and rectangular gold tabletop frames for family portraits.',
    image: STORE_PHOTOS.pillowsShelf,
  },
  {
    id: 'ceramic-bird-gift-candle',
    name: 'Porcelain Bird Pedestal Candle Gift',
    category: 'Gifts',
    price: 1450, // PLACEHOLDER
    blurb: 'Hand-painted floral ceramic votive perched on a scalloped pedestal dish, ready to gift.',
    image: STORE_PHOTOS.bouquetVase,
  },
];
