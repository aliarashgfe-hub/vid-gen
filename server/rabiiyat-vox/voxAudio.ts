import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_DIR, execFileAsync } from '../config.ts';

export const VOX_RAB_AUDIO_DIR = path.join(AUDIO_DIR, 'rabiiyat-vox');
export const SOURCE_VO_DIR = path.join(AUDIO_DIR, 'rabiiyat');
export const VOX_RAB_DURATION_SEC = 40.0;
const SR = 48000;

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writeWavStereo(filePath: string, left: Float32Array, right: Float32Array): void {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 4, 40);

  let off = 44;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), off);
    buf.writeInt16LE(Math.round(r * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
}

/** Crisp plucked Oud/string note (Karplus-inspired damped harmonic decay) */
function addOudPluck(
  left: Float32Array,
  right: Float32Array,
  timeSec: number,
  freq: number,
  amp: number,
  durSec: number,
  pan = 0,
): void {
  const start = Math.floor(timeSec * SR);
  const len = Math.floor(durSec * SR);
  const gL = Math.cos(((pan + 1) * Math.PI) / 4);
  const gR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len && start + i < left.length; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.006);
    const env = attack * Math.exp(-t * 4.2);
    const sig =
      (Math.sin(2 * Math.PI * freq * t) * 0.56 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.24 * Math.exp(-t * 7.5) +
        Math.sin(2 * Math.PI * freq * 3 * t) * 0.13 * Math.exp(-t * 11) +
        Math.sin(2 * Math.PI * freq * 4 * t) * 0.07 * Math.exp(-t * 15)) *
      env *
      amp;
    left[start + i] += sig * gL;
    right[start + i] += sig * gR;
  }
}

/** Tactile paper-slap / stamp snap SFX (for collage card entrances & cuts) */
function addPaperSnap(
  left: Float32Array,
  right: Float32Array,
  timeSec: number,
  amp: number,
  rng: () => number,
  pan = 0,
): void {
  const start = Math.floor(timeSec * SR);
  const len = Math.floor(0.11 * SR);
  const gL = Math.cos(((pan + 1) * Math.PI) / 4);
  const gR = Math.sin(((pan + 1) * Math.PI) / 4);
  let lp = 0;
  for (let i = 0; i < len && start + i < left.length; i++) {
    const t = i / SR;
    const white = rng() * 2 - 1;
    lp = lp * 0.65 + white * 0.35;
    const crisp = (white - lp) * Math.exp(-t * 48);
    const thud = Math.sin(2 * Math.PI * (145 - t * 650) * t) * Math.exp(-t * 36) * 0.45;
    const sig = (crisp * 0.72 + thud) * amp;
    left[start + i] += sig * gL;
    right[start + i] += sig * gR;
  }
}

/** Torn-paper whip-pan whoosh transition */
function addWhipWhoosh(
  left: Float32Array,
  right: Float32Array,
  centerSec: number,
  amp: number,
  rng: () => number,
  dir: 1 | -1 = 1,
): void {
  const dur = 0.24;
  const start = Math.floor((centerSec - dur * 0.55) * SR);
  const len = Math.floor(dur * SR);
  let y = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= left.length) continue;
    const u = i / len;
    const env = Math.sin(Math.PI * u) ** 1.8;
    const noise = rng() * 2 - 1;
    const coeff = 0.14 + 0.55 * Math.sin(Math.PI * u);
    y = y * (1 - coeff) + noise * coeff;
    const pan = dir * (u * 2 - 1) * 0.75;
    const gL = Math.cos(((pan + 1) * Math.PI) / 4);
    const gR = Math.sin(((pan + 1) * Math.PI) / 4);
    const sig = (noise - y * 0.65) * env * amp;
    left[idx] += sig * gL;
    right[idx] += sig * gR;
  }
}

