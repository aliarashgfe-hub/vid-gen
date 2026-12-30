import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_DIR, execFileAsync } from '../config.ts';

const SAMPLE_RATE = 48000;
export const REMOTION_DURATION_SEC = 19.6;

function writeStereoWav(filePath: string, left: Float32Array, right: Float32Array): void {
  const numSamples = left.length;
  const dataBytes = numSamples * 4;
  const buffer = Buffer.alloc(44 + dataBytes);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  fs.writeFileSync(filePath, buffer);
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deep cinematic string/organ chord with warm slow vibrato and stereo spread */
function addCinemaPad(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  durSec: number,
  freqs: number[],
  gain: number,
  attackSec = 1.2,
  releaseSec = 1.6,
): void {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(left.length, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const len = endIdx - startIdx;
  if (len <= 0) return;

  for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
    const baseF = freqs[fIdx];
    const pan = freqs.length === 1 ? 0 : (fIdx / (freqs.length - 1)) * 0.8 - 0.4;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    let p1 = (fIdx * 1.13) % (Math.PI * 2);
    let p2 = (fIdx * 2.41) % (Math.PI * 2);
    let p3 = (fIdx * 0.77) % (Math.PI * 2);

    for (let i = 0; i < len; i++) {
      const t = i / SAMPLE_RATE;
      const env =
        Math.min(1, t / attackSec) ** 1.3 *
        Math.min(1, Math.max(0, (durSec - t) / releaseSec)) ** 1.2;
      const vib = 1 + Math.sin(2 * Math.PI * 4.2 * t + fIdx * 0.9) * 0.002;
      p1 += (2 * Math.PI * baseF * vib) / SAMPLE_RATE;
      p2 += (2 * Math.PI * baseF * 1.003 * vib) / SAMPLE_RATE;
      p3 += (2 * Math.PI * baseF * 0.997 * vib) / SAMPLE_RATE;

      const s =
        (Math.sin(p1) * 0.34 + Math.sin(p2) * 0.24 + Math.sin(p3) * 0.24) +
        Math.sin(p1 * 2) * 0.10 +
        Math.sin(p1 * 3) * 0.03;
      const out = s * env * (gain / Math.sqrt(freqs.length));
      left[startIdx + i] += out * panL;
      right[startIdx + i] += out * panR;
    }
  }
}

/** Sparse resonant cathedral Oud note */
function addCathedralOud(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  freqHz: number,
  gain: number,
  durSec: number,
  pan: number,
  rng: () => number,
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const length = Math.min(Math.floor(durSec * SAMPLE_RATE), left.length - startIdx);
  if (length <= 0 || startIdx < 0) return;

  const period = Math.max(8, Math.round(SAMPLE_RATE / freqHz));
  const ring = new Float32Array(period);
  let prev = 0;
  for (let i = 0; i < period; i++) {
    prev = 0.72 * prev + 0.28 * (rng() * 2 - 1);
    ring[i] = prev;
  }
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  let ptr = 0;
  let last = 0;
  for (let i = 0; i < length; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const f = 0.9975 * (0.48 * curr + 0.42 * next + 0.1 * last);
    ring[ptr] = f;
    last = f;
    ptr = (ptr + 1) % period;
    const env = Math.min(1, i / 180) * Math.exp((-i / SAMPLE_RATE) * 0.85);
    const val = curr * env * gain;
    left[startIdx + i] += val * panL;
    right[startIdx + i] += val * panR;
  }
}

/** Delicate shimmering crystalline glass bell chime on scene transitions */
function addGlassChime(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  freqHz: number,
  gain: number,
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(2.4 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const s =
      (Math.sin(2 * Math.PI * freqHz * t) * Math.exp(-t * 1.9) * 0.65 +
        Math.sin(2 * Math.PI * freqHz * 2.002 * t) * Math.exp(-t * 3.1) * 0.22 +
        Math.sin(2 * Math.PI * freqHz * 3.005 * t) * Math.exp(-t * 4.5) * 0.08) *
      Math.min(1, t / 0.015) *
      gain;
    left[startIdx + i] += s * 0.94;
    right[startIdx + i] += s;
  }
}

/** Deep velvet cinematic low swell on eclipse/horizon reveal */
function addLowSwell(left: Float32Array, right: Float32Array, startSec: number, gain: number): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(1.8 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = 82 * Math.exp(-t * 1.4) + 38;
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.06) * Math.exp(-t * 2.4);
    const v = Math.sin(phase) * env * gain;
    left[startIdx + i] += v;
    right[startIdx + i] += v;
  }
}

/**
 * Generates an atmospheric, museum-grade luxury cinema score for the Remotion
 * Obsidian & Burnished Gold edition (19.6s, 48kHz stereo), ducked seamlessly
 * beneath the 4 real Gemini Arabic voiceover clips (Charon, ar-SA).
 */
