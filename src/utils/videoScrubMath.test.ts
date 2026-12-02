import test from 'node:test';
import assert from 'node:assert/strict';
import { computeNextScrubTime } from './videoScrubMath';

test('computeNextScrubTime advances proportionally and clamps to [0, duration]', () => {
  // deltaX = 500 on 1000px viewport, sensitivity 0.8, duration 10s => +4s
  assert.equal(computeNextScrubTime(2, 500, 1000, 10, 0.8), 6);
  // Clamps to duration
  assert.equal(computeNextScrubTime(8, 500, 1000, 10, 0.8), 10);
  // Clamps to 0
  assert.equal(computeNextScrubTime(1, -500, 1000, 10, 0.8), 0);
});

test('computeNextScrubTime handles invalid duration or viewport safely', () => {
  assert.equal(computeNextScrubTime(2, 100, 1000, 0), 0);
  assert.equal(computeNextScrubTime(2, 100, 1000, Number.NaN), 0);
  assert.equal(computeNextScrubTime(2, 100, 0, 10), 2);
});
