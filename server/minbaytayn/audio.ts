import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { NAJDA_EPISODE } from '../../src/remotion/minbaytayn/episodes/najda.ts';
import type { MinBaytaynEpisode } from '../../src/remotion/minbaytayn/schema.ts';

const execFileAsync = promisify(execFile);
const APP_ROOT = process.cwd();
const PUBLIC_DIR = path.resolve(APP_ROOT, 'public');
const OUT_DIR = path.resolve(PUBLIC_DIR, 'audio', 'minbaytayn');
const SAMPLE_RATE = 48000;

function writeStereoWav(filePath: string, left: Float32Array, right: Float32Array) {
  const frames = left.length;
  const buf = Buffer.alloc(44 + frames * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + frames * 4, 4);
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
  buf.writeUInt32LE(frames * 4, 40);

  for (let i = 0; i < frames; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

/**
 * Calm, understated acoustic ambient bed for «من بيتين».
 * - Warm low D-minor/modal drone (no beats, no whooshes, no ticking SFX).
 * - Fades gently into true silence during the Reflection Pause for atmospheric rest.
 * - Narration remains strictly the central audio element (music sits quietly underneath).
 */
export async function buildMinBaytaynMasterAudio(
  episode: MinBaytaynEpisode = NAJDA_EPISODE,
): Promise<string> {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const dur = episode.timing.durationSec;
  const totalSamples = Math.round(dur * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const refStart = episode.timing.reflection.start;
  const refEnd = episode.timing.reflection.end;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;

    // Gentle fade in (0 -> 2.2s) and fade out (last 2.8s)
    const fadeIn = Math.min(1, t / 2.2);
    const fadeOut = Math.min(1, Math.max(0, (dur - t) / 2.8));

    // Intentional silence during the Reflection Pause so the riddle breathes
    let pauseAtten = 1;
    if (t >= refStart - 0.8 && t <= refEnd + 0.8) {
      if (t < refStart + 0.2) {
        pauseAtten = Math.max(0.06, 1 - ((t - (refStart - 0.8)) / 1.0) * 0.94);
      } else if (t > refEnd - 0.2) {
        pauseAtten = Math.max(0.06, 0.06 + ((t - (refEnd - 0.2)) / 1.0) * 0.94);
      } else {
        pauseAtten = 0.06;
      }
    }

    // Soft warm sustained chord (D2, A2, F3) — calm oud/cello-like low register pad
    const breath = 0.78 + 0.22 * Math.sin(2 * Math.PI * 0.11 * t);
    const d2 = Math.sin(2 * Math.PI * 73.42 * t) * 0.048;
    const a2 = Math.sin(2 * Math.PI * 110.0 * t + 0.4) * 0.032;
    const f3 = Math.sin(2 * Math.PI * 174.61 * t + 0.9) * 0.018 * (0.65 + 0.35 * Math.sin(2 * Math.PI * 0.07 * t));
    const harmonic = Math.sin(2 * Math.PI * 220.0 * t + 1.2) * 0.008 * Math.sin(2 * Math.PI * 0.09 * t);

    const env = fadeIn * fadeOut * pauseAtten * breath;
    const stereoSpread = Math.sin(2 * Math.PI * 0.05 * t) * 0.004;
    left[i] = (d2 + a2 + f3 + harmonic + stereoSpread) * env;
    right[i] = (d2 + a2 + f3 + harmonic - stereoSpread) * env;
  }

  const padRaw = path.join(OUT_DIR, `${episode.id}_pad_raw.wav`);
  const padWarm = path.join(OUT_DIR, `${episode.id}_pad_warm.wav`);
  writeStereoWav(padRaw, left, right);

  // Subtle low-pass warmth + airy soft room tail
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    padRaw,
    '-af',
    'lowpass=f=680,aecho=0.8:0.75:45|90:0.18|0.12',
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '2',
    padWarm,
  ]);

  // Mix narration cues cleanly over the quiet pad using adelay + amix + gentle loudness polish
  const voInputs: string[] = [];
  const filterParts: string[] = [`[0:a]volume=0.85,apad=whole_dur=${dur}[bed]`];
  const mixLabels: string[] = ['[bed]'];

  episode.voCues.forEach((cue, idx) => {
    const absPath = path.resolve(PUBLIC_DIR, cue.file);
    voInputs.push('-i', absPath);
    const delayMs = Math.round(cue.startSec * 1000);
    const label = `vo${idx}`;
    // Keep voice crisp, clear, front-and-center at 48kHz stereo
    filterParts.push(
      `[${idx + 1}:a]aresample=${SAMPLE_RATE},aformat=channel_layouts=stereo,highpass=f=75,volume=1.18,adelay=${delayMs}|${delayMs},apad=whole_dur=${dur}[${label}]`,
    );
    mixLabels.push(`[${label}]`);
  });

  filterParts.push(
    `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=longest:normalize=0,alimiter=limit=0.92,loudnorm=I=-16:TP=-1.5:LRA=11[out]`,
  );

  const outMaster = path.resolve(PUBLIC_DIR, episode.masterAudioPath);
  fs.mkdirSync(path.dirname(outMaster), { recursive: true });
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    padWarm,
    ...voInputs,
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[out]',
    '-t',
    String(dur),
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '2',
    outMaster,
  ]);

  console.log(`[minbaytayn-audio] Built master WAV: ${outMaster}`);
  return outMaster;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  buildMinBaytaynMasterAudio(NAJDA_EPISODE).catch((err) => {
    console.error('[minbaytayn-audio] FAILED:', err);
    process.exit(1);
  });
}
