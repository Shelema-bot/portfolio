/**
 * mulberry32 — a fast, seedable 32-bit PRNG.
 * Returns a closure; each call to the closure yields the next float in [0, 1).
 *
 * @param {number} seed  — uint32 seed value
 * @returns {() => number}
 */
export function mulberry32(seed) {
  let s = seed >>> 0; // ensure unsigned 32-bit
  return function () {
    s += 0x6d2b79f5;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * getDailySeed — deterministic seed from today's UTC date.
 * Two users on the same calendar day see the same puzzle.
 *
 * @returns {number}  uint32 seed
 */
export function getDailySeed() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1; // 1-12
  const day = now.getUTCDate();
  return (year * 10000 + month * 100 + day) >>> 0;
}

/**
 * getRandomSeed — non-deterministic seed for random mode.
 *
 * @returns {number}  uint32 seed
 */
export function getRandomSeed() {
  return (Date.now() & 0xffffffff) >>> 0;
}
