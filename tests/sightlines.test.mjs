import test from 'node:test';
import assert from 'node:assert/strict';
import { sightlines } from '../src/lib/sightlines.js';
test('Theatre matches the PICO rehearsal at opening, safe and overshoot positions', () => {
  assert.deepEqual(
    sightlines(18)
      .filter((s) => s.exposed)
      .map((s) => s.id),
    ['A1', 'A2', 'B1'],
  );
  assert.equal(sightlines(6).filter((s) => s.blocked).length, 7);
  const valid = Array.from({ length: 17 }, (_, i) => i + 4).filter((t) =>
    sightlines(t).every((s) => !s.exposed && !s.blocked),
  );
  assert.deepEqual(valid, [11, 12]);
  assert.equal(new Set(sightlines(12).map((s) => s.id)).size, 27);
  assert.throws(() => sightlines(3), RangeError);
});