/** Clockwork tick (editorial documentary tension) */
function addTick(left: Float32Array, right: Float32Array, timeSec: number, amp: number, high: boolean): void {
  const start = Math.floor(timeSec * SR);
  const len = Math.floor(0.035 * SR);
  const f = high ? 1680 : 1220;
  for (let i = 0; i < len && start + i < left.length; i++) {
    const t = i / SR;
    const sig = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 145) * amp;
    left[start + i] += sig * 0.9;
    right[start + i] += sig * 1.0;
  }
}

/** Soft editorial frame-drum / Daf hit */
function addDafHit(left: Float32Array, right: Float32Array, timeSec: number, amp: number, bass = true): void {
  const start = Math.floor(timeSec * SR);
  const len = Math.floor((bass ? 0.36 : 0.14) * SR);
  for (let i = 0; i < len && start + i < left.length; i++) {
    const t = i / SR;
    const sig = bass
      ? Math.sin(2 * Math.PI * (72 + 52 * Math.exp(-t * 28)) * t) * Math.exp(-t * 10.5) * amp
      : Math.sin(2 * Math.PI * 310 * t) * Math.exp(-t * 32) * amp * 0.65;
    left[start + i] += sig;
    right[start + i] += sig;
  }
}

/** Deep resonant brass / bronze climax chord */
function addClimaxSwell(left: Float32Array, right: Float32Array, timeSec: number, durSec: number, amp: number): void {
  const start = Math.floor(timeSec * SR);
  const len = Math.floor(durSec * SR);
  const freqs = [146.83, 220.0, 293.66, 369.99, 440.0]; // D major / Nahawand resonant open fifth
  for (let i = 0; i < len && start + i < left.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.18) * Math.exp(-t * 0.9);
    let sig = 0;
    for (let k = 0; k < freqs.length; k++) {
      sig += Math.sin(2 * Math.PI * freqs[k] * t) * (1 / (k + 1.2));
    }
    const out = sig * env * amp;
    left[start + i] += out * 0.95;
    right[start + i] += out * 1.05;
  }
}

async function probeDuration(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  return Number(Number(stdout.trim()).toFixed(3));
}

