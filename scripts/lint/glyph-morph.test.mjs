// Tests for the glyph morph's pairing (src/lib/glyph-morph.ts): the longest
// common subsequence, lanes that never trade characters, and the shaped
// scripts that fade whole. The module loads through Node's type stripping.
//
// Usage: pnpm test:glyph-morph (node --test scripts/lint/glyph-morph.test.mjs)
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { commonPairs, isShaped, pairByLane } from '../../src/lib/glyph-morph.ts';

const chars = (s) => Array.from(s);

describe('commonPairs', () => {
  test('pairs the longest common subsequence in order', () => {
    const pairs = commonPairs(chars('gt-next'), chars('gt-react'));
    const kept = [...pairs].map(([j]) => 'gt-react'[j]).join('');
    assert.equal(kept, 'gt-et');
    const from = [...pairs.values()];
    assert.deepEqual(from, [...from].sort((a, b) => a - b));
  });

  test('pairs nothing between disjoint texts', () => {
    assert.equal(commonPairs(chars('abc'), chars('xyz')).size, 0);
  });
});

describe('pairByLane', () => {
  test('a character never pairs across lanes', () => {
    const from = [
      { ch: 'a', lane: 'comment' },
      { ch: 'b', lane: '' },
    ];
    const to = [
      { ch: 'b', lane: 'comment' },
      { ch: 'a', lane: '' },
    ];
    assert.equal(pairByLane(from, to).size, 0);
  });

  test('pairs inside each lane', () => {
    const from = [
      { ch: 'a', lane: 'comment' },
      { ch: 'b', lane: '' },
    ];
    const to = [
      { ch: 'a', lane: 'comment' },
      { ch: 'b', lane: '' },
    ];
    assert.deepEqual([...pairByLane(from, to)].sort(), [
      [0, 0],
      [1, 1],
    ]);
  });
});

describe('isShaped', () => {
  test('joining and Indic scripts fade whole', () => {
    assert.equal(isShaped('सेटिंग्स'), true);
    assert.equal(isShaped('الإعدادات'), true);
    assert.equal(isShaped('การตั้งค่า'), true);
  });

  test('Latin, Cyrillic and CJK split into glyphs', () => {
    assert.equal(isShaped('Paramètres'), false);
    assert.equal(isShaped('Настройки'), false);
    assert.equal(isShaped('設定'), false);
  });
});
