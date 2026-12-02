import { STORE_PHOTOS, STORE_VIDEOS } from '../data/pngAssets';

export interface HeroShot {
  id: string;
  chapter: string;
  label: string;
  subtitle: string;
  videoSrc: string;
  posterSrc: string;
  startAtSeconds: number;
  maxDurationSeconds: number;
  objectPosition?: string;
}

/**
 * Single full-screen sequential hero film playlist.
 * One shot plays full-bleed across the entire viewport at a time,
 * smoothly crossfading to the next curated boutique clip after ~6 seconds.
 * Starts with Deepika Oberai Sehgal's boutique walkthrough film excerpt.
 */
export const HERO_PLAYLIST: readonly HeroShot[] = [
  {
    id: 'boutique-walkthrough',
    chapter: '01',
    label: 'The Atelier Walkthrough',
    subtitle: 'Inside Sai Mehr with Deepika Oberai Sehgal',
    videoSrc: STORE_VIDEOS.interior,
    posterSrc: STORE_PHOTOS.shelfWide,
    startAtSeconds: 0.6,
    maxDurationSeconds: 6.0,
    objectPosition: '62% center',
  },
  {
    id: 'candle-sconce',
    chapter: '02',
    label: 'Evening Candlelight',
    subtitle: 'Hand-forged brass sconces & warm amber glow',
    videoSrc: STORE_VIDEOS.candleLamp,
    posterSrc: STORE_PHOTOS.candleSconce,
    startAtSeconds: 0.4,
    maxDurationSeconds: 5.8,
    objectPosition: 'center center',
  },
  {
    id: 'everlasting-botanicals',
    chapter: '03',
    label: 'Everlasting Botanicals',
    subtitle: 'Sculptural hydrangeas & silk floral stems',
    videoSrc: STORE_VIDEOS.flowers,
    posterSrc: STORE_PHOTOS.flowerShelf,
    startAtSeconds: 0.3,
    maxDurationSeconds: 5.8,
    objectPosition: 'center center',
  },
  {
    id: 'porcelain-vessels',
    chapter: '04',
    label: 'Porcelain & Vessels',
    subtitle: 'Hand-painted ginger jars & table lamps',
    videoSrc: STORE_VIDEOS.vases,
    posterSrc: STORE_PHOTOS.lampsMirrorRoom,
    startAtSeconds: 3.0,
    maxDurationSeconds: 5.5,
    objectPosition: 'center center',
  },
  {
    id: 'gilded-walls',
    chapter: '05',
    label: 'Gilded Wall Art',
    subtitle: 'Hammered brass florals & sculptural relief',
    videoSrc: STORE_VIDEOS.wallHangings,
    posterSrc: STORE_PHOTOS.lampsGoldWall,
    startAtSeconds: 0.3,
    maxDurationSeconds: 5.8,
    objectPosition: 'center center',
  },
  {
    id: 'curated-tablescapes',
    chapter: '06',
    label: 'Curated Objects',
    subtitle: 'Crystal accents, trays & heirloom tableware',
    videoSrc: STORE_VIDEOS.items,
    posterSrc: STORE_PHOTOS.glassBirdsShelf,
    startAtSeconds: 0.5,
    maxDurationSeconds: 5.8,
    objectPosition: 'center center',
  },
] as const;

/**
 * Advances to the next full-screen hero clip cleanly with wrap-around.
 */
export function getNextShotIndex(currentIndex: number, totalShots: number): number {
  if (!Number.isFinite(totalShots) || totalShots <= 0) return 0;
  const safeCurrent = Number.isFinite(currentIndex) ? Math.floor(currentIndex) : 0;
  return ((safeCurrent % totalShots) + totalShots + 1) % totalShots;
}

/**
 * Returns true when a playing hero shot has reached the end of its curated excerpt
 * so it never drags through a raw full-length video.
 */
export function shouldLoopClip(
  currentTime: number,
  startAtSeconds: number,
  maxDurationSeconds: number
): boolean {
  if (
    !Number.isFinite(currentTime) ||
    !Number.isFinite(startAtSeconds) ||
    !Number.isFinite(maxDurationSeconds) ||
    maxDurationSeconds <= 0
  ) {
    return false;
  }
  return currentTime >= startAtSeconds + maxDurationSeconds;
}
