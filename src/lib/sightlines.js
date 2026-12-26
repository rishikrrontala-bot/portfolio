// Horizontal model from Rishik's BLACKOUT, app/src/main/java/studio/blackout/Sightlines.kt.
// Integer tenths keep a ray that touches the edge on the blocked side.
export const seats = [8, 10, 12].flatMap((depth, row) =>
  Array.from({ length: 9 }, (_, i) => ({
    id: 'ABC'[row] + (i + 1),
    x: i - 4,
    depth,
  })),
);
export function sightlines(tick) {
  if (!Number.isInteger(tick) || tick < 4 || tick > 20)
    throw new RangeError('Curtain moves from 0.4 to 2.0 m in 0.1 m steps');
  return seats.map((seat) => {
    const { x, depth: d } = seat;
    const assistant = (40 * x + 39 * d) / (d + 4);
    const magician = (20 * x + 3 * d) / (d + 2);
    return { ...seat, assistant, magician, exposed: assistant < tick, blocked: magician >= tick };
  });
}
