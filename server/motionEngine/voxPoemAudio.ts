import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_DIR, execFileAsync } from '../config.ts';

const SAMPLE_RATE = 48000;
export const VOX_DURATION_SEC = 18.4;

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

/** Crisp short Karplus-Strong plucked Oud ostinato note (fast rhythmic VOX articulation) */
function addTightOud(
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
    const raw = rng() * 2 - 1;
    prev = 0.45 * prev + 0.55 * raw;
    ring[i] = prev;
  }

  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  let ptr = 0;
  let last = 0;
  for (let i = 0; i < length; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const filtered = 0.992 * (0.5 * curr + 0.42 * next + 0.08 * last);
    ring[ptr] = filtered;
    last = filtered;
    ptr = (ptr + 1) % period;
    const env = Math.min(1, i / 48) * Math.exp((-i / SAMPLE_RATE) * 3.1);
    const val = curr * env * gain;
    left[startIdx + i] += val * panL;
    right[startIdx + i] += val * panR;
  }
}

/** Subtle wooden clockwork tick — classic VOX investigative pulse */
function addClockTick(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  freqHz: number,
  gain: number,
  pan: number,
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(0.055 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const v = Math.sin(2 * Math.PI * freqHz * t) * Math.exp(-t * 95) * gain;
    left[startIdx + i] += v * panL;
    right[startIdx + i] += v * panR;
  }
}

/** Crisp editorial paper-snap / cut whoosh SFX aligned to visual transitions */
function addCutSnap(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  gain: number,
  rng: () => number,
): void {
  const startIdx = Math.floor(Math.max(0, startSec - 0.03) * SAMPLE_RATE);
  const len = Math.min(Math.floor(0.11 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  let hpPrev = 0;
  let rawPrev = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.sin((t / 0.11) * Math.PI) ** 1.6;
    const raw = rng() * 2 - 1;
    const hp = 0.85 * (hpPrev + raw - rawPrev);
    hpPrev = hp;
    rawPrev = raw;
    const punch = Math.sin(2 * Math.PI * (180 - t * 650) * t) * Math.exp(-t * 38) * 0.45;
    const v = (hp * 0.55 + punch) * env * gain;
    left[startIdx + i] += v * 0.96;
    right[startIdx + i] += v * 1.0;
  }
}

/** Warm sub-bass documentary bed note */
function addSubBed(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  durSec: number,
  freqHz: number,
  gain: number,
): void {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(left.length, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const len = endIdx - startIdx;
  if (len <= 0) return;
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.18) * Math.min(1, Math.max(0, (durSec - t) / 0.35));
    phase += (2 * Math.PI * freqHz) / SAMPLE_RATE;
    const s = (Math.sin(phase) * 0.72 + Math.sin(phase * 2) * 0.22 + Math.sin(phase * 3) * 0.06) * env * gain;
    left[startIdx + i] += s;
    right[startIdx + i] += s;
  }
}

/** Crisp tight low kick / frame-drum thump */
function addDrumPulse(left: Float32Array, right: Float32Array, startSec: number, gain: number): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(0.24 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = 56 + 115 * Math.exp(-t * 36);
    const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 14) * gain;
    left[startIdx + i] += v;
    right[startIdx + i] += v;
  }
}

/** Forge anvil clang SFX synchronized to Beat 09 impact (15.40s) */
function addAnvilHit(left: Float32Array, right: Float32Array, startSec: number): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.min(Math.floor(0.85 * SAMPLE_RATE), left.length - startIdx);
  if (len <= 0 || startIdx < 0) return;
  const partials = [820, 1490, 2240, 3260, 4680];
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    let ring = 0;
    for (let k = 0; k < partials.length; k++) {
      ring += (Math.sin(2 * Math.PI * partials[k] * t) * Math.exp(-t * (5.2 + k * 2.4))) / (k + 1.2);
    }
    const body = Math.sin(2 * Math.PI * (150 - 70 * t) * t) * Math.exp(-t * 16) * 0.45;
    const s = (ring * 0.28 + body) * 0.8;
    left[startIdx + i] += s * 0.94;
    right[startIdx + i] += s;
  }
}

/**
 * Generates an energetic 128 BPM VOX-style editorial soundtrack (tight Oud ostinato,
 * investigative clockwork ticks, crisp paper-cut transition snaps, anvil SFX at 15.40s,
 * warm bass bed, radiant D-major finale hit at 16.65s) ducked cleanly beneath the 4 real
 * Gemini Arabic poetry voiceover clips (Charon, ar-SA) tightened to 18.4s fast pacing.
 */
