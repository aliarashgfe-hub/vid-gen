import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_DIR, execFileAsync } from '../config.ts';

const SAMPLE_RATE = 48000;
const DURATION_SEC = 24.5;

function writeStereoWav(filePath: string, left: Float32Array, right: Float32Array): void {
  const numSamples = left.length;
  const dataBytes = numSamples * 4;
  const buffer = Buffer.alloc(44 + dataBytes);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(2, 22); // stereo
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

/** Deterministic PRNG for warm organic pluck noise */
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

/** Karplus-Strong physical plucked Oud note with warm wooden body decay */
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
  // Warm filtered pluck excitation
  let prevNoise = 0;
  for (let i = 0; i < period; i++) {
    const raw = rng() * 2 - 1;
    prevNoise = 0.62 * prevNoise + 0.38 * raw;
    ring[i] = prevNoise;
  }

  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  const damping = 0.9962;

  let ptr = 0;
  let last = 0;
  for (let i = 0; i < length; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const filtered = damping * (0.48 * curr + 0.42 * next + 0.10 * last);
    ring[ptr] = filtered;
    last = filtered;
    ptr = (ptr + 1) % period;

    const env = Math.min(1, i / 120) * Math.exp((-i / SAMPLE_RATE) * 1.15);
    const val = curr * env * gain;
    left[startIdx + i] += val * panL;
    right[startIdx + i] += val * panR;
  }
}

/** Lush bowed string / cello ensemble chord with slow vibrato */
function addStringChord(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  durSec: number,
  freqs: number[],
  gain: number,
): void {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(left.length, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const len = endIdx - startIdx;
  if (len <= 0) return;

  const attack = 0.95;
  const release = 1.25;
  for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
    const baseF = freqs[fIdx];
    const detune = (fIdx % 2 === 0 ? 1 : -1) * 0.0022;
    const pan = freqs.length === 1 ? 0 : (fIdx / (freqs.length - 1)) * 0.7 - 0.35;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    let phase1 = (fIdx * 1.37) % (Math.PI * 2);
    let phase2 = (fIdx * 2.91) % (Math.PI * 2);

    for (let i = 0; i < len; i++) {
      const tLocal = i / SAMPLE_RATE;
      const tNorm = tLocal / durSec;
      const env =
        Math.min(1, tLocal / attack) *
        Math.min(1, Math.max(0, (durSec - tLocal) / release)) *
        (0.88 + 0.12 * Math.sin(tNorm * Math.PI));
      const vib = 1 + Math.sin(2 * Math.PI * 4.8 * tLocal + fIdx) * 0.0024;
      phase1 += (2 * Math.PI * baseF * (1 + detune) * vib) / SAMPLE_RATE;
      phase2 += (2 * Math.PI * baseF * (1 - detune) * vib) / SAMPLE_RATE;

      // Soft warm cello tone (fundamental + gentle 2nd & 3rd harmonics)
      const s =
        (Math.sin(phase1) + Math.sin(phase2)) * 0.38 +
        (Math.sin(phase1 * 2) + Math.sin(phase2 * 2)) * 0.11 +
        Math.sin(phase1 * 3) * 0.04;
      const out = s * env * (gain / Math.sqrt(freqs.length));
      left[startIdx + i] += out * panL;
      right[startIdx + i] += out * panR;
    }
  }
}

/** Soft traditional Daf / frame drum pulse */
function addDafHit(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  pitchHz: number,
  gain: number,
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(0.45 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = pitchHz * (1 + 0.75 * Math.exp(-t * 28));
    const body = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9.5);
    const val = body * gain;
    left[startIdx + i] += val;
    right[startIdx + i] += val;
  }
}

