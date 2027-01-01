import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const AUDIO_DIR = path.resolve(process.cwd(), 'public', 'audio');

const SAMPLE_RATE = 48000;
export const NAJDA_DURATION_SEC = 24.4;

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

/** Soft nocturnal chamber pad — calm, mysterious, supportive beneath poetry */
function addNocturnalPad(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  durSec: number,
  freqs: number[],
  gain: number,
  attackSec = 1.4,
  releaseSec = 1.8,
): void {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(left.length, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const len = endIdx - startIdx;
  if (len <= 0) return;

  for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
    const baseF = freqs[fIdx];
    const pan = freqs.length === 1 ? 0 : (fIdx / (freqs.length - 1)) * 0.72 - 0.36;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    let p1 = (fIdx * 1.17) % (Math.PI * 2);
    let p2 = (fIdx * 2.31) % (Math.PI * 2);

    for (let i = 0; i < len; i++) {
      const t = i / SAMPLE_RATE;
      const env =
        Math.min(1, t / attackSec) ** 1.35 *
        Math.min(1, Math.max(0, (durSec - t) / releaseSec)) ** 1.25;
      const vib = 1 + Math.sin(2 * Math.PI * 3.6 * t + fIdx * 0.8) * 0.0018;
      p1 += (2 * Math.PI * baseF * vib) / SAMPLE_RATE;
      p2 += (2 * Math.PI * baseF * 1.0025 * vib) / SAMPLE_RATE;
      const s = Math.sin(p1) * 0.56 + Math.sin(p2) * 0.34 + Math.sin(p1 * 2) * 0.07;
      const out = s * env * (gain / Math.sqrt(freqs.length));
      left[startIdx + i] += out * panL;
      right[startIdx + i] += out * panR;
    }
  }
}

/** Sparse meditative Karplus-Strong oud note */
function addOudNote(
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
    prev = 0.74 * prev + 0.26 * (rng() * 2 - 1);
    ring[i] = prev;
  }
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  let ptr = 0;
  let last = 0;
  for (let i = 0; i < length; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const f = 0.9972 * (0.48 * curr + 0.42 * next + 0.1 * last);
    ring[ptr] = f;
    last = f;
    ptr = (ptr + 1) % period;
    const env = Math.min(1, i / 220) * Math.exp((-i / SAMPLE_RATE) * 0.88);
    const val = curr * env * gain;
    left[startIdx + i] += val * panL;
    right[startIdx + i] += val * panR;
  }
}

/** Soft resonant brass bell chime strictly at structural scene transitions */
function addBrassBell(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  freqHz: number,
  gain: number,
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(2.6 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const s =
      (Math.sin(2 * Math.PI * freqHz * t) * Math.exp(-t * 1.8) * 0.68 +
        Math.sin(2 * Math.PI * freqHz * 2.0015 * t) * Math.exp(-t * 3.0) * 0.2 +
        Math.sin(2 * Math.PI * freqHz * 3.004 * t) * Math.exp(-t * 4.6) * 0.06) *
      Math.min(1, t / 0.018) *
      gain;
    left[startIdx + i] += s * 0.95;
    right[startIdx + i] += s;
  }
}

/** Subtle velvet low pulse on mystery turn (Scene 04) & finale reveal (Scene 06) */
function addVelvetPulse(left: Float32Array, right: Float32Array, startSec: number, gain: number): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(1.9 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = 76 * Math.exp(-t * 1.5) + 38;
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.08) * Math.exp(-t * 2.2);
    const v = Math.sin(phase) * env * gain;
    left[startIdx + i] += v;
    right[startIdx + i] += v;
  }
}

/**
 * Builds the 24.4s nocturnal editorial master audio track for the Najda poetic riddle:
 *   Sound Hierarchy (Section 5.2):
 *     1. Voice (real Gemini Charon Arabic recitation of the 4 hemistichs)
 *     2. Music (D Nahawand nocturnal pad + sparse contemplative Oud — sidechain ducked)
 *     3. Subtle Brass Transition Chimes (never stacked or gimmicky)
 *     4. Quiet warm echo tail / room ambience
 */
