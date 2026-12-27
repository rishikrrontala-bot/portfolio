import assert from 'node:assert/strict';
import test from 'node:test';
import { signalPrintPaths } from '../src/lib/signal-print.js';
import { frame } from '../src/lib/tones.js';

test('each message produces a reproducible print from its encoded tones', () => {
  const first = signalPrintPaths(frame('Rishik'));
  assert.ok(first.length > 0);
  assert.deepEqual(signalPrintPaths(frame('Rishik')), first);
  assert.notEqual(signalPrintPaths(frame('You'))[0].d, first[0].d);
  assert.deepEqual(signalPrintPaths(frame('')), []);
});

test('UTF-8 messages produce closed contours within the printable area', () => {
  for (const message of ['耳 + 火', '🎨'.repeat(15)]) {
    for (const { d } of signalPrintPaths(frame(message))) {
      assert.match(d, /^M(?:-?\d+\.\d -?\d+\.\dL?)+Z$/);
      const values = d.match(/-?\d+\.\d/g).map(Number);
      assert.ok(values.every((value) => Math.abs(value) * 0.78 < 251));
    }
  }
});