export async function buildRemotionMasterAudio(): Promise<string> {
  const dir = path.join(AUDIO_DIR, 'camel-poem');
  const numSamples = Math.floor(REMOTION_DURATION_SEC * SAMPLE_RATE);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const rng = createRng(994422);

  // 1. Luxury Orchestral Harmony — D Nahawand -> luminous D suspended/major resolve
  addCinemaPad(left, right, 0.0, 5.4, [36.71, 73.42, 146.83, 220.0], 0.30, 0.8, 1.5); // Deep D1/D2/A3
  addCinemaPad(left, right, 4.3, 5.4, [55.0, 110.0, 164.81, 261.63], 0.28, 1.1, 1.5); // A minor celestial astrolabe
  addCinemaPad(left, right, 8.6, 5.2, [48.99, 98.0, 146.83, 233.08, 293.66], 0.29, 1.1, 1.5); // G min9 sanctuary stillness
  addCinemaPad(left, right, 12.8, 4.6, [58.27, 116.54, 174.61, 220.0, 293.66], 0.33, 0.9, 1.3); // Bb maj7 solar eclipse bloom!
  addCinemaPad(left, right, 16.3, 3.3, [36.71, 73.42, 146.83, 220.0, 293.66, 369.99], 0.36, 0.6, 1.6); // Radiant D maj monograph resolve

  // 2. Sparse Cathedral Oud Phrases (deliberate, poetic, majestic)
  const oudNotes: Array<[number, number, number, number]> = [
    [0.15, 293.66, 0.28, -0.25],
    [1.40, 329.63, 0.24, 0.2],
    [2.75, 349.23, 0.24, -0.15],
    [3.85, 293.66, 0.22, 0.15],

    [5.05, 440.0, 0.26, 0.22],
    [6.35, 392.0, 0.23, -0.22],
    [7.55, 329.63, 0.22, 0.18],

    [9.45, 293.66, 0.22, -0.28],
    [10.85, 349.23, 0.23, 0.28],
    [12.05, 440.0, 0.24, -0.12],

    [13.65, 587.33, 0.26, 0.22],
    [14.95, 523.25, 0.24, -0.2],
    [15.95, 440.0, 0.24, 0.12],

    [16.85, 587.33, 0.28, 0.0],
    [17.65, 440.0, 0.23, -0.2],
    [18.25, 369.99, 0.22, 0.2],
  ];
  for (const [t, f, g, p] of oudNotes) {
    addCathedralOud(left, right, t, f, g, 3.0, p, rng);
  }

  // 3. Crystalline glass transition chimes + Eclipse sub swell
  addGlassChime(left, right, 0.04, 587.33, 0.16);
  addGlassChime(left, right, 4.65, 880.0, 0.15);
  addGlassChime(left, right, 8.95, 698.46, 0.15);
  addLowSwell(left, right, 13.15, 0.34);
  addGlassChime(left, right, 13.15, 1174.66, 0.17);
  addLowSwell(left, right, 16.65, 0.30);
  addGlassChime(left, right, 16.65, 587.33, 0.19);
  addGlassChime(left, right, 16.78, 880.0, 0.14);

  const rawPath = path.join(dir, 'remotion_score_raw.wav');
  const polishedPath = path.join(dir, 'remotion_score_polished.wav');
  writeStereoWav(rawPath, left, right);

  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawPath,
    '-af',
    'lowpass=f=7600,aecho=0.78:0.62:140|290|460:0.22|0.15|0.10,afade=t=in:st=0:d=0.35,afade=t=out:st=18.0:d=1.6',
    '-ar',
    '48000',
    '-ac',
    '2',
    polishedPath,
  ]);

  const vo1 = path.join(dir, 'vo_1_trim.wav'); // 4.16s -> 0.25..4.41
  const vo2 = path.join(dir, 'vo_2_trim.wav'); // 4.03s -> 4.90..8.93
  const vo3 = path.join(dir, 'vo_3_trim.wav'); // 3.94s -> 9.20..13.14
  const vo4 = path.join(dir, 'vo_4_trim.wav'); // 3.42s -> 13.35..16.77
  const masterPath = path.join(dir, 'master_audio_remotion.wav');

  const filterComplex = [
    '[1:a]aresample=48000,adelay=250|250[v1]',
    '[2:a]aresample=48000,adelay=4900|4900[v2]',
    '[3:a]aresample=48000,adelay=9200|9200[v3]',
    '[4:a]aresample=48000,adelay=13350|13350[v4]',
    '[v1][v2][v3][v4]amix=inputs=4:duration=longest:dropout_transition=0:normalize=0,' +
      'highpass=f=85,equalizer=f=3000:t=q:w=1.3:g=2.6,equalizer=f=165:t=q:w=1.1:g=2.4,' +
      'aecho=0.82:0.38:55|110:0.14|0.08,pan=stereo|c0=c0|c1=c0,apad=whole_dur=19.6,' +
      'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.42,asplit=2[vo_sc][vo_out]',
    '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.88[mus_in]',
    '[mus_in][vo_sc]sidechaincompress=threshold=0.028:ratio=4.6:attack=130:release=480:makeup=1.0[mus_duck]',
    '[mus_duck][vo_out]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=11[master]',
  ].join(';');

  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    polishedPath,
    '-i',
    vo1,
    '-i',
    vo2,
    '-i',
    vo3,
    '-i',
    vo4,
    '-filter_complex',
    filterComplex,
    '-map',
    '[master]',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-t',
    String(REMOTION_DURATION_SEC),
    masterPath,
  ]);

  return masterPath;
}
