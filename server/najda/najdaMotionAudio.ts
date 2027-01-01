import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const AUDIO_DIR = path.resolve(process.cwd(), 'public', 'audio');
const SAMPLE_RATE = 48000;
export const MG_DURATION_SEC = 23.6;

function writeStereoWav(filePath: string, left: Float32Array, right: Float32Array): void {
  const numSamples = left.length;
  const dataBytes = numSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), off);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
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

/** Crisp minimalist bass/pad bed */
function addPad(
  L: Float32Array,
  R: Float32Array,
  startSec: number,
  durSec: number,
  freqs: number[],
  gain: number,
) {
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const s1 = Math.min(L.length, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const len = s1 - s0;
  if (len <= 0) return;
  for (let fi = 0; fi < freqs.length; fi++) {
    const f = freqs[fi];
    const pan = freqs.length === 1 ? 0 : (fi / (freqs.length - 1)) * 0.6 - 0.3;
    const pL = Math.cos(((pan + 1) * Math.PI) / 4);
    const pR = Math.sin(((pan + 1) * Math.PI) / 4);
    let ph1 = fi * 0.9;
    let ph2 = fi * 2.1;
    for (let i = 0; i < len; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.45) ** 1.2 * Math.min(1, (durSec - t) / 0.9) ** 1.1;
      ph1 += (2 * Math.PI * f) / SAMPLE_RATE;
      ph2 += (2 * Math.PI * f * 1.002) / SAMPLE_RATE;
      const s = (Math.sin(ph1) * 0.6 + Math.sin(ph2) * 0.35 + Math.sin(ph1 * 2) * 0.05) * env * (gain / Math.sqrt(freqs.length));
      L[s0 + i] += s * pL;
      R[s0 + i] += s * pR;
    }
  }
}

/** Crisp editorial graphic wipe whoosh synced to clip-path shutter transitions */
function addShutterWhoosh(L: Float32Array, R: Float32Array, atSec: number, durSec: number, gain: number, rng: () => number) {
  const s0 = Math.max(0, Math.floor(atSec * SAMPLE_RATE));
  const len = Math.min(Math.floor(durSec * SAMPLE_RATE), L.length - s0);
  let lp = 0;
  let hp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / durSec / SAMPLE_RATE;
    const env = Math.sin(t * Math.PI) ** 1.6;
    const n = rng() * 2 - 1;
    const alpha = 0.06 + t * 0.28;
    lp += alpha * (n - lp);
    hp = lp - 0.65 * hp;
    const pan = -0.35 + t * 0.7;
    const val = hp * env * gain;
    L[s0 + i] += val * Math.cos(((pan + 1) * Math.PI) / 4);
    R[s0 + i] += val * Math.sin(((pan + 1) * Math.PI) / 4);
  }
}

/** Precision mechanical tick synced to Scene 05 SVG chronometer */
function addClockTick(L: Float32Array, R: Float32Array, atSec: number, gain: number, high: boolean) {
  const s0 = Math.max(0, Math.floor(atSec * SAMPLE_RATE));
  const len = Math.min(Math.floor(0.06 * SAMPLE_RATE), L.length - s0);
  const f = high ? 2450 : 1920;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 95) * gain;
    L[s0 + i] += s * 0.9;
    R[s0 + i] += s;
  }
}

/** Subtle geometric accent ping on hero kinetic words */
function addAccentPing(L: Float32Array, R: Float32Array, atSec: number, freq: number, gain: number) {
  const s0 = Math.max(0, Math.floor(atSec * SAMPLE_RATE));
  const len = Math.min(Math.floor(0.95 * SAMPLE_RATE), L.length - s0);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const s = (Math.sin(2 * Math.PI * freq * t) * 0.72 + Math.sin(2 * Math.PI * freq * 2.0 * t) * 0.18) * Math.min(1, t / 0.008) * Math.exp(-t * 3.8) * gain;
    L[s0 + i] += s;
    R[s0 + i] += s;
  }
}

/** Low kinetic thud on monumental lock-ins (Hook, Squeeze "ضيق", "المستحيل", "ما هي؟") */
function addKineticThud(L: Float32Array, R: Float32Array, atSec: number, gain: number) {
  const s0 = Math.max(0, Math.floor(atSec * SAMPLE_RATE));
  const len = Math.min(Math.floor(0.45 * SAMPLE_RATE), L.length - s0);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = 115 * Math.exp(-t * 11) + 46;
    ph += (2 * Math.PI * f) / SAMPLE_RATE;
    const s = Math.sin(ph) * Math.min(1, t / 0.006) * Math.exp(-t * 8.5) * gain;
    L[s0 + i] += s;
    R[s0 + i] += s;
  }
}

/** Minimalist rhythmic marimba/pulse notes keeping motion momentum crisp */
function addPulseBass(L: Float32Array, R: Float32Array, atSec: number, freq: number, gain: number) {
  const s0 = Math.max(0, Math.floor(atSec * SAMPLE_RATE));
  const len = Math.min(Math.floor(0.42 * SAMPLE_RATE), L.length - s0);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const s = Math.sin(2 * Math.PI * freq * t) * Math.min(1, t / 0.012) * Math.exp(-t * 6.5) * gain;
    L[s0 + i] += s;
    R[s0 + i] += s;
  }
}

