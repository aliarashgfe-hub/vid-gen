import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_DIR, audioAi, execFileAsync, isGeminiConfigured } from '../config.ts';

export const RABIIYAT_AUDIO_DIR = path.join(AUDIO_DIR, 'rabiiyat');
export const RABIIYAT_DURATION_SEC = 40.0;
const SAMPLE_RATE = 48000;

interface VoSegmentSpec {
  id: string;
  text: string;
  style: string;
  startSec: number;
}

export const RABIIYAT_VO_SEGMENTS: VoSegmentSpec[] = [
  {
    id: 'vo_hook',
    text: 'رَبِيعِيَّات... لُغْزٌ مِنْ بَيْتَيْن.',
    style:
      'Refined Iraqi-accented classical Arabic editorial narrator, crisp hushed authority, short deliberate beat after ربيعيات, intriguing opening hook',
    startSec: 0.45,
  },
  {
    id: 'vo_l1a',
    text: 'لَهَا فِي حَشَا الأَيَّامِ... غُرْمٌ مُؤَجَّلٌ،',
    style:
      'Deep calm poetic Arabic recitation, mysterious restraint, measured low gravity on غرم مؤجل',
    startSec: 4.35,
  },
  {
    id: 'vo_l1b',
    text: 'يُطَالِبُهُ مَنْ غَابَ... وَالدَّهْرُ أَحْوَلُ.',
    style:
      'Rising dramatic tension and urgency on يطالبه من غاب, crisp wry emphasis with subtle downward snap on أحول',
    startSec: 10.6,
  },
  {
    id: 'vo_l2a',
    text: 'تَلُوذُ بِهَا الأَنْفَاسُ... وَهْيَ رَهِينَةٌ،',
    style:
      'Intimate breathy Arabic poetic delivery, suspended tension and hushed awe on رهينة',
    startSec: 18.2,
  },
  {
    id: 'vo_l2b',
    text: 'عَلَى ذِمَّةٍ لَمْ تُقْضَ... وَالعَهْدُ أَطْوَلُ.',
    style:
      'Brief dramatic silence feel before على ذمة لم تقض, grave resonant voice, noticeable poetic elongation and majesty on أطول',
    startSec: 25.35,
  },
  {
    id: 'vo_cta',
    text: 'مَا هِيَ؟ اُكْتُبْ تَخْمِينَكَ فِي التَّعْلِيقَاتِ.',
    style:
      'Confident clean modern editorial close, inviting curiosity without revealing any hint of the riddle answer',
    startSec: 34.4,
  },
];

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

async function synthesizeTrimmedClip(spec: VoSegmentSpec): Promise<{ path: string; durationSec: number }> {
  const trimPath = path.join(RABIIYAT_AUDIO_DIR, `${spec.id}_trim.wav`);
  if (fs.existsSync(trimPath) && fs.statSync(trimPath).size > 8000) {
    return { path: trimPath, durationSec: await probeDuration(trimPath) };
  }

  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_API_KEY is required to synthesize Rabiiyat voiceover.');
  }

  const rawPath = path.join(RABIIYAT_AUDIO_DIR, `${spec.id}_raw.wav`);
  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text: spec.text,
        annotations: [{ type: 'speech_metadata', style: spec.style }],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ language: 'ar-XA', voice: 'Charon' }],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error(`No audio data returned for ${spec.id}`);
  }
  fs.writeFileSync(rawPath, Buffer.from(audio.data, 'base64'));

  // Trim leading/trailing dead air cleanly while preserving natural breath tails
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawPath,
    '-af',
    'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.08,areverse,highpass=f=75,deesser=i=0.35,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    trimPath,
  ]);
  try {
    fs.unlinkSync(rawPath);
  } catch {
    // ignore cleanup error
  }

  return { path: trimPath, durationSec: await probeDuration(trimPath) };
}

function writeWavStereo(filePath: string, left: Float32Array, right: Float32Array, sr: number): void {
  const numSamples = left.length;
  const bytesPerSample = 2;
  const blockAlign = 2 * bytesPerSample;
  const dataSize = numSamples * blockAlign;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * blockAlign, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), offset);
    buf.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  fs.writeFileSync(filePath, buf);
}

