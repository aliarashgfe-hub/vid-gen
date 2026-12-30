export const VOX_RAB_FPS = 30;
export const VOX_RAB_DURATION_SEC = 40;
export const VOX_RAB_DURATION_FRAMES = VOX_RAB_FPS * VOX_RAB_DURATION_SEC; // 1200
export const VOX_RAB_WIDTH = 1080;
export const VOX_RAB_HEIGHT = 1920;

export const VOX_FONTS = {
  display: "'The Year of the Camel', 'Noto Kufi Arabic', sans-serif",
  editorial: "'Noto Kufi Arabic', 'The Year of the Camel', sans-serif",
} as const;

export type CameraMove = 'static' | 'push_in' | 'pull_out' | 'pan' | 'tilt' | 'parallax';
export type TransitionType = 'whip_l' | 'whip_r' | 'whip_u' | 'slap_cut' | 'flash_cream';

export interface VoxShotSpec {
  id: string;
  beatId: number;
  shotKey: 'a' | 'b';
  startSec: number;
  endSec: number;
  title: boolean;
  shotSize: 'EST_WIDE' | 'WIDE' | 'MEDIUM' | 'CLOSE' | 'DETAIL';
  cameraMove: CameraMove;
  transitionIn: TransitionType;
  image: string;
  bg: string;
  accent: string;
  inkOnBg: string;
  baseScale?: number;
  kickerAr?: string;
  titleAr?: string;
  subtitleAr?: string;
  titlePos?: 'top' | 'bottom' | 'center';
  titleTiltDeg?: number;
  confettiPalette: string[];
  showStarburst?: boolean;
  starburstColor?: string;
  shakeOnEntry?: boolean;
}

/**
 * 12 Vox-director collage shots (6 beats × 2 shots: WIDE + CLOSE detail cut-in).
 * Anti-monotony rhythm: push_in -> parallax -> pan -> tilt -> parallax -> pull_out ->
 * push_in -> static -> tilt -> pull_out -> parallax -> static.
 */