/** Metallic forge anvil strike + warm golden sparkle */
function addAnvilStrike(left: Float32Array, right: Float32Array, startSec: number): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(1.4 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  const partials = [780, 1420, 2185, 3110, 4490];
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    let ring = 0;
    for (let k = 0; k < partials.length; k++) {
      ring += Math.sin(2 * Math.PI * partials[k] * t) * Math.exp(-t * (4.2 + k * 2.1)) / (k + 1.2);
    }
    const impact = Math.sin(2 * Math.PI * (140 - 65 * t) * t) * Math.exp(-t * 14) * 0.45;
    const s = (ring * 0.24 + impact) * 0.85;
    left[startIdx + i] += s * 0.92;
    right[startIdx + i] += s * 1.0;
  }
}

/** Ascending crystalline summit shimmer */
function addSummitShimmer(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  rng: () => number,
): void {
  const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98]; // D major radiant summit chord
  for (let i = 0; i < notes.length; i++) {
    addOudNote(left, right, startSec + i * 0.09, notes[i], 0.20, 2.8, (i / 4) * 1.1 - 0.55, rng);
  }
}

/**
 * Generates an elevated, authentic Arabian cinematic music score (Maqam Hijaz -> triumphant D Major)
 * and mixes it cleanly with the 4 real Gemini Arabic poetry voiceover clips using sidechain ducking
 * and broadcast loudness normalization (-15 LUFS, 48kHz stereo).
 */
