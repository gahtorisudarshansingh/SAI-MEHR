export const VIDEO_SCRUB_SENSITIVITY = 0.8;

/**
 * Pure computation for mouse/touch horizontal video scrub target time.
 * Clamps safely between 0 and duration.
 */
export function computeNextScrubTime(
  currentTarget: number,
  deltaX: number,
  viewportWidth: number,
  duration: number,
  sensitivity: number = VIDEO_SCRUB_SENSITIVITY
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return Math.min(Math.max(currentTarget, 0), duration);
  }
  const offset = (deltaX / viewportWidth) * sensitivity * duration;
  const next = currentTarget + offset;
  if (!Number.isFinite(next)) return 0;
  return Math.min(Math.max(next, 0), duration);
}
