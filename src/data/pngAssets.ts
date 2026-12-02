export interface PngAssetMeta {
  src: string;
  width: number;
  height: number;
}

export const PNG_ASSETS = {
  'lamp-blue-on': {
    src: '/assets/aistudio/lamp-blue-on_4d78832c.png',
    width: 776,
    height: 1312,
  },
  'lamp-brass': {
    src: '/assets/aistudio/lamp-brass_c4503cb1.png',
    width: 356,
    height: 659,
  },
  'ginger-jar': {
    src: '/assets/aistudio/ginger-jar_d1fb5e97.png',
    width: 355,
    height: 613,
  },
  diya: {
    src: '/assets/aistudio/diya_077b4f76.png',
    width: 580,
    height: 438,
  },
  'pull-chain': {
    src: '/assets/aistudio/pull-chain_acb2cc08.png',
    width: 233,
    height: 494,
  },
  'marigold-garland': {
    src: '/assets/aistudio/marigold-garland_6e3bfa33.png',
    width: 218,
    height: 739,
  },
  lantern: {
    src: '/assets/aistudio/lantern_53e9635c.png',
    width: 248,
    height: 623,
  },
  candles: {
    src: '/assets/aistudio/candles_ca5059e2.png',
    width: 723,
    height: 435,
  },
  rangoli: {
    src: '/assets/aistudio/rangoli_2688508f.png',
    width: 990,
    height: 667,
  },
  'crystal-swan': {
    src: '/assets/aistudio/crystal-swan_513bdfd1.png',
    width: 405,
    height: 406,
  },
  'crystal-lotus': {
    src: '/assets/aistudio/crystal-lotus_4261bbb0.png',
    width: 557,
    height: 294,
  },
  'crochet-flowers': {
    src: '/assets/aistudio/crochet-flowers_6886d194.png',
    width: 727,
    height: 714,
  },
  'brass-box': {
    src: '/assets/aistudio/brass-box_27976dac.png',
    width: 563,
    height: 400,
  },
  'felt-elephant': {
    src: '/assets/aistudio/felt-elephant_08e2c95c.png',
    width: 757,
    height: 643,
  },
  'frame-gold': {
    src: '/assets/aistudio/frame-gold_8e3ac983.png',
    width: 444,
    height: 593,
  },
  divider: {
    src: '/assets/aistudio/divider_1fa1d4c7.png',
    width: 1238,
    height: 201,
  },
  mascot: {
    src: '/assets/aistudio/MASCOT_1e8b8069.png',
    width: 1376,
    height: 768,
  },
  'cut-festive': {
    src: '/assets/aistudio/cut-festive_713c3059.png',
    width: 1376,
    height: 768,
  },
  'cut-shelf': {
    src: '/assets/aistudio/cut-shelf_7aa384f7.png',
    width: 766,
    height: 1020,
  },
  'petal-1': {
    src: '/assets/aistudio/petal-1_6416bb4f.png',
    width: 143,
    height: 138,
  },
  'petal-2': {
    src: '/assets/aistudio/petal-2_ef4745ec.png',
    width: 136,
    height: 124,
  },
  'petal-3': {
    src: '/assets/aistudio/petal-3_63536a95.png',
    width: 144,
    height: 138,
  },
  // Olive leaves — reserved for the Florals section
  'petal-4': {
    src: '/assets/aistudio/petal-4_d1188087.png',
    width: 128,
    height: 122,
  },
  'petal-5': {
    src: '/assets/aistudio/petal-5_746b298e.png',
    width: 139,
    height: 105,
  },
  'petal-6': {
    src: '/assets/aistudio/petal-6_1435c04d.png',
    width: 137,
    height: 116,
  },
  // Orange marigold-toned petals
  'petal-7': {
    src: '/assets/aistudio/petal-7_2cdc6e69.png',
    width: 123,
    height: 110,
  },
  'petal-8': {
    src: '/assets/aistudio/petal-8_58e52b2a.png',
    width: 137,
    height: 129,
  },
  'petal-9': {
    src: '/assets/aistudio/petal-9_59e9aefd.png',
    width: 132,
    height: 118,
  },
  'petal-10': {
    src: '/assets/aistudio/petal-10_0c11d771.png',
    width: 114,
    height: 125,
  },
  'petal-11': {
    src: '/assets/aistudio/petal-11_0a7c186a.png',
    width: 102,
    height: 137,
  },
  'petal-12': {
    src: '/assets/aistudio/petal-12_27425ce1.png',
    width: 147,
    height: 137,
  },
} as const satisfies Record<string, PngAssetMeta>;

