import test from 'node:test';
import assert from 'node:assert/strict';
import { OCEAN_SPECIES } from './oceanSpecies';
import { FLOWER_MESSAGES } from './messages';
import { GERBERA_COLOR_ORDER, GERBERA_PLACEMENTS } from './flowers';
import { FINAL_LETTER } from './letter';
import { SMISKI_CHARACTERS } from './smiskis';

test('Ocean World contains all 8 requested whales and 7 requested sharks', () => {
  const whales = OCEAN_SPECIES.filter((s) => s.category === 'whale').map((s) => s.commonName);
  const sharks = OCEAN_SPECIES.filter((s) => s.category === 'shark').map((s) => s.commonName);

  for (const name of [
    'Blue Whale',
    'Humpback Whale',
    'Sperm Whale',
    'Orca',
    'Beluga Whale',
    'Narwhal',
    'Fin Whale',
    'Minke Whale',
  ]) {
    assert.ok(whales.includes(name), `Missing whale: ${name}`);
  }

  for (const name of [
    'Great White Shark',
    'Whale Shark',
    'Hammerhead Shark',
    'Tiger Shark',
    'Bull Shark',
    'Mako Shark',
    'Basking Shark',
  ]) {
    assert.ok(sharks.includes(name), `Missing shark: ${name}`);
  }
});

test('Sunflower Garden has 1 sunflower and 4 peonies with unique messages', () => {
  assert.equal(FLOWER_MESSAGES.length, 5);
  assert.equal(FLOWER_MESSAGES.filter((f) => f.species === 'sunflower').length, 1);
  assert.equal(FLOWER_MESSAGES.filter((f) => f.species === 'peony').length, 4);
  const ids = new Set(FLOWER_MESSAGES.map((f) => f.id));
  assert.equal(ids.size, 5);
});

test('Gerbera bouquet uses all 6 requested colors and every color appears in placements', () => {
  const colorIds = GERBERA_COLOR_ORDER.map((c) => c.id);
  assert.deepEqual(colorIds, ['red', 'pink', 'yellow', 'orange', 'white', 'purple']);
  for (const id of colorIds) {
    assert.ok(
      GERBERA_PLACEMENTS.some((p) => p.color === id),
      `Color ${id} missing from bouquet arrangement`,
    );
  }
});

test('Final letter config is editable and structured with paragraphs', () => {
  assert.ok(FINAL_LETTER.salutation.length > 0);
  assert.ok(FINAL_LETTER.paragraphs.length >= 2);
  assert.ok(FINAL_LETTER.signature.length > 0);
});

test('Smiski World includes multiple unique characters and at least one hidden secret', () => {
  assert.ok(SMISKI_CHARACTERS.length >= 6);
  assert.ok(SMISKI_CHARACTERS.some((s) => s.isHidden === true));
  const ids = new Set(SMISKI_CHARACTERS.map((s) => s.id));
  assert.equal(ids.size, SMISKI_CHARACTERS.length);
});
