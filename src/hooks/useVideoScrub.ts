import { useEffect, useRef, type RefObject } from 'react';
import {
  computeNextScrubTime,
  VIDEO_SCRUB_SENSITIVITY,
} from '../utils/videoScrubMath';

export function useVideoScrub(
  videoRef: RefObject<HTMLVideoElement | null>,
  enabled: boolean
): void {
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !enabled) {
      video.pause();
      return;
    }

    video.pause();

    const triggerSeek = () => {
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }
      if (isSeekingRef.current) return;
      const target = targetTimeRef.current;
      if (Math.abs(video.currentTime - target) < 0.015) return;
      isSeekingRef.current = true;
      try {
        video.currentTime = target;
      } catch {
        isSeekingRef.current = false;
      }
    };

    const handleSeeked = () => {
      isSeekingRef.current = false;
      if (
        video &&
        Number.isFinite(video.duration) &&
        Math.abs(video.currentTime - targetTimeRef.current) > 0.025
      ) {
        triggerSeek();
      }
    };

    const handleDeltaX = (clientX: number) => {
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }
      if (prevXRef.current === null) {
        prevXRef.current = clientX;
        targetTimeRef.current = video.currentTime || 0;
        return;
      }
      const delta = clientX - prevXRef.current;
      prevXRef.current = clientX;

      targetTimeRef.current = computeNextScrubTime(
        targetTimeRef.current,
        delta,
        window.innerWidth,
        video.duration,
        VIDEO_SCRUB_SENSITIVITY
      );
      triggerSeek();
    };

    const onMouseMove = (e: MouseEvent) => {
      handleDeltaX(e.clientX);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        prevXRef.current = e.touches[0].clientX;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleDeltaX(e.touches[0].clientX);
      }
    };

    const onTouchEnd = () => {
      prevXRef.current = null;
    };

    video.addEventListener('seeked', handleSeeked);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      video.removeEventListener('seeked', handleSeeked);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [videoRef, enabled]);
}