export type PngAssetKey = keyof typeof PNG_ASSETS;

export const STORE_PHOTOS = {
  lamps: '/assets/aistudio/store-lamps_9a79cf36.webp',
  lampsGoldWall: '/assets/aistudio/store-lamps_d92ef891.jpg',
  yellowLamp: '/assets/aistudio/store-lamps2_767b15ae.webp',
  lampsMirrorRoom: '/assets/aistudio/store-lamps3_e802aae6.jpg',
  plates: '/assets/aistudio/store-plates_4d88ed01.webp',
  decor: '/assets/aistudio/store-decor_472aa58f.webp',
  desk: '/assets/aistudio/store-decore_1e8fdbaa.webp',
  framesAndLamps: '/assets/aistudio/store-frames-and-lamps_3678c51a.webp',
  glassBirdsShelf: '/assets/aistudio/store-home-decore_252789a9.jpg',
  pillows: '/assets/aistudio/store-pillows_2f3f9382.webp',
  pillowsShelf: '/assets/aistudio/store-pillows_88e69d6b.png',
  shelfWide: '/assets/aistudio/store-shelf-wide_9983e6fe.webp',
  interiorSheets: '/assets/aistudio/store_sheets_b58aaa42.webp',
  interiorBedsheets: '/assets/aistudio/store-bedsheets_66834454.webp',
  flowerShelf: '/assets/aistudio/store_flower_15fa7046.jpg',
  bouquetVase: '/assets/aistudio/store-decore-vase_e62a82fe.jpg',
  candleSconce: '/assets/aistudio/store-candle-lamp_1f1774dc.jpg',
  festiveLarge: '/assets/aistudio/ut-festive-large_32d546d5.png',
} as const;

export const STORE_VIDEOS = {
  interior: '/assets/aistudio/interior-video_db684f15.mp4',
  candleLamp: '/assets/aistudio/store-candle-lamp_a5e8e051.mp4',
  flowers: '/assets/aistudio/store-flowers_f07e6ded.mp4',
  items: '/assets/aistudio/store-items_7bd3f04a.mp4',
  vases: '/assets/aistudio/vases_82935f33.mp4',
  wallHangings: '/assets/aistudio/wall-hangings_ba83c883.mp4',
} as const;

export const GALLERY_PHOTOS = [
  {
    src: STORE_PHOTOS.shelfWide,
    caption: 'The Sai Mehr boutique interior — curated lighting, florals and textiles',
  },
  {
    src: STORE_PHOTOS.lampsMirrorRoom,
    caption: 'Blue porcelain table lamps beside the carved baroque gold mirror',
  },
  {
    src: STORE_PHOTOS.lampsGoldWall,
    caption: 'Gold metal wall blossoms framed by hand-painted ginger jars',
  },
  {
    src: STORE_PHOTOS.glassBirdsShelf,
    caption: 'Murano-style glass birds, brass frames and sculpted candleholders',
  },
  {
    src: STORE_PHOTOS.bouquetVase,
    caption: 'Everlasting hydrangea bouquet with crystal lotus and swan accents',
  },
  {
    src: STORE_PHOTOS.interiorSheets,
    caption: 'Hand-embroidered cushions and quilted throws arranged by tone',
  },
] as const;
