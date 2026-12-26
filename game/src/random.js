// Deterministic seeded RNG so every seed builds the identical Nusa Rimba III island (16 landmarks).
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
// Stable 2D hash for terrain shading, sky stars and horizon ridge peaks.
export function hash2(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 974634) >>> 0;
  h = (h ^ (h >> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const lerp = (a, b, t) => a + (b - a) * t;
export const angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
export const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