/** Deterministic pseudo-random generator for wind whisper & textured whip transitions */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildEditorialBedWav(outPath: string): void {
  const n = Math.floor(RABIIYAT_DURATION_SEC * SAMPLE_RATE);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = createRng(99107);

  // Subtle filtered desert/basalt wind bed state
  let wL = 0;
  let wR = 0;
  let wL2 = 0;
  let wR2 = 0;

  // Shot transition whip-pan timestamps synced with scene edits
  const whipTimes = [1.2, 2.5, 4.0, 5.6, 7.4, 9.2, 11.2, 13.0, 15.0, 16.6, 18.0, 20.0, 22.0, 25.3, 27.8, 29.8, 34.0, 36.2];
  // Low metallic bronze resonant hits (D1/A1/D2/F2/Eb2 Hijaz-dark intervals)
  const droneHits = [
    { t: 0.02, f: 55.0, amp: 0.28, dec: 3.4 },
    { t: 4.0, f: 73.42, amp: 0.24, dec: 4.0 },
    { t: 10.2, f: 77.78, amp: 0.22, dec: 3.2 },
    { t: 13.0, f: 65.41, amp: 0.24, dec: 2.8 },
    { t: 18.0, f: 55.0, amp: 0.26, dec: 3.6 },
    { t: 25.3, f: 48.99, amp: 0.30, dec: 4.5 },
    { t: 29.8, f: 73.42, amp: 0.34, dec: 6.2 },
    { t: 34.0, f: 55.0, amp: 0.20, dec: 4.8 },
  ];

  // Muted heartbeat pulse grid (stops sharply during the dramatic silence 23.6s -> 25.25s!)
  const beatTimes: number[] = [];
  for (let t = 0.0; t < 38.6; t += 1.0) {
    if (t >= 23.4 && t < 25.25) continue;
    beatTimes.push(t);
    if (t >= 10.2 && t < 17.8) beatTimes.push(t + 0.5);
  }

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    // 1. Subtle breathing obsidian wind whisper (band-limited pink-ish noise)
    const silenceDip = t >= 23.65 && t < 25.2 ? 0.18 : 1.0;
    const rawL = rng() * 2 - 1;
    const rawR = rng() * 2 - 1;
    wL = wL * 0.992 + rawL * 0.008;
    wR = wR * 0.992 + rawR * 0.008;
    wL2 = wL2 * 0.97 + wL * 0.03;
    wR2 = wR2 * 0.97 + wR * 0.03;
    const windMod = 0.65 + 0.35 * Math.sin(t * 0.42);
    const windGain = (t < 0.8 ? t / 0.8 : t > 38.2 ? (40 - t) / 1.8 : 1) * 0.13 * windMod * silenceDip;

    let sL = (wL - wL2) * 5.2 * windGain;
    let sR = (wR - wR2) * 5.2 * windGain;

    // 2. Dark atmospheric D-minor / Kurd bow pad (very restrained, never masks voice)
    const padEnv = (t >= 23.75 && t < 25.2 ? 0.14 : 1.0) * (t > 38.2 ? Math.max(0, (40 - t) / 1.8) : 1.0);
    const swell = 0.72 + 0.28 * Math.sin(t * 0.29);
    const d1 = Math.sin(2 * Math.PI * 73.42 * t) * 0.055;
    const d2 = Math.sin(2 * Math.PI * 110.0 * t + 0.6) * 0.032;
    const d3 = Math.sin(2 * Math.PI * 155.56 * t + 1.2) * (t > 12.5 && t < 24.0 ? 0.022 : 0.009); // Eb tension
    const d4 = Math.sin(2 * Math.PI * 146.83 * t + 2.1) * (t >= 29.2 ? 0.042 : 0.014); // D resolve on أطول
    sL += (d1 + d2 + d3 + d4) * padEnv * swell;
    sR += (d1 + d2 * 0.96 + d3 * 1.04 + d4) * padEnv * swell;

    // 3. Muted rhythmic pulse (low thump + micro tick)
    for (let b = 0; b < beatTimes.length; b++) {
      const dt = t - beatTimes[b];
      if (dt < 0 || dt > 0.34) continue;
      const isDouble = b > 0 && beatTimes[b] - beatTimes[b - 1] < 0.6;
      const gain = isDouble ? 0.12 : 0.22;
      const freq = 52 + 48 * Math.exp(-dt * 28);
      const thump = Math.sin(2 * Math.PI * freq * dt) * Math.exp(-dt * 12) * gain;
      const tick = (rng() * 2 - 1) * Math.exp(-dt * 160) * 0.045;
      sL += thump + tick;
      sR += thump + tick * 0.9;
    }

    // 4. Deep bronze gong / sub swells at structural pivots
    for (let h = 0; h < droneHits.length; h++) {
      const hit = droneHits[h];
      const dt = t - hit.t;
      if (dt < 0 || dt > hit.dec + 0.4) continue;
      const env = Math.exp(-dt / (hit.dec * 0.42)) * Math.min(1, dt / 0.025);
      const tone =
        Math.sin(2 * Math.PI * hit.f * dt) * 0.72 +
        Math.sin(2 * Math.PI * hit.f * 2.004 * dt) * 0.2 +
        Math.sin(2 * Math.PI * hit.f * 3.01 * dt) * 0.08;
      sL += tone * env * hit.amp;
      sR += tone * env * hit.amp * 0.97;
    }

    // 5. Crisp whip-pan whoosh accents on cuts
    for (let w = 0; w < whipTimes.length; w++) {
      const wt = whipTimes[w];
      const dt = t - (wt - 0.09);
      if (dt < 0 || dt > 0.24) continue;
      const env = Math.sin((dt / 0.24) * Math.PI);
      const pan = Math.sin((dt / 0.24) * Math.PI * 0.5);
      const sweep = Math.sin(2 * Math.PI * (140 + 420 * (dt / 0.24)) * dt) * 0.035;
      const hiss = (rng() * 2 - 1) * 0.065;
      sL += (sweep + hiss) * env * (1 - pan * 0.45);
      sR += (sweep + hiss) * env * (0.55 + pan * 0.45);
    }

    // 6. Subtle crystalline brass shimmer on "أطول" elongation (29.8s -> 34.5s)
    if (t >= 29.6 && t < 35.5) {
      const dt = t - 29.6;
      const shimmerEnv = Math.min(1, dt / 0.6) * Math.exp(-Math.max(0, dt - 1.4) * 0.62);
      const sh =
        Math.sin(2 * Math.PI * 587.33 * t) * 0.02 +
        Math.sin(2 * Math.PI * 880.0 * t + 0.5) * 0.014;
      sL += sh * shimmerEnv;
      sR += sh * shimmerEnv * 1.05;
    }

    L[i] = sL;
    R[i] = sR;
  }

  writeWavStereo(outPath, L, R, SAMPLE_RATE);
}

