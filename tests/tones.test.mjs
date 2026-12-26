import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frame } from '../src/lib/tones.js';

test('empty input clears the silent Earshot chart', () => {
  assert.deepEqual(frame(''), []);
});

test('A yields two payload tones, the CRC-8 checksum and framing', () => {
  assert.deepEqual(frame('A'), [1500, 1500, 1500, 2125, 1750, 3125, 1625, 3625]);
});

test('CRC-8 check value and UTF-8 transmission timing', () => {
  assert.deepEqual(frame('123456789').slice(-3), [3500, 2125, 3625]);
  assert.equal(frame('é').length, 10);
  assert.equal(frame('x'.repeat(28)).length * 32, 1984);
  assert.equal(frame('é'.repeat(28)).length * 32, 3776);
  assert.equal(frame('🎭').length * 32, 448);
});