export async function buildVoxRabiiyatAudio(): Promise<{
  masterWav: string;
  manifestPath: string;
  durationSec: number;
}> {
  fs.mkdirSync(VOX_RAB_AUDIO_DIR, { recursive: true });
  const totalSamples = Math.floor(VOX_RAB_DURATION_SEC * SR);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);
  const rng = createRng(0x52414232);

  // Beat scale: D Hijaz / Iraqi Maqam flavor (D3, Eb3, F#3, G3, A3, Bb3, D4)
  const scale = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 293.66];
  const stepSec = 60 / 112 / 2; // 112 BPM eighth-note grid (~0.268s)

  // Warm low drone + rhythmic Vox editorial ostinato (drops to DRAMATIC SILENCE 23.5–25.0s!)
  for (let i = 0; i < totalSamples; i++) {
    const t = i / SR;
    // Complete hushed silence drop right before verse 2b ("على ذمة لم تقض")
    let gate = 1.0;
    if (t >= 23.2 && t < 23.6) gate = 1 - (t - 23.2) / 0.4;
    else if (t >= 23.6 && t < 24.95) gate = 0.04;
    else if (t >= 24.95 && t < 25.15) gate = (t - 24.95) / 0.2;
    else if (t > 38.8) gate = Math.max(0.0, (40.0 - t) / 1.2);

    const drone =
      (Math.sin(2 * Math.PI * 73.42 * t) * 0.055 +
        Math.sin(2 * Math.PI * 110.0 * t) * 0.025 * (0.7 + 0.3 * Math.sin(2 * Math.PI * 0.25 * t))) *
      gate;
    // Subtle vinyl/paper room tone
    const dust = (rng() * 2 - 1) * 0.0025 * gate;
    left[i] += drone + dust;
    right[i] += drone + dust;
  }

  // Rhythmic Oud ostinato pattern
  const pattern = [0, -1, 4, 2, 1, -1, 0, 3, 0, -1, 4, 5, 4, 2, 1, -1];
  for (let s = 0; ; s++) {
    const t = s * stepSec;
    if (t >= 39.2) break;
    // Mute groove during dramatic breath freeze (23.3–25.0s) & soften during hook/outro
    if (t >= 23.3 && t < 25.0) continue;
    const isOutro = t >= 34.0;
    const noteIdx = pattern[s % pattern.length];
    if (noteIdx >= 0 && (!isOutro || s % 4 === 0)) {
      const freq = scale[noteIdx];
      const amp = t < 4.85 ? 0.07 : t >= 25.0 && t < 33.8 ? 0.12 : isOutro ? 0.065 : 0.095;
      addOudPluck(left, right, t, freq, amp, 0.55, s % 2 === 0 ? -0.25 : 0.25);
    }
    // Crisp editorial clockwork ticks (stronger in Beats 2 & 3: days/time/crooked era!)
    if ((t >= 4.85 && t < 17.85) || (t >= 25.0 && t < 33.5)) {
      if (s % 2 === 0) {
        addTick(left, right, t, t >= 11.45 && t < 17.85 ? 0.055 : 0.032, s % 4 === 0);
      }
    }
    // Daf frame-drum pulse
    if (t >= 4.85 && t < 23.2) {
      if (s % 8 === 0) addDafHit(left, right, t, 0.24, true);
      if (s % 8 === 4 || s % 8 === 6) addDafHit(left, right, t, 0.11, false);
    } else if (t >= 25.0 && t < 33.8) {
      if (s % 8 === 0) addDafHit(left, right, t, 0.30, true);
      if (s % 8 === 3 || s % 8 === 6) addDafHit(left, right, t, 0.14, false);
    }
  }

  // Exact cut-synced Vox paper-collage Foley (12 shot boundaries + headline stamps!)
  const cuts: Array<{ t: number; dir: 1 | -1; impact: number }> = [
    { t: 0.05, dir: 1, impact: 0.35 },
    { t: 2.45, dir: -1, impact: 0.28 },
    { t: 4.85, dir: 1, impact: 0.34 },
    { t: 8.15, dir: -1, impact: 0.26 },
    { t: 11.45, dir: 1, impact: 0.34 },
    { t: 14.65, dir: -1, impact: 0.28 },
    { t: 17.85, dir: 1, impact: 0.30 },
    { t: 21.4, dir: -1, impact: 0.18 },
    { t: 24.95, dir: 1, impact: 0.42 }, // Climax re-entry hit!
    { t: 29.4, dir: -1, impact: 0.34 }, // Payoff halo reveal!
    { t: 33.8, dir: 1, impact: 0.28 },
    { t: 36.9, dir: -1, impact: 0.24 },
  ];
  for (const c of cuts) {
    if (c.t > 0.2) addWhipWhoosh(left, right, c.t, c.impact * 0.65, rng, c.dir);
    addPaperSnap(left, right, c.t + 0.03, c.impact * 0.72, rng, c.dir * 0.2);
    if (c.t === 24.95 || c.t === 4.85 || c.t === 11.45) {
      addDafHit(left, right, c.t, 0.40, true);
    }
  }

  // Subtle headline banner slap accents shortly after each beat opens
  for (const ht of [0.28, 5.12, 11.72, 18.12, 25.25, 34.08]) {
    addPaperSnap(left, right, ht, 0.22, rng, -0.3);
  }

  // Climax golden shimmer chord at "والعهد أطول"
  addClimaxSwell(left, right, 25.0, 4.5, 0.11);
  addClimaxSwell(left, right, 29.4, 4.6, 0.14);
  addClimaxSwell(left, right, 36.9, 3.0, 0.08);

  const bedPath = path.join(VOX_RAB_AUDIO_DIR, 'bed_vox.wav');
  writeWavStereo(bedPath, left, right);

  // Reuse the 6 already-synthesized real Gemini Charon Arabic VO clips
  const voSpecs = [
    { id: 'vo_hook', text: 'رَبِيعِيَّات... لُغْزٌ مِنْ بَيْتَيْن.', startSec: 0.45 },
    { id: 'vo_l1a', text: 'لَهَا فِي حَشَا الأَيَّامِ... غُرْمٌ مُؤَجَّلٌ،', startSec: 4.95 },
    { id: 'vo_l1b', text: 'يُطَالِبُهُ مَنْ غَابَ... وَالدَّهْرُ أَحْوَلُ.', startSec: 11.56 },
    { id: 'vo_l2a', text: 'تَلُوذُ بِهَا الأَنْفَاسُ... وَهْيَ رَهِينَةٌ،', startSec: 18.2 },
    { id: 'vo_l2b', text: 'عَلَى ذِمَّةٍ لَمْ تُقْضَ... وَالعَهْدُ أَطْوَلُ.', startSec: 25.35 },
    { id: 'vo_cta', text: 'مَا هِيَ؟ اُكْتُبْ تَخْمِينَكَ فِي التَّعْلِيقَاتِ.', startSec: 34.4 },
  ];

  const manifestSegs = [];
  const ffmpegInputs: string[] = ['-i', bedPath];
  const filterParts: string[] = [];
  const voLabels: string[] = [];

  for (let i = 0; i < voSpecs.length; i++) {
    const spec = voSpecs[i];
    const wav = path.join(SOURCE_VO_DIR, `${spec.id}_trim.wav`);
    const dur = await probeDuration(wav);
    manifestSegs.push({
      id: spec.id,
      text: spec.text,
      startSec: spec.startSec,
      durationSec: dur,
      endSec: Number((spec.startSec + dur).toFixed(3)),
    });
    const delayMs = Math.round(spec.startSec * 1000);
    ffmpegInputs.push('-i', wav);
    filterParts.push(`[${i + 1}:a]adelay=${delayMs}|${delayMs},volume=1.28,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[v${i}]`);
    voLabels.push(`[v${i}]`);
  }

  // Per vox-director gotcha: apad the narration track to full duration so sidechaincompress never truncates!
  filterParts.push(
    `${voLabels.join('')}amix=inputs=${voLabels.length}:normalize=0:dropout_transition=0,apad=whole_dur=${VOX_RAB_DURATION_SEC},aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asplit=2[vo_sc][vo_mix]`,
  );
  filterParts.push(
    `[0:a]volume=0.82,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[bgm_pre]`,
  );
  filterParts.push(
    `[bgm_pre][vo_sc]sidechaincompress=threshold=0.04:ratio=5:attack=18:release=260:makeup=1.0[bgm_duck]`,
  );
  filterParts.push(
    `[bgm_duck][vo_mix]amix=inputs=2:normalize=0:dropout_transition=0,loudnorm=I=-14.0:TP=-1.2:LRA=11,atrim=0:${VOX_RAB_DURATION_SEC}[out]`,
  );

  const masterWav = path.join(VOX_RAB_AUDIO_DIR, 'master_vox.wav');
  await execFileAsync('ffmpeg', [
    '-y',
    ...ffmpegInputs,
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[out]',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-c:a',
    'pcm_s16le',
    masterWav,
  ]);

  const manifestPath = path.join(VOX_RAB_AUDIO_DIR, 'manifest.json');
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        masterWav: 'audio/rabiiyat-vox/master_vox.wav',
        durationSec: VOX_RAB_DURATION_SEC,
        segments: manifestSegs,
      },
      null,
      2,
    ),
  );

  return { masterWav, manifestPath, durationSec: VOX_RAB_DURATION_SEC };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildVoxRabiiyatAudio()
    .then((res) => console.log('VOX Rabiiyat audio built:', res))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