export const VOX_RAB_SHOTS: VoxShotSpec[] = [
  // BEAT 1 — HOOK (Crimson Terracotta #9E2B25)
  {
    id: '1a',
    beatId: 1,
    shotKey: 'a',
    startSec: 0.0,
    endSec: 2.45,
    title: true,
    shotSize: 'WIDE',
    cameraMove: 'push_in',
    transitionIn: 'slap_cut',
    image: 'assets/rabiiyat-vox/b1a.jpg',
    bg: '#9E2B25',
    accent: '#FAF3E3',
    inkOnBg: '#FAF3E3',
    kickerAr: 'رَبِيعِيَّات',
    titleAr: 'لُغْزٌ مِنْ بَيْتَيْن',
    titlePos: 'top',
    titleTiltDeg: -1.6,
    confettiPalette: ['#FAF3E3', '#D4B062', '#17181B', '#E3C39C'],
    showStarburst: true,
    starburstColor: 'rgba(250, 243, 227, 0.10)',
    shakeOnEntry: true,
  },
  {
    id: '1b',
    beatId: 1,
    shotKey: 'b',
    startSec: 2.45,
    endSec: 4.85,
    title: false,
    shotSize: 'CLOSE',
    cameraMove: 'parallax',
    transitionIn: 'whip_l',
    image: 'assets/rabiiyat-vox/b1b.jpg',
    bg: '#9E2B25',
    accent: '#D4B062',
    inkOnBg: '#FAF3E3',
    confettiPalette: ['#FAF3E3', '#D4B062', '#17181B'],
    shakeOnEntry: true,
  },

  // BEAT 2 — VERSE 1a (Warm Aged Ochre #C9A25B)
  {
    id: '2a',
    beatId: 2,
    shotKey: 'a',
    startSec: 4.85,
    endSec: 8.15,
    title: true,
    shotSize: 'EST_WIDE',
    cameraMove: 'pan',
    transitionIn: 'whip_r',
    image: 'assets/rabiiyat-vox/b2a.jpg',
    bg: '#C9A25B',
    accent: '#9E2B25',
    inkOnBg: '#17181B',
    kickerAr: 'لَهَا فِي حَشَا الأَيَّامِ',
    titleAr: 'غُرْمٌ مُؤَجَّلٌ',
    titlePos: 'top',
    titleTiltDeg: 1.4,
    confettiPalette: ['#9E2B25', '#17181B', '#2F5C58', '#FAF3E3'],
    shakeOnEntry: true,
  },
  {
    id: '2b',
    beatId: 2,
    shotKey: 'b',
    startSec: 8.15,
    endSec: 11.45,
    title: false,
    shotSize: 'CLOSE',
    cameraMove: 'tilt',
    transitionIn: 'whip_u',
    image: 'assets/rabiiyat-vox/b2b.jpg',
    bg: '#C9A25B',
    accent: '#9E2B25',
    inkOnBg: '#17181B',
    confettiPalette: ['#9E2B25', '#17181B', '#FAF3E3'],
  },

  // BEAT 3 — VERSE 1b (Deep Prussian Slate #213B52)
  {
    id: '3a',
    beatId: 3,
    shotKey: 'a',
    startSec: 11.45,
    endSec: 14.65,
    title: true,
    shotSize: 'WIDE',
    cameraMove: 'parallax',
    transitionIn: 'whip_l',
    image: 'assets/rabiiyat-vox/b3a.jpg',
    bg: '#213B52',
    accent: '#C64036',
    inkOnBg: '#FAF3E3',
    kickerAr: 'يُطَالِبُهُ مَنْ غَابَ',
    titleAr: 'وَالدَّهْرُ أَحْوَلُ',
    titlePos: 'top',
    titleTiltDeg: -1.8,
    confettiPalette: ['#D4B062', '#C64036', '#FAF3E3'],
    shakeOnEntry: true,
  },
  {
    id: '3b',
    beatId: 3,
    shotKey: 'b',
    startSec: 14.65,
    endSec: 17.85,
    title: false,
    shotSize: 'DETAIL',
    cameraMove: 'pull_out',
    transitionIn: 'flash_cream',
    image: 'assets/rabiiyat-vox/b3b.jpg',
    bg: '#213B52',
    accent: '#D4B062',
    inkOnBg: '#FAF3E3',
    confettiPalette: ['#D4B062', '#C64036', '#FAF3E3'],
  },

  // BEAT 4 — VERSE 2a (Antique Verdigris Teal #2F5C58)
  {
    id: '4a',
    beatId: 4,
    shotKey: 'a',
    startSec: 17.85,
    endSec: 21.4,
    title: true,
    shotSize: 'MEDIUM',
    cameraMove: 'push_in',
    transitionIn: 'whip_r',
    image: 'assets/rabiiyat-vox/b4a.jpg',
    bg: '#2F5C58',
    accent: '#D4B062',
    inkOnBg: '#FAF3E3',
    kickerAr: 'تَلُوذُ بِهَا الأَنْفَاسُ',
    titleAr: 'وَهْيَ رَهِينَةٌ',
    titlePos: 'top',
    titleTiltDeg: 1.2,
    confettiPalette: ['#FAF3E3', '#D4B062', '#E3C39C'],
    shakeOnEntry: true,
  },
  {
    id: '4b',
    beatId: 4,
    shotKey: 'b',
    startSec: 21.4,
    endSec: 24.95,
    title: false,
    shotSize: 'CLOSE',
    cameraMove: 'static', // Hushed breath-freeze before climax!
    transitionIn: 'slap_cut',
    image: 'assets/rabiiyat-vox/b4b.jpg',
    bg: '#2F5C58',
    accent: '#9E2B25',
    inkOnBg: '#FAF3E3',
    confettiPalette: ['#FAF3E3', '#D4B062'],
  },

  // BEAT 5 — VERSE 2b CLIMAX (Obsidian Charcoal #17181B + Gold Foil #D4B062)
  {
    id: '5a',
    beatId: 5,
    shotKey: 'a',
    startSec: 24.95,
    endSec: 29.4,
    title: true,
    shotSize: 'WIDE',
    cameraMove: 'tilt',
    transitionIn: 'flash_cream',
    image: 'assets/rabiiyat-vox/b5a.jpg',
    bg: '#17181B',
    accent: '#D4B062',
    inkOnBg: '#FAF3E3',
    kickerAr: 'عَلَى ذِمَّةٍ لَمْ تُقْضَ',
    titleAr: 'وَالعَهْدُ أَطْوَلُ',
    titlePos: 'center',
    titleTiltDeg: 0,
    confettiPalette: ['#D4B062', '#9E2B25', '#FAF3E3'],
    showStarburst: true,
    starburstColor: 'rgba(212, 176, 98, 0.14)',
    shakeOnEntry: true,
  },
  {
    id: '5b',
    beatId: 5,
    shotKey: 'b',
    startSec: 29.4,
    endSec: 33.8,
    title: false,
    shotSize: 'EST_WIDE',
    cameraMove: 'pull_out',
    transitionIn: 'whip_l',
    image: 'assets/rabiiyat-vox/b5b.jpg',
    bg: '#17181B',
    accent: '#D4B062',
    inkOnBg: '#FAF3E3',
    baseScale: 1.13, // Crop out white torn border so matte charcoal stays 100% edge-to-edge!
    confettiPalette: ['#D4B062', '#9E2B25', '#FAF3E3'],
    showStarburst: true,
    starburstColor: 'rgba(212, 176, 98, 0.11)',
    shakeOnEntry: true,
  },

  // BEAT 6 — CTA & FULL POEM BROADSHEET (Warm Newsprint Cream #F1E7D2)
  {
    id: '6a',
    beatId: 6,
    shotKey: 'a',
    startSec: 33.8,
    endSec: 36.9,
    title: true,
    shotSize: 'MEDIUM',
    cameraMove: 'parallax',
    transitionIn: 'whip_r',
    image: 'assets/rabiiyat-vox/b6a.jpg',
    bg: '#F1E7D2',
    accent: '#9E2B25',
    inkOnBg: '#17181B',
    kickerAr: 'رَبِيعِيَّات · تَحَدِّي اليَوْم',
    titleAr: 'مَا هِيَ؟',
    subtitleAr: 'اُكْتُبْ تَخْمِينَكَ فِي التَّعْلِيقَاتِ',
    titlePos: 'center',
    titleTiltDeg: -1.0,
    confettiPalette: ['#9E2B25', '#D4B062', '#2F5C58', '#17181B'],
    shakeOnEntry: true,
  },
  {
    id: '6b',
    beatId: 6,
    shotKey: 'b',
    startSec: 36.9,
    endSec: 40.0,
    title: false,
    shotSize: 'WIDE',
    cameraMove: 'static',
    transitionIn: 'slap_cut',
    image: 'assets/rabiiyat-vox/b6b.jpg',
    bg: '#F1E7D2',
    accent: '#9E2B25',
    inkOnBg: '#17181B',
    confettiPalette: ['#9E2B25', '#D4B062', '#2F5C58'],
  },
];

