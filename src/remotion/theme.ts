export const LUXE_THEME = {
  obsidian: '#050608',
  slateDeep: '#0B0E14',
  slateMid: '#151A24',
  bronze: '#B89457',
  gold: '#DFC186',
  champagne: '#F4E4C1',
  ivory: '#F6F2E9',
  silver: '#8F98A6',
  amberGlow: 'rgba(223, 193, 134, 0.22)',
  fontFamily: "'The Year of the Camel', sans-serif",
} as const;

export const FILM_WIDTH = 1080;
export const FILM_HEIGHT = 1920;
export const FILM_FPS = 30;
export const FILM_DURATION_SEC = 19.6;
export const FILM_DURATION_FRAMES = Math.round(FILM_DURATION_SEC * FILM_FPS); // 588 frames

// Deterministic Mulberry32 PRNG — zero Math.random() anywhere in Remotion!
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
