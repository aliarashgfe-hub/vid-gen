import { Easing } from 'remotion';

/**
 * «من بيتين» — Final Production Design Tokens
 * Minimal Arabic Editorial Motion Graphics
 *
 * Strictly 3 dominant colors (validated RGB fidelity via PNG -> BT.709 TV range):
 *   - Warm Ivory       (#F5F1E8) — Primary calm paper canvas & dark-mode ink
 *   - Deep Navy        (#142235) — Primary ceremonial canvas & light-mode ink
 *   - Muted Terracotta (#A64B3A) — Single restrained accent per scene
 */
export const MB_COLORS = {
  ivory: '#F5F1E8',
  ivorySoft: 'rgba(245, 241, 232, 0.78)',
  ivoryMuted: 'rgba(245, 241, 232, 0.62)',
  ivoryHairline: 'rgba(245, 241, 232, 0.22)',

  navy: '#142235',
  navySoft: 'rgba(20, 34, 53, 0.76)',
  navyMuted: 'rgba(20, 34, 53, 0.56)',
  navyHairline: 'rgba(20, 34, 53, 0.14)',

  terracotta: '#A64B3A',
} as const;

/** Strictly 2 Arabic font families — zero monospace, zero Latin indices */
export const MB_FONT = {
  display: "'The Year of the Camel', 'Noto Naskh Arabic', serif",
  supporting: "'Noto Sans Arabic', sans-serif",
} as const;

/** 8-Point Grid & Comfortable Mobile Safe Margins (9:16, 1080×1920 @ 30fps) */
export const MB_CANVAS = {
  width: 1080,
  height: 1920,
  fps: 30,
  padX: 96, // 12 × 8px
  safeTop: 192, // 24 × 8px
  safeBottom: 256, // 32 × 8px
} as const;

/** Calm Editorial Motion Grammar — zero bounce, zero overshoot */
export const MB_EASE = {
  calm: Easing.bezier(0.22, 1, 0.36, 1),
  transition: Easing.bezier(0.45, 0, 0.25, 1),
} as const;

export const MB_TIMING = {
  revealDur: 0.65,
  ruleDur: 0.75,
  transitionDur: 0.75,
} as const;

/** Normalized 0..1 smooth progress helper */
export function calmProg(
  timeSec: number,
  startSec: number,
  durSec: number,
  easing: (t: number) => number = MB_EASE.calm,
): number {
  const raw = Math.max(0, Math.min(1, (timeSec - startSec) / Math.max(0.001, durSec)));
  return easing(raw);
}