export async function buildVoxPoemMasterAudio(): Promise<string> {
  const poemAudioDir = path.join(AUDIO_DIR, 'camel-poem');
  const numSamples = Math.floor(VOX_DURATION_SEC * SAMPLE_RATE);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const rng = createRng(1280916);

  const bpm = 128;
  const beat = 60 / bpm; // 0.46875s
  const eighth = beat / 2;

  // 1. Warm Bass Progression aligned to the 4 verses + triumph resolve
  addSubBed(left, right, 0.0, 4.6, 73.42, 0.26); // D2
  addSubBed(left, right, 4.6, 4.3, 77.78, 0.27); // Eb2 (Hijaz tension!)
  addSubBed(left, right, 8.9, 4.25, 65.41, 0.26); // C2 -> calm lift
  addSubBed(left, right, 13.15, 3.5, 82.41, 0.30); // E2 rising drive
  addSubBed(left, right, 16.65, 1.75, 73.42, 0.34); // D2 triumph resolve

  // 2. Driving 128 BPM Plucked Oud Ostinato (Maqam Hijaz -> D major)
  const scaleA = [293.66, 369.99, 311.13, 440.0, 293.66, 369.99, 440.0, 311.13]; // D, F#, Eb, A
  const scaleB = [311.13, 440.0, 466.16, 440.0, 369.99, 311.13, 293.66, 220.0]; // Hijaz call
  const scaleC = [293.66, 349.23, 440.0, 523.25, 440.0, 369.99, 329.63, 293.66]; // Serenity
  const scaleD = [293.66, 329.63, 369.99, 440.0, 493.88, 554.37, 587.33, 659.25]; // Rising climb

  let step = 0;
  for (let t = 0.05; t < 16.55; t += eighth) {
    let notes = scaleA;
    if (t >= 4.6 && t < 8.9) notes = scaleB;
    else if (t >= 8.9 && t < 13.15) notes = scaleC;
    else if (t >= 13.15) notes = scaleD;
    const freq = notes[step % notes.length];
    const accent = step % 2 === 0 ? 1.0 : 0.62;
    const pan = step % 2 === 0 ? -0.26 : 0.26;
    addTightOud(left, right, t, freq, 0.16 * accent, 0.36, pan, rng);
    step++;
  }

  // 3. Investigative VOX Clockwork Woodblock Ticks & Tight Kick Pulse
  let bIdx = 0;
  for (let t = 0; t < 16.65; t += eighth) {
    const isDown = bIdx % 4 === 0;
    const isBeat = bIdx % 2 === 0;
    if (isBeat) {
      addClockTick(left, right, t, isDown ? 1320 : 980, isDown ? 0.11 : 0.075, bIdx % 4 === 2 ? 0.25 : -0.25);
    } else {
      addClockTick(left, right, t, 1720, 0.045, 0.32);
    }
    if (isDown || (t >= 13.1 && isBeat)) {
      addDrumPulse(left, right, t, t >= 13.1 ? 0.28 : 0.20);
    }
    bIdx++;
  }

  // 4. Crisp Editorial Cut Snaps synchronized to the 12 VOX Beats!
  const cutTimes = [2.1, 4.6, 6.55, 8.9, 10.75, 12.9, 14.2, 15.1, 15.8, 16.65, 17.3];
  for (const ct of cutTimes) {
    addCutSnap(left, right, ct, 0.22, rng);
  }

  // 5. Anvil Strike (15.40s) + Punchy Summit D-Major Resolve Chord (16.65s)
  addAnvilHit(left, right, 15.40);
  addDrumPulse(left, right, 16.65, 0.42);
  [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, idx) => {
    addTightOud(left, right, 16.65 + idx * 0.035, f, 0.22, 1.85, (idx / 4) * 0.9 - 0.45, rng);
  });

  const rawPath = path.join(poemAudioDir, 'vox_score_raw.wav');
  const polishedPath = path.join(poemAudioDir, 'vox_score_polished.wav');
  writeStereoWav(rawPath, left, right);

  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawPath,
    '-af',
    'lowpass=f=8800,aecho=0.7:0.45:70|155:0.14|0.09,afade=t=in:st=0:d=0.08,afade=t=out:st=17.6:d=0.8',
    '-ar',
    '48000',
    '-ac',
    '2',
    polishedPath,
  ]);

  // Tighten the 4 real Gemini voiceover clips cleanly with ZERO clipped words!
  const vo1 = path.join(poemAudioDir, 'vo_1_trim.wav'); // 4.16s -> 0.20..4.36
  const vo2 = path.join(poemAudioDir, 'vo_2_trim.wav'); // 4.03s -> 4.65..8.68
  const vo3 = path.join(poemAudioDir, 'vo_3_trim.wav'); // 3.94s -> 8.95..12.89
  const vo4 = path.join(poemAudioDir, 'vo_4_trim.wav'); // 3.42s -> 13.15..16.57
  const masterPath = path.join(poemAudioDir, 'master_audio_vox.wav');

  const filterComplex = [
    '[1:a]aresample=48000,adelay=200|200[v1]',
    '[2:a]aresample=48000,adelay=4650|4650[v2]',
    '[3:a]aresample=48000,adelay=8950|8950[v3]',
    '[4:a]aresample=48000,adelay=13150|13150[v4]',
    '[v1][v2][v3][v4]amix=inputs=4:duration=longest:dropout_transition=0:normalize=0,' +
      'highpass=f=90,equalizer=f=3200:t=q:w=1.4:g=3.2,equalizer=f=190:t=q:w=1.1:g=2.0,' +
      'pan=stereo|c0=c0|c1=c0,apad=whole_dur=18.4,' +
      'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.45,asplit=2[vo_sc][vo_out]',
    '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.82[mus_in]',
    '[mus_in][vo_sc]sidechaincompress=threshold=0.025:ratio=5.2:attack=80:release=260:makeup=1.0[mus_duck]',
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
    filterComplex,
    '-map',
    '[master]',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-t',
    String(VOX_DURATION_SEC),
    masterPath,
  ]);

  return masterPath;
}
