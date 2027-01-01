import { Easing } from 'remotion';

/**
 * Swiss-Editorial 2D Motion Graphics Design Tokens
 * Palette: Deep Lapis Ink + Archival Ivory Paper + Signal Vermilion + Precision Brass
 * Strictly zero AI background images inside the video — 100% procedural vector & kinetic type.
 */
export const MG_COLORS = {
  ink: '#0E1B2B',
  inkSoft: '#16283E',
  inkMuted: 'rgba(14, 27, 43, 0.56)',
  paper: '#F4EFE6',
  paperDeep: '#E7DFD2',
  paperMuted: 'rgba(244, 239, 230, 0.62)',
  paperHairline: 'rgba(244, 239, 230, 0.16)',
  inkHairline: 'rgba(14, 27, 43, 0.14)',
  brass: '#D99B38',
  brassSoft: 'rgba(217, 155, 56, 0.18)',
  vermilion: '#C8432F',
  vermilionSoft: 'rgba(200, 67, 47, 0.16)',
} as const;

export const MG_FONT = {
  display: "'The Year of the Camel', 'Noto Kufi Arabic', sans-serif",
  body: "'Noto Sans Arabic', 'The Year of the Camel', sans-serif",
  mono: "'DejaVu Sans Mono', monospace",
} as const;

export const MG_GRID = {
  unit: 8,
  padX: 72, // 9 × 8
  safeTop: 112, // 14 × 8
  safeBottom: 224, // 28 × 8
} as const;

export const MG_WIDTH = 1080;
export const MG_HEIGHT = 1920;
export const MG_FPS = 30;
export const MG_DURATION_SEC = 23.6;
export const MG_DURATION_FRAMES = Math.round(MG_DURATION_SEC * MG_FPS); // 708 frames

/**
 * Unified Motion Language — Calm-Sharp Swiss Editorial
 * Two primary directional curves + crisp 5% snap curve for emphasis words.
 */
export const MG_EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1), // Ease Out Expo — fast launch, silky settle
  exit: Easing.bezier(0.7, 0, 0.84, 0), // Ease In — crisp departure
  wipe: Easing.bezier(0.65, 0, 0.35, 1), // Balanced geometric transition
  snap: Easing.bezier(0.22, 1.18, 0.36, 1), // Subtle 5% mechanical lock-in
} as const;

/** Exact verbatim poem text (light diacritics only where helpful for Arabic clarity) */
export const MG_POEM = [
  'ومطلوبةٌ عند ضيق الفتى',
  'ينادي بها من أضاع السبيل',
  'وفي جوفها قد ثوى هادئاً',
  'أبو الحظّ ينتظر المستحيل',
] as const;

/** Scene start/end seconds locked directly to vo_1..4_trim.wav envelopes */
export const MG_TIMELINE = {
  s1Hook: { start: 0.0, end: 2.4 }, // 72f
  s2Tight: { start: 2.4, end: 6.8 }, // 132f  (vo_1: 2.60 -> 6.76)
  s3Call: { start: 6.8, end: 11.2 }, // 132f  (vo_2: 7.00 -> 11.03)
  s4Core: { start: 11.2, end: 15.6 }, // 132f (vo_3: 11.40 -> 15.34)
  s5Wait: { start: 15.6, end: 19.3 }, // 111f (vo_4: 15.80 -> 19.22)
  s6Finale: { start: 19.3, end: 23.6 }, // 129f
} as const;

/**
 * Exact narration word cue timestamps (in GLOBAL seconds)
 * measured from the RMS energy envelope of vo_1..4_trim.wav!
 */
export const MG_WORD_CUES = {
  // vo_1 @ 2.60s (dur 4.16s)
  v1: [
    { text: 'ومطلوبةٌ', at: 2.60 },
    { text: 'عند', at: 3.55 },
    { text: 'ضيق', at: 4.45 },
    { text: 'الفتى', at: 5.50 },
  ],
  // vo_2 @ 7.00s (dur 4.03s)
  v2: [
    { text: 'ينادي', at: 7.00 },
    { text: 'بها', at: 7.82 },
    { text: 'من', at: 8.32 },
    { text: 'أضاع', at: 8.95 },
    { text: 'السبيل', at: 9.75 },
  ],
  // vo_3 @ 11.40s (dur 3.94s)
  v3: [
    { text: 'وفي', at: 11.40 },
    { text: 'جوفها', at: 11.92 },
    { text: 'قد', at: 12.95 },
    { text: 'ثوى', at: 13.35 },
    { text: 'هادئاً', at: 14.05 },
  ],
  // vo_4 @ 15.80s (dur 3.42s)
  v4: [
    { text: 'أبو', at: 15.80 },
    { text: 'الحظّ', at: 16.32 },
    { text: 'ينتظر', at: 17.12 },
    { text: 'المستحيل', at: 17.92 },
  ],
} as const;

/** Helper: normalized 0..1 progress between startSec and endSec with optional easing */
export function prog(
  timeSec: number,
  startSec: number,
  durSec: number,
  easing: (t: number) => number = MG_EASE.enter,
): number {
  const raw = Math.max(0, Math.min(1, (timeSec - startSec) / Math.max(0.001, durSec)));
  return easing(raw);
}