export async function buildCamelPoemMasterAudio(): Promise<string> {
  const poemAudioDir = path.join(AUDIO_DIR, 'camel-poem');
  fs.mkdirSync(poemAudioDir, { recursive: true });

  const numSamples = Math.floor(DURATION_SEC * SAMPLE_RATE);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const rng = createRng(20240202);

  // 1. Lush Emotional String/Cello Harmonic Progression (Maqam Hijaz in D -> radiant D Major summit)
  addStringChord(left, right, 0.0, 6.2, [73.42, 146.83, 220.0, 293.66], 0.24); // D drone & 5th
  addStringChord(left, right, 5.2, 5.8, [77.78, 155.56, 220.0, 311.13], 0.25); // Eb tension (Hijaz!)
  addStringChord(left, right, 10.1, 5.4, [73.42, 146.83, 233.08, 349.23], 0.27); // Warm Bb/D serenity
  addStringChord(left, right, 14.8, 5.6, [82.41, 164.81, 220.0, 329.63, 369.99], 0.30); // Rising effort
  addStringChord(left, right, 19.6, 4.9, [73.42, 146.83, 220.0, 293.66, 369.99, 440.0], 0.36); // Radiant D Major triumph!

  // 2. Authentic Karplus-Strong Plucked Oud Melody & Arpeggios (Maqam Hijaz)
  const oudPattern: Array<[number, number, number, number]> = [
    // [timeSec, freqHz, gain, pan] — Opening mystery
    [0.25, 293.66, 0.30, -0.25], // D4
    [0.85, 311.13, 0.25, 0.15], // Eb4
    [1.65, 369.99, 0.26, -0.2], // F#4
    [2.60, 440.0, 0.24, 0.2], // A4
    [3.45, 369.99, 0.23, -0.1], // F#4
    [4.45, 311.13, 0.25, 0.25], // Eb4
    [5.10, 293.66, 0.28, 0.0], // D4
    // Call & Labyrinth
    [5.65, 440.0, 0.28, 0.2], // A4
    [6.30, 466.16, 0.24, -0.25], // Bb4
    [7.00, 440.0, 0.25, 0.18], // A4
    [7.75, 369.99, 0.24, -0.18], // F#4
    [8.35, 311.13, 0.23, 0.15], // Eb4
    [9.05, 293.66, 0.25, -0.22], // D4
    [9.70, 220.0, 0.24, 0.1], // A3
    // Serenity at core
    [10.80, 293.66, 0.22, -0.3],
    [11.75, 369.99, 0.23, 0.3],
    [12.75, 440.0, 0.24, -0.15],
    [13.65, 369.99, 0.21, 0.2],
    [14.40, 293.66, 0.22, 0.0],
    // Rising effort (boulder, stairs, forge, hourglass)
    [15.05, 293.66, 0.26, -0.2],
    [15.55, 329.63, 0.25, 0.2],
    [16.05, 369.99, 0.26, -0.18],
    [16.55, 440.0, 0.28, 0.2],
    [17.05, 493.88, 0.26, -0.15],
    [17.50, 554.37, 0.26, 0.15],
    [18.25, 440.0, 0.24, -0.2],
    [18.95, 369.99, 0.24, 0.2],
    // Triumphant resolution & finale hold
    [20.05, 587.33, 0.30, 0.0],
    [21.40, 440.0, 0.25, -0.2],
    [22.10, 369.99, 0.24, 0.2],
    [22.85, 293.66, 0.28, 0.0],
  ];
  for (const [t, f, g, p] of oudPattern) {
    addOudNote(left, right, t, f, g, 2.3, p, rng);
  }

  // 3. Soft Frame-Drum (Daf) Warm Pulse driving the dramatic arc
  const dafHits: Array<[number, number, number]> = [
    [2.75, 68, 0.28],
    [4.10, 62, 0.24],
    [5.60, 76, 0.32],
    [7.55, 66, 0.26],
    [8.95, 62, 0.22],
    [10.25, 72, 0.28],
    [14.95, 70, 0.30],
    [15.80, 72, 0.26],
    [16.45, 76, 0.28],
    [17.05, 80, 0.30],
    [17.78, 86, 0.36],
    [19.78, 88, 0.42],
  ];
  for (const [t, p, g] of dafHits) {
    addDafHit(left, right, t, p, g);
  }

  // 4. Story SFX: Forge Anvil Strike + Summit Shimmer
  addAnvilStrike(left, right, 17.78);
  addSummitShimmer(left, right, 19.82, rng);

  // Write raw synthesized score WAV
  const rawScorePath = path.join(poemAudioDir, 'score_raw.wav');
  writeStereoWav(rawScorePath, left, right);

  // Polish score with warm acoustic hall reverb & smooth intro/outro fades
  const polishedScorePath = path.join(poemAudioDir, 'score_polished.wav');
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawScorePath,
    '-af',
    'lowpass=f=6800,aecho=0.72:0.58:110|240|380:0.20|0.14|0.08,afade=t=in:st=0:d=0.6,afade=t=out:st=22.4:d=2.1',
    '-ar',
    '48000',
    '-ac',
    '2',
    polishedScorePath,
  ]);

  // Mix 4 real Gemini Arabic poetry voiceover clips with sidechain-style music ducking
  const vo1 = path.join(poemAudioDir, 'vo_1_trim.wav');
  const vo2 = path.join(poemAudioDir, 'vo_2_trim.wav');
  const vo3 = path.join(poemAudioDir, 'vo_3_trim.wav');
  const vo4 = path.join(poemAudioDir, 'vo_4_trim.wav');
  const masterPath = path.join(poemAudioDir, 'master_audio.wav');

  const filterComplex = [
    '[1:a]aresample=48000,adelay=1000|1000[v1]',
    '[2:a]aresample=48000,adelay=5700|5700[v2]',
    '[3:a]aresample=48000,adelay=10350|10350[v3]',
    '[4:a]aresample=48000,adelay=15050|15050[v4]',
    '[v1][v2][v3][v4]amix=inputs=4:duration=longest:dropout_transition=0:normalize=0,' +
      'highpass=f=85,equalizer=f=3100:t=q:w=1.4:g=2.8,equalizer=f=180:t=q:w=1.1:g=2.2,' +
      'aecho=0.8:0.35:45|90:0.12|0.07,pan=stereo|c0=c0|c1=c0,apad=whole_dur=24.5,' +
      'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.35,asplit=2[vo_sc][vo_out]',
    '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.86[mus_in]',
    '[mus_in][vo_sc]sidechaincompress=threshold=0.03:ratio=4.5:attack=120:release=450:makeup=1.0[mus_duck]',
    '[mus_duck][vo_out]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=11[master]',
  ].join(';');

  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    polishedScorePath,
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
    String(DURATION_SEC),
    masterPath,
  ]);

  return masterPath;
}
