import { Easing } from 'remotion';

/**
 * "من بيتين" — Minimal Arabic Editorial Motion Graphics Design Tokens
 * Isolated Prototype Module (does NOT affect existing najda-mg pipeline).
 *
 * Strictly 3 dominant colors:
 *   - Warm Ivory   (#F5F1E8) — Primary calm paper canvas & dark-mode text
 *   - Deep Navy    (#142235) — Primary ceremonial canvas & light-mode text
 *   - Muted Terracotta (#A64B3A) — Restrained accent used ONLY for single focal details
 */
export const MB_COLORS = {
  ivory: '#F5F1E8',
  ivoryMuted: 'rgba(245, 241, 232, 0.66)',
  ivoryHairline: 'rgba(245, 241, 232, 0.18)',

  navy: '#142235',
  navyMuted: 'rgba(20, 34, 53, 0.58)',
  navyHairline: 'rgba(20, 34, 53, 0.14)',

  terracotta: '#A64B3A',
  terracottaSoft: 'rgba(166, 75, 58, 0.35)',
} as const;

/**
 * Strictly 2 Arabic typefaces — zero monospace, zero Latin indices.
 */
export const MB_FONT = {
  display: "'The Year of the Camel', 'Noto Naskh Arabic', serif",
  supporting: "'Noto Sans Arabic', sans-serif",
  // Diagnostic fallback strictly for the typography specimen comparison sheet
  naskhSpecimen: "'Noto Naskh Arabic', serif",
} as const;

/**
 * 8-Point Grid & Comfortable Mobile Safe Margins (1080 × 1920, 9:16)
 */
export const MB_CANVAS = {
  width: 1080,
  height: 1920,
  fps: 30,
  padX: 96, // 12 × 8px — generous quiet editorial side margin
  safeTop: 192, // 24 × 8px — clears platform top chrome comfortably
  safeBottom: 256, // 32 × 8px — clears platform bottom UI comfortably
} as const;

/**
 * Calm Editorial Motion Language
 * Slow, unhurried easing with gentle deceleration and zero overshoot/bounce.
 */
export const MB_EASE = {
  calm: Easing.bezier(0.22, 1, 0.36, 1), // Quint-like silky settle, zero bounce
  transition: Easing.bezier(0.45, 0, 0.25, 1), // Unhurried editorial crossfade
} as const;

export const MB_TIMING = {
  revealDur: 0.62, // 620ms calm phrase reveal (within 400–650ms guideline)
  ruleDur: 0.72, // 720ms delicate line draw
  transitionDur: 0.75, // 750ms soft cross-dissolve (within 500–900ms guideline)
} as const;

/** Exact verbatim poem text — NEVER rewritten, shortened, or altered */
export const MB_POEM = {
  verse1a: 'ومطلوبةٌ عند ضيق الفتى',
  verse1b: 'ينادي بها من أضاع السبيل',
  verse2a: 'وفي جوفها قد ثوى هادئاً',
  verse2b: 'أبو الحظّ ينتظر المستحيل',
} as const;

/** Exact measured durations of existing narration clips in public/audio/camel-poem/ */
export const MB_VO_DURATIONS = {
  vo1: 4.16,
  vo2: 4.03,
  vo3: 3.94,
  vo4: 3.42,
} as const;

/** Smooth clamped 0..1 progress helper */
export function calmProg(
  timeSec: number,
  startSec: number,
  durSec: number,
  easing: (t: number) => number = MB_EASE.calm,
): number {
  const raw = Math.max(0, Math.min(1, (timeSec - startSec) / Math.max(0.001, durSec)));
  return easing(raw);
}