export async function buildNajdaMasterAudio(): Promise<string> {
  const voDir = path.join(AUDIO_DIR, 'camel-poem');
  const outDir = path.join(AUDIO_DIR, 'najda');
  fs.mkdirSync(outDir, { recursive: true });

  const numSamples = Math.floor(NAJDA_DURATION_SEC * SAMPLE_RATE);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const rng = createRng(202701);

  // Harmonic bed aligned to our 6 storyboard scenes (D Nahawand -> open D sus2 mystery resolve)
  addNocturnalPad(left, right, 0.0, 3.2, [73.42, 110.0, 146.83], 0.24, 0.7, 1.2); // 01 Hook
  addNocturnalPad(left, right, 2.3, 5.2, [73.42, 146.83, 174.61, 220.0], 0.26, 1.2, 1.5); // 02 Dm
  addNocturnalPad(left, right, 6.8, 5.3, [55.0, 110.0, 164.81, 261.63], 0.24, 1.2, 1.5); // 03 Am
  addNocturnalPad(left, right, 11.4, 5.2, [48.99, 98.0, 146.83, 233.08], 0.26, 1.2, 1.5); // 04 Gm (Sanctuary stillness)
  addNocturnalPad(left, right, 15.8, 4.8, [58.27, 116.54, 174.61, 220.0], 0.28, 1.1, 1.5); // 05 Bbmaj7
  addNocturnalPad(left, right, 19.7, 4.7, [36.71, 73.42, 146.83, 164.81, 220.0, 293.66], 0.30, 0.8, 1.8); // 06 Dsus2 open question!

  // Contemplative sparse oud notes (leaving space for Arabic recitation)
  const oudNotes: Array<[number, number, number, number]> = [
    [0.3, 293.66, 0.23, -0.22],
    [1.4, 329.63, 0.19, 0.18],
    [3.1, 349.23, 0.18, -0.18],
    [5.6, 293.66, 0.17, 0.18],
    [7.6, 440.0, 0.19, 0.22],
    [9.9, 392.0, 0.17, -0.2],
    [12.3, 293.66, 0.18, -0.24],
    [14.4, 349.23, 0.19, 0.24],
    [16.8, 440.0, 0.2, 0.2],
    [18.6, 392.0, 0.18, -0.18],
    [20.4, 587.33, 0.24, 0.0],
    [21.6, 440.0, 0.21, -0.2],
    [22.7, 329.63, 0.19, 0.2],
  ];
  for (const [t, f, g, p] of oudNotes) {
    addOudNote(left, right, t, f, g, 3.2, p, rng);
  }

  // Soft brass cues at major structural scene turns ONLY (zero audio clutter)
  addBrassBell(left, right, 0.12, 587.33, 0.14); // Opening hook lantern
  addBrassBell(left, right, 2.5, 440.0, 0.11); // Scene 02 entry
  addBrassBell(left, right, 7.0, 523.25, 0.1); // Scene 03 beacon call
  addVelvetPulse(left, right, 11.55, 0.26); // Scene 04 entering the sanctuary belly
  addBrassBell(left, right, 11.55, 698.46, 0.12);
  addBrassBell(left, right, 16.0, 587.33, 0.11); // Scene 05 hourglass
  addVelvetPulse(left, right, 20.0, 0.28); // Scene 06 open riddle question
  addBrassBell(left, right, 20.0, 587.33, 0.16);
  addBrassBell(left, right, 20.22, 880.0, 0.12);

  const rawPath = path.join(outDir, 'score_raw.wav');
  const polishedPath = path.join(outDir, 'score_polished.wav');
  writeStereoWav(rawPath, left, right);

  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawPath,
    '-af',
    'lowpass=f=6800,aecho=0.76:0.6:160|340:0.20|0.12,afade=t=in:st=0:d=0.45,afade=t=out:st=22.4:d=2.0',
    '-ar',
    '48000',
    '-ac',
    '2',
    polishedPath,
  ]);

  const vo1 = path.join(voDir, 'vo_1_trim.wav'); // 4.16s -> 2.65s..6.81s
  const vo2 = path.join(voDir, 'vo_2_trim.wav'); // 4.03s -> 7.25s..11.28s
  const vo3 = path.join(voDir, 'vo_3_trim.wav'); // 3.94s -> 11.85s..15.79s
  const vo4 = path.join(voDir, 'vo_4_trim.wav'); // 3.42s -> 16.20s..19.62s
  const masterPath = path.join(outDir, 'master_najda.wav');

  const filterComplex = [
    '[1:a]aresample=48000,adelay=2650|2650[v1]',
    '[2:a]aresample=48000,adelay=7250|7250[v2]',
    '[3:a]aresample=48000,adelay=11850|11850[v3]',
    '[4:a]aresample=48000,adelay=16200|16200[v4]',
    '[v1][v2][v3][v4]amix=inputs=4:duration=longest:dropout_transition=0:normalize=0,' +
      'highpass=f=85,equalizer=f=2900:t=q:w=1.3:g=2.4,equalizer=f=160:t=q:w=1.1:g=2.2,' +
      'aecho=0.82:0.35:60|120:0.12|0.07,pan=stereo|c0=c0|c1=c0,apad=whole_dur=24.4,' +
      'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.45,asplit=2[vo_sc][vo_out]',
    '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.85[mus_in]',
    '[mus_in][vo_sc]sidechaincompress=threshold=0.026:ratio=5.0:attack=120:release=520:makeup=1.0[mus_duck]',
    '[mus_duck][vo_out]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=10[master]',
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
    String(NAJDA_DURATION_SEC),
    masterPath,
  ]);

  return masterPath;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildNajdaMasterAudio()
    .then((p) => console.log('NAJDA AUDIO READY:', p))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