export async function buildNajdaMotionAudio(): Promise<string> {
  const voDir = path.join(AUDIO_DIR, 'camel-poem');
  const outDir = path.join(AUDIO_DIR, 'najda-mg');
  fs.mkdirSync(outDir, { recursive: true });

  const n = Math.floor(MG_DURATION_SEC * SAMPLE_RATE);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = createRng(40491);

  // Harmonic editorial score (crisp D minor -> A minor -> G minor -> Bbmaj7 -> Dsus2 question)
  addPad(L, R, 0.0, 2.7, [73.42, 110.0, 146.83], 0.24);
  addPad(L, R, 2.3, 4.7, [73.42, 146.83, 174.61], 0.22);
  addPad(L, R, 6.7, 4.7, [55.0, 110.0, 164.81], 0.22);
  addPad(L, R, 11.1, 4.7, [48.99, 98.0, 146.83], 0.20);
  addPad(L, R, 15.5, 4.0, [58.27, 116.54, 174.61, 220.0], 0.24);
  addPad(L, R, 19.2, 4.4, [36.71, 73.42, 146.83, 164.81, 220.0], 0.28);

  // Gentle pulse rhythm (100 BPM = 0.6s beat, drops silent in Scene 04 "هادئاً"!)
  for (let beat = 0; beat < 38; beat++) {
    const t = beat * 0.6;
    if (t > 13.8 && t < 15.5) continue; // Stillness restraint on "هادئاً"!
    const f = t < 6.8 ? 73.42 : t < 11.2 ? 82.41 : t < 15.6 ? 65.41 : t < 19.3 ? 58.27 : 73.42;
    addPulseBass(L, R, t, f, beat % 2 === 0 ? 0.16 : 0.09);
  }

  // Exact shutter transition whooshes synced to clip-path wipes!
  addShutterWhoosh(L, R, 2.26, 0.34, 0.22, rng);
  addShutterWhoosh(L, R, 6.66, 0.34, 0.22, rng);
  addShutterWhoosh(L, R, 11.06, 0.34, 0.20, rng);
  addShutterWhoosh(L, R, 15.46, 0.34, 0.22, rng);
  addShutterWhoosh(L, R, 19.16, 0.34, 0.24, rng);

  // Kinetic lock-in thuds & accent pings synced to exact word cues
  addKineticThud(L, R, 0.14, 0.24); // لُغزٌ
  addAccentPing(L, R, 0.52, 587.33, 0.12); // بَيتَين
  addAccentPing(L, R, 2.60, 440.0, 0.09); // ومطلوبةٌ
  addKineticThud(L, R, 4.45, 0.26); // ضيق (walls squeeze!)
  addAccentPing(L, R, 7.00, 659.25, 0.11); // ينادي (sonar rings!)
  addAccentPing(L, R, 9.75, 587.33, 0.11); // السبيل (meridian line!)
  addAccentPing(L, R, 11.92, 523.25, 0.10); // جوفها (shells open!)
  addAccentPing(L, R, 13.35, 392.0, 0.10); // ثوى (dot rests!)
  addKineticThud(L, R, 16.32, 0.22); // الحظّ
  addKineticThud(L, R, 17.92, 0.26); // المستحيل (vermilion strip!)
  addKineticThud(L, R, 20.15, 0.24); // ما هي؟
  addAccentPing(L, R, 20.15, 880.0, 0.12);
  addAccentPing(L, R, 20.32, 587.33, 0.10);

  // Precision chronometer ticks strictly synced to Scene 05 SVG hand (2.5 Hz = every 0.4s!)
  for (let k = 0; k < 9; k++) {
    addClockTick(L, R, 15.6 + k * 0.4, 0.16, k % 2 === 0);
  }

  const rawPath = path.join(outDir, 'score_raw.wav');
  const polishedPath = path.join(outDir, 'score_polished.wav');
  writeStereoWav(rawPath, L, R);

  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawPath,
    '-af',
    'lowpass=f=8200,aecho=0.80:0.42:95|190:0.14|0.08,afade=t=in:st=0:d=0.18,afade=t=out:st=21.8:d=1.8',
    '-ar',
    '48000',
    '-ac',
    '2',
    polishedPath,
  ]);

  const vo1 = path.join(voDir, 'vo_1_trim.wav'); // @ 2.60s
  const vo2 = path.join(voDir, 'vo_2_trim.wav'); // @ 7.00s
  const vo3 = path.join(voDir, 'vo_3_trim.wav'); // @ 11.40s
  const vo4 = path.join(voDir, 'vo_4_trim.wav'); // @ 15.80s
  const masterPath = path.join(outDir, 'master_najda_mg.wav');

  const fc = [
    '[1:a]aresample=48000,adelay=2600|2600[v1]',
    '[2:a]aresample=48000,adelay=7000|7000[v2]',
    '[3:a]aresample=48000,adelay=11400|11400[v3]',
    '[4:a]aresample=48000,adelay=15800|15800[v4]',
    '[v1][v2][v3][v4]amix=inputs=4:duration=longest:dropout_transition=0:normalize=0,' +
      'highpass=f=85,equalizer=f=2950:t=q:w=1.2:g=2.8,equalizer=f=160:t=q:w=1.1:g=2.2,' +
      'aecho=0.84:0.32:50|95:0.10|0.05,pan=stereo|c0=c0|c1=c0,apad=whole_dur=23.6,' +
      'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.48,asplit=2[vo_sc][vo_out]',
    '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.82[mus_in]',
    '[mus_in][vo_sc]sidechaincompress=threshold=0.025:ratio=5.2:attack=90:release=420:makeup=1.0[mus_duck]',
    '[mus_duck][vo_out]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14.5:TP=-1.2:LRA=10[master]',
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
    fc,
    '-map',
    '[master]',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-t',
    String(MG_DURATION_SEC),
    masterPath,
  ]);

  return masterPath;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildNajdaMotionAudio()
    .then((p) => console.log('MOTION AUDIO READY:', p))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
