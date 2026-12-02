import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_PLAYLIST,
  getNextShotIndex,
  shouldLoopClip,
} from './heroReel';

test('getNextShotIndex wraps cleanly across all full-screen hero shots', () => {
  assert.equal(getNextShotIndex(0, 6), 1);
  assert.equal(getNextShotIndex(5, 6), 0);
  assert.equal(getNextShotIndex(2, 3), 0);
  assert.equal(getNextShotIndex(0, 0), 0);
});

test('shouldLoopClip triggers only after curated clip duration elapses', () => {
  assert.equal(shouldLoopClip(2.0, 0.6, 6.0), false);
  assert.equal(shouldLoopClip(6.59, 0.6, 6.0), false);
  assert.equal(shouldLoopClip(6.6, 0.6, 6.0), true);
  assert.equal(shouldLoopClip(8.0, 0.6, 6.0), true);
  assert.equal(shouldLoopClip(Number.NaN, 0.4, 5.5), false);
});

test('HERO_PLAYLIST includes Deepika Oberai walkthrough clip first and bounds every clip duration', () => {
  assert.equal(HERO_PLAYLIST.length, 6);
  assert.ok(HERO_PLAYLIST[0].videoSrc.includes('interior-video'));

  for (const shot of HERO_PLAYLIST) {
    assert.ok(shot.maxDurationSeconds <= 6.5);
    assert.ok(shot.startAtSeconds >= 0);
  }

  const vasesShot = HERO_PLAYLIST.find((s) => s.videoSrc.includes('vases_'));
  assert.ok(vasesShot);
  assert.ok(vasesShot.startAtSeconds >= 3.0);
});
