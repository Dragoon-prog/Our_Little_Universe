import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultProgress,
  getVisitedCount,
  isAllWorldsVisited,
  loadProgress,
  markEnvelopeOpened,
  markSmiskiDiscovered,
  markWorldVisited,
  resetProgress,
  sanitizeProgress,
  setFlowerState,
  shouldResetOnHomeLoad,
  STORAGE_KEY,
  type StorageLike,
} from './progression';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('default progress starts unvisited and locked', () => {
  const p = createDefaultProgress();
  assert.equal(p.oceanVisited, false);
  assert.equal(p.sunflowerVisited, false);
  assert.equal(p.smiskiVisited, false);
  assert.equal(p.finalSurpriseUnlocked, false);
  assert.equal(getVisitedCount(p), 0);
  assert.equal(isAllWorldsVisited(p), false);
});

test('final surprise unlocks only after all three worlds are visited', () => {
  const store = createMemoryStorage();
  let p = markWorldVisited('ocean', store);
  assert.equal(p.oceanVisited, true);
  assert.equal(p.finalSurpriseUnlocked, false);
  assert.equal(getVisitedCount(p), 1);

  p = markWorldVisited('sunflower', store);
  assert.equal(p.sunflowerVisited, true);
  assert.equal(p.finalSurpriseUnlocked, false);
  assert.equal(getVisitedCount(p), 2);

  p = markWorldVisited('smiski', store);
  assert.equal(p.smiskiVisited, true);
  assert.equal(p.finalSurpriseUnlocked, true);
  assert.equal(getVisitedCount(p), 3);

  const reloaded = loadProgress(store);
  assert.equal(reloaded.finalSurpriseUnlocked, true);
  assert.equal(isAllWorldsVisited(reloaded), true);
});

test('flower states and smiski discoveries persist cleanly across loads', () => {
  const store = createMemoryStorage();
  setFlowerState('sunflower-main', 'bloomed', store);
  setFlowerState('peony-1', 'blooming', store);
  markSmiskiDiscovered('shelf-peeker', store);
  markSmiskiDiscovered('shelf-peeker', store); // duplicate ignored
  markSmiskiDiscovered('hidden-drawer', store);
  markEnvelopeOpened(store);

  const p = loadProgress(store);
  assert.equal(p.flowerStates['sunflower-main'], 'bloomed');
  assert.equal(p.flowerStates['peony-1'], 'bloomed'); // sanitized mid-bloom to bloomed
  assert.deepEqual(p.discoveredSmiskis, ['shelf-peeker', 'hidden-drawer']);
  assert.equal(p.envelopeOpened, true);
});

test('sanitizeProgress rejects spoofed finalSurpriseUnlocked flag without all visits', () => {
  const p = sanitizeProgress({
    oceanVisited: true,
    sunflowerVisited: false,
    smiskiVisited: true,
    finalSurpriseUnlocked: true,
  });
  assert.equal(p.finalSurpriseUnlocked, false);
});

test('corrupted storage JSON falls back safely and reset clears state', () => {
  const store = createMemoryStorage();
  store.setItem(STORAGE_KEY, '{not valid json');
  const fallback = loadProgress(store);
  assert.equal(fallback.oceanVisited, false);

  markWorldVisited('ocean', store);
  const reset = resetProgress(store);
  assert.equal(reset.oceanVisited, false);
  assert.equal(getVisitedCount(reset), 0);
});

test('shouldResetOnHomeLoad resets fresh opens and refreshes but keeps internal world navigation', () => {
  const origin = 'https://dragoon-prog.github.io';
  assert.equal(shouldResetOnHomeLoad('', '', origin), true);
  assert.equal(shouldResetOnHomeLoad('', 'https://www.instagram.com/', origin), true);
  assert.equal(shouldResetOnHomeLoad('', `${origin}/`, origin), true);
  assert.equal(shouldResetOnHomeLoad('?from=world', '', origin), false);
  assert.equal(shouldResetOnHomeLoad('?surprise=1', '', origin), false);
  assert.equal(shouldResetOnHomeLoad('', `${origin}/our-little-universe/worlds/smiski/`, origin), false);
});

