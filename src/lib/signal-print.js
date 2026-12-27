const FULL_TURN = Math.PI * 2;
const LINE_COUNT = 64;
const LOW_TONE = 1500;
const TONE_RANGE = 3625 - LOW_TONE;

// Interpolate between the encoded tones so the seams between them stay smooth.
// Each concentric contour uses the same signal with a different twist and radius.
export function signalPrintPaths(tones) {
  if (tones.length === 0) return [];
  const pointCount = Math.min(840, Math.max(380, tones.length * 7));
  const amplitude = (index) => (tones[index % tones.length] - LOW_TONE) / TONE_RANGE;
  const samples = Array.from({ length: pointCount }, (_, index) => {
    const position = (index * tones.length) / pointCount;
    const tone = Math.floor(position);
    const blend = (1 - Math.cos(Math.PI * (position - tone))) / 2;
    return {
      angle: (index * FULL_TURN) / pointCount - Math.PI / 2,
      level: amplitude(tone) * (1 - blend) + amplitude(tone + 1) * blend,
    };
  });

  return Array.from({ length: LINE_COUNT }, (_, line) => {
    const depth = line / (LINE_COUNT - 1);
    const points = samples.map(({ angle, level }) => {
      const twist = angle + 0.48 * depth + 0.2 * Math.sin(2 * angle + 4.9 * depth) * (0.48 + level);
      const radius =
        86 +
        145 * depth +
        (level - 0.48) * (92 + 88 * (1 - depth)) +
        26 * Math.cos(3 * angle + 3 * depth) +
        8 * Math.sin(7 * angle - 4 * depth);
      return `${(radius * Math.cos(twist)).toFixed(1)} ${(radius * Math.sin(twist)).toFixed(1)}`;
    });
    return {
      d: `M${points.join('L')}Z`,
      ink: depth < 0.23 ? '#271b17' : '#c44724',
      opacity: 0.38 + depth * 0.46,
    };
  });
}