export interface RabiiyatAudioManifest {
  masterWav: string;
  durationSec: number;
  segments: Array<{ id: string; text: string; startSec: number; durationSec: number; endSec: number }>;
}

export async function buildRabiiyatMasterAudio(): Promise<RabiiyatAudioManifest> {
  fs.mkdirSync(RABIIYAT_AUDIO_DIR, { recursive: true });
  const manifestPath = path.join(RABIIYAT_AUDIO_DIR, 'manifest.json');

  // Synthesize all 6 voiceover clips sequentially to respect rate limits cleanly
  const clips: Array<{ spec: VoSegmentSpec; path: string; durationSec: number }> = [];
  for (const spec of RABIIYAT_VO_SEGMENTS) {
    const built = await synthesizeTrimmedClip(spec);
    clips.push({ spec, ...built });
    console.log(`VO ${spec.id}: ${built.durationSec}s (target start ${spec.startSec}s)`);
  }

  // Ensure non-overlapping natural spacing while respecting editorial beat structure
  const scheduled: Array<{ id: string; text: string; startSec: number; durationSec: number; endSec: number; path: string }> = [];
  let cursor = 0;
  for (const c of clips) {
    const start = Math.max(c.spec.startSec, cursor);
    const end = Number((start + c.durationSec).toFixed(3));
    scheduled.push({
      id: c.spec.id,
      text: c.spec.text,
      startSec: Number(start.toFixed(3)),
      durationSec: c.durationSec,
      endSec: end,
      path: c.path,
    });
    cursor = end + 0.35;
  }

  const bedPath = path.join(RABIIYAT_AUDIO_DIR, 'bed_editorial.wav');
  buildEditorialBedWav(bedPath);

  // Mix voiceover bus + sidechain-ducked bed via FFmpeg into broadcast -14 LUFS master
  const masterPath = path.join(RABIIYAT_AUDIO_DIR, 'master_rabiiyat.wav');
  const inputs: string[] = ['-y', '-i', bedPath];
  const filterParts: string[] = [];
  const voLabels: string[] = [];

  scheduled.forEach((seg, idx) => {
    inputs.push('-i', seg.path);
    const inputIdx = idx + 1;
    const delayMs = Math.round(seg.startSec * 1000);
    const label = `vo${idx}`;
    filterParts.push(
      `[${inputIdx}:a]adelay=${delayMs}|${delayMs},volume=1.18,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[${label}]`,
    );
    voLabels.push(`[${label}]`);
  });

  filterParts.push(
    `${voLabels.join('')}amix=inputs=${voLabels.length}:normalize=0:duration=longest,apad=whole_dur=${RABIIYAT_DURATION_SEC},atrim=0:${RABIIYAT_DURATION_SEC},aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[vobus]`,
  );
  filterParts.push(`[vobus]asplit=2[vo_sc][vo_mix]`);
  filterParts.push(
    `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.88[bed_norm]`,
  );
  filterParts.push(
    `[bed_norm][vo_sc]sidechaincompress=threshold=0.04:ratio=5:attack=18:release=260:level_in=1:level_sc=1[bed_duck]`,
  );
  filterParts.push(
    `[bed_duck][vo_mix]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14.2:TP=-1.2:LRA=9,atrim=0:${RABIIYAT_DURATION_SEC}[out]`,
  );

  await execFileAsync('ffmpeg', [
    ...inputs,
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
    masterPath,
  ]);

  const manifest: RabiiyatAudioManifest = {
    masterWav: 'audio/rabiiyat/master_rabiiyat.wav',
    durationSec: RABIIYAT_DURATION_SEC,
    segments: scheduled.map(({ id, text, startSec, durationSec, endSec }) => ({
      id,
      text,
      startSec,
      durationSec,
      endSec,
    })),
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  return manifest;
}
