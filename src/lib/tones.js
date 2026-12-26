// Earshot's frame format. The chart is a silent visualization of the
// transmitted symbols, including synchronization, checksum and end marker.
// See github.com/rishikrrontala-bot/earshot, src/modem/frame.ts.
export function frame(text) {
  const bytes = new TextEncoder().encode(text);
  if (!bytes.length) return [];
  const values = [1500, 1500, 1500];
  function append(byte) {
    values.push(1625 + 125 * (byte >> 4), 1625 + 125 * (byte & 15));
  }
  let crc = 0;
  for (const byte of bytes) {
    append(byte);
    crc ^= byte;
    for (let j = 0; j < 8; j++) crc = ((crc << 1) ^ (crc & 128 ? 7 : 0)) & 255;
  }
  append(crc);
  values.push(3625);
  return values;
}