export interface VoCaptionCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  showCaption: boolean;
}

/** Synced strictly to measured Gemini Charon VO timings in public/audio/rabiiyat-vox/manifest.json */
export const VOX_CAPTIONS: VoCaptionCue[] = [
  { id: 'vo_hook', startSec: 0.45, endSec: 4.65, text: 'رَبِيعِيَّات... لُغْزٌ مِنْ بَيْتَيْن.', showCaption: true },
  { id: 'vo_l1a', startSec: 4.95, endSec: 11.25, text: 'لَهَا فِي حَشَا الأَيَّامِ... غُرْمٌ مُؤَجَّلٌ،', showCaption: true },
  { id: 'vo_l1b', startSec: 11.56, endSec: 15.8, text: 'يُطَالِبُهُ مَنْ غَابَ... وَالدَّهْرُ أَحْوَلُ.', showCaption: true },
  { id: 'vo_l2a', startSec: 18.2, endSec: 22.8, text: 'تَلُوذُ بِهَا الأَنْفَاسُ... وَهْيَ رَهِينَةٌ،', showCaption: true },
  { id: 'vo_l2b', startSec: 25.35, endSec: 31.2, text: 'عَلَى ذِمَّةٍ لَمْ تُقْضَ... وَالعَهْدُ أَطْوَلُ.', showCaption: true },
  { id: 'vo_cta', startSec: 34.4, endSec: 36.85, text: 'مَا هِيَ؟ اُكْتُبْ تَخْمِينَكَ فِي التَّعْلِيقَاتِ.', showCaption: false },
];

/** Exact vox-director scripts/motion.py easing library */
export function voxEase(mode: 'linear' | 'smooth' | 'in' | 'out' | 'back' | 'bounce', rawP: number): number {
  const p = Math.max(0, Math.min(1, rawP));
  if (mode === 'linear') return p;
  if (mode === 'smooth') return p * p * (3 - 2 * p);
  if (mode === 'in') return p * p;
  if (mode === 'out') return 1 - (1 - p) * (1 - p);
  if (mode === 'back') {
    const s = 1.70158;
    const q = p - 1;
    return 1 + (s + 1) * q * q * q + s * q * q;
  }
  // bounce
  if (p < 1 / 2.75) return 7.5625 * p * p;
  if (p < 2 / 2.75) {
    const u = p - 1.5 / 2.75;
    return 7.5625 * u * u + 0.75;
  }
  if (p < 2.5 / 2.75) {
    const u = p - 2.25 / 2.75;
    return 7.5625 * u * u + 0.9375;
  }
  const u = p - 2.625 / 2.75;
  return 7.5625 * u * u + 0.984375;
}

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
