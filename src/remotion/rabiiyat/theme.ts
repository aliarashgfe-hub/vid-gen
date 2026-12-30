export const RABIIYAT_FPS = 60;
export const RABIIYAT_DURATION_SEC = 40;
export const RABIIYAT_DURATION_FRAMES = RABIIYAT_FPS * RABIIYAT_DURATION_SEC; // 2400
export const RABIIYAT_WIDTH = 1080;
export const RABIIYAT_HEIGHT = 1920;

export const RABIIYAT_PALETTE = {
  matteBlack: '#0A0A0C',
  charcoal: '#1C1D21',
  slate: '#2E3036',
  ivory: '#FAF8F4',
  warmBeige: '#DFD1B8',
  softGold: '#C8A96B',
  mutedGold: 'rgba(200, 169, 107, 0.34)',
  hairline: 'rgba(223, 209, 184, 0.18)',
} as const;

export const RABIIYAT_FONTS = {
  display: "'The Year of the Camel', 'Noto Kufi Arabic', sans-serif",
  editorial: "'Noto Kufi Arabic', 'The Year of the Camel', sans-serif",
} as const;

export type ShotMode =
  | 'hook_gap'
  | 'hook_plate'
  | 'hook_knot'
  | 'l1_crash'
  | 'l1_grid'
  | 'l1_plate'
  | 'l1_whip_up'
  | 'l1_split'
  | 'l1_dutch'
  | 'l1_double'
  | 'l1_snap'
  | 'l2_breathe'
  | 'l2_cage'
  | 'l2_plate'
  | 'l2_silence'
  | 'l2_gap_macro'
  | 'l2_pullback'
  | 'l2_stretch'
  | 'cta_frame'
  | 'cta_lock';

export interface ShotSpec {
  id: string;
  mode: ShotMode;
  startSec: number;
  endSec: number;
  angle: string;
  transitionIn: 'hard' | 'whip_r' | 'whip_l' | 'slit_v' | 'slit_h' | 'flash_ivory' | 'glitch';
  showWebGL: boolean;
  plate?: 'basalt_arch' | 'calligraphy_relief' | 'broken_balance';
}

/**
 * 20 rapid editorial shots (1.0–2.2s body pacing, extended hold only on "أطول" & final CTA).
 * Strictly zero fade-to-black, zero slow Ken Burns background zoom, zero line-by-line fade-in.
 */
export const RABIIYAT_SHOTS: ShotSpec[] = [
  // HOOK (0.0 – 4.5s)
  { id: 'S01', mode: 'hook_gap', startSec: 0.0, endSec: 1.3, angle: 'Macro Low-Angle Snap', transitionIn: 'slit_h', showWebGL: true },
  { id: 'S02', mode: 'hook_plate', startSec: 1.3, endSec: 2.7, angle: 'Top-Down Axial Plate', transitionIn: 'whip_r', showWebGL: false, plate: 'calligraphy_relief' },
  { id: 'S03', mode: 'hook_knot', startSec: 2.7, endSec: 4.5, angle: 'Diagonal 45° Orbit', transitionIn: 'glitch', showWebGL: true },

  // FIRST VERSE (4.5 – 18.0s) — لها في حشا الأيام غرم مؤجل / يطالبه من غاب والدهر أحول
  { id: 'S04', mode: 'l1_crash', startSec: 4.5, endSec: 6.2, angle: 'Crash-Zoom Inside Void', transitionIn: 'whip_l', showWebGL: true },
  { id: 'S05', mode: 'l1_grid', startSec: 6.2, endSec: 8.1, angle: 'Overhead Isometric Pulse', transitionIn: 'slit_v', showWebGL: true },
  { id: 'S06', mode: 'l1_plate', startSec: 8.1, endSec: 10.2, angle: 'Hard Match-Cut Basalt Slit', transitionIn: 'flash_ivory', showWebGL: false, plate: 'basalt_arch' },
  { id: 'S07', mode: 'l1_whip_up', startSec: 10.2, endSec: 12.1, angle: 'Whip-Tilt Up Call', transitionIn: 'whip_r', showWebGL: true },
  { id: 'S08', mode: 'l1_split', startSec: 12.1, endSec: 13.7, angle: 'Asymmetric Split Silhouette', transitionIn: 'slit_h', showWebGL: true },
  { id: 'S09', mode: 'l1_dutch', startSec: 13.7, endSec: 15.3, angle: 'Extreme Dutch-Tilt (-18→+16°)', transitionIn: 'glitch', showWebGL: true },
  { id: 'S10', mode: 'l1_double', startSec: 15.3, endSec: 16.7, angle: 'Dual-Axis Optical Split', transitionIn: 'whip_l', showWebGL: true },
  { id: 'S11', mode: 'l1_snap', startSec: 16.7, endSec: 18.0, angle: 'Hard Fracture Micro-Cut', transitionIn: 'flash_ivory', showWebGL: true },

  // SECOND VERSE & CLIMAX (18.0 – 34.0s) — تلوذ بها الأنفاس وهي رهينة / على ذمة لم تقض والعهد أطول
  { id: 'S12', mode: 'l2_breathe', startSec: 18.0, endSec: 20.0, angle: 'Low-Angle Sanctuary Rise', transitionIn: 'slit_v', showWebGL: true },
  { id: 'S13', mode: 'l2_cage', startSec: 20.0, endSec: 22.0, angle: '360° Tethered Orbital Lock', transitionIn: 'whip_r', showWebGL: true },
  { id: 'S14', mode: 'l2_plate', startSec: 22.0, endSec: 23.6, angle: 'Broken Brass Macro Plate', transitionIn: 'hard', showWebGL: false, plate: 'broken_balance' },
  { id: 'S15', mode: 'l2_silence', startSec: 23.6, endSec: 25.25, angle: 'Dramatic Breath Freeze', transitionIn: 'slit_h', showWebGL: true },
  { id: 'S16', mode: 'l2_gap_macro', startSec: 25.25, endSec: 27.6, angle: 'Extreme Close-Up Unclosed Gap', transitionIn: 'glitch', showWebGL: true },
  { id: 'S17', mode: 'l2_pullback', startSec: 27.6, endSec: 29.6, angle: 'High-Speed Dolly Pullback', transitionIn: 'whip_l', showWebGL: true },
  { id: 'S18', mode: 'l2_stretch', startSec: 29.6, endSec: 34.0, angle: 'Infinite Horizon Stretch', transitionIn: 'flash_ivory', showWebGL: true },

  // INTERACTIVE OUTRO (34.0 – 40.0s)
  { id: 'S19', mode: 'cta_frame', startSec: 34.0, endSec: 36.2, angle: 'Offset Editorial Lock', transitionIn: 'slit_v', showWebGL: true },
  { id: 'S20', mode: 'cta_lock', startSec: 36.2, endSec: 40.0, angle: 'Static Breathing Monograph', transitionIn: 'hard', showWebGL: true },
];

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
