import { Easing, interpolate, spring } from 'remotion';

/**
 * «من بيتين» — High-Energy Editorial Paper-Cutout Collage Tokens
 * Color Palette strictly derived from «من بيتين» identity:
 *   - Deep Royal Navy (#142235) — Primary bold torn paper blocks
 *   - Warm Aged Ivory (#F5F1E8) — Primary paper canvas & giant headlines on navy
 *   - Terracotta Vermilion (#B84432) — High-energy punch accents, wireframes, tape
 *   - Warm Brass (#D1A354) — Restrained secondary stamp/arrow accent
 */
export const CL_COLORS = {
  navy: '#142235',
  navyDeep: '#0D1726',
  ivory: '#F5F1E8',
  ivoryBright: '#FAF7F0',
  terracotta: '#B84432',
  terracottaBright: '#CE503B',
  brass: '#D1A354',
  ink: '#0E1520',
} as const;

export const CL_FONT = {
  display: "'The Year of the Camel', 'Noto Naskh Arabic', serif",
  ui: "'Noto Sans Arabic', sans-serif",
} as const;

export const CL_CANVAS = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: 25.0,
  durationFrames: 750,
} as const;

export const CL_ASSETS = {
  paperIvory: 'assets/minbaytayn-collage/paper-ivory.jpg',
  paperNavy: 'assets/minbaytayn-collage/paper-navy.jpg',
  paperTerracotta: 'assets/minbaytayn-collage/paper-terracotta.jpg',
  handReaching: 'assets/minbaytayn-collage/hand-reaching.png',
  megaphoneCall: 'assets/minbaytayn-collage/megaphone-call.png',
  compassHand: 'assets/minbaytayn-collage/compass-hand.png',
  hourglass: 'assets/minbaytayn-collage/hourglass.png',
  quillHand: 'assets/minbaytayn-collage/quill-hand.png',
} as const;

/** Tight, punchy cue timings locked directly to real Gemini Charon narration WAVs */
export const CL_TIMING = {
  // Scene 1: Kinetic Collage Hook Opening (0.00 -> 2.15s)
  s1Start: 0.0,
  s1End: 2.15,
  // Scene 2: Verse 1a — «ومطلوبةٌ عند ضيق الفتى» (vo_1: 2.10 -> 6.26s)
  s2Start: 1.95,
  s2End: 6.45,
  vo1At: 2.10,
  // Scene 3: Verse 1b — «ينادي بها من أضاع السبيل» (vo_2: 6.45 -> 10.48s)
  s3Start: 6.20,
  s3End: 11.05,
  vo2At: 6.45,
  // Scene 4: Verse 2a — «وفي جوفها قد ثوى هادئاً» (vo_3: 11.15 -> 15.09s)
  s4Start: 10.75,
  s4End: 15.25,
  vo3At: 11.15,
  // Scene 5: Verse 2b — «أبو الحظّ ينتظر المستحيل» (vo_4: 15.30 -> 18.72s)
  s5Start: 14.95,
  s5End: 19.35,
  vo4At: 15.30,
  // Scene 6: Suspense Hold / Riddle Question Beat (19.05 -> 20.55s)
  s6Start: 19.05,
  s6End: 20.55,
  // Scene 7: Audience Interaction CTA — «اكتب إجابتك» (20.30 -> 23.45s)
  s7Start: 20.30,
  s7End: 23.45,
  // Scene 8: Closing Signature — «من بيتين» (23.20 -> 25.00s)
  s8Start: 23.20,
  s8End: 25.00,
} as const;

export const CL_EASE = {
  slam: Easing.bezier(0.16, 1, 0.3, 1),
  wipe: Easing.bezier(0.65, 0, 0.2, 1),
  snap: Easing.bezier(0.2, 1.35, 0.35, 1),
} as const;

export function clProg(
  timeSec: number,
  startSec: number,
  durSec: number,
  easing: (t: number) => number = CL_EASE.slam,
): number {
  const raw = Math.max(0, Math.min(1, (timeSec - startSec) / Math.max(0.001, durSec)));
  return easing(raw);
}

/** Crisp Remotion spring scaled for energetic, professional editorial motion */
export function clSpring(
  frame: number,
  fps: number,
  startSec: number,
  config: { damping?: number; stiffness?: number; mass?: number } = {},
): number {
  const delayFrames = Math.round(startSec * fps);
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: {
      damping: config.damping ?? 13,
      stiffness: config.stiffness ?? 210,
      mass: config.mass ?? 0.8,
    },
  });
}

/** Subtle kinetic collage drift (smooth high-craft alive feel, never jittery) */
export function clFloat(timeSec: number, speed = 1.6, amp = 8, phase = 0): number {
  return Math.sin(timeSec * speed + phase) * amp;
}

/** Smooth beat pulse helper synced to 108 BPM groove (0.555s per beat) */
export function clBeatPulse(timeSec: number, bpm = 108): number {
  const beatDur = 60 / bpm;
  const phase = (timeSec % beatDur) / beatDur;
  return interpolate(phase, [0, 0.14, 0.55, 1], [1, 0.08, 0, 0], {
    extrapolateRight: 'clamp',
  });
}
