import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC_DIR, execFileAsync } from '../config.ts';
import { CL_CANVAS, CL_TIMING } from '../../src/remotion/minbaytayn-collage/tokens.ts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function writeWavStereo(filePath: string, sampleRate: number, L: Float32Array, R: Float32Array): void {
  const numFrames = L.length;
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataBytes = numFrames * numChannels * bytesPerSample;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 28);
  buf.writeUInt16LE(numChannels * bytesPerSample, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  let off = 44;
  for (let i = 0; i < numFrames; i++) {
    buf.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), off);
    buf.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
}

/** Deterministic pseudo-random noise helper */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

/**
 * Synthesizes an energetic modern Arabic editorial motion-graphics soundtrack (108 BPM):
 *   - Tight soft kick, crisp rimshot/paper-snap, light brush hi-hat groove
 *   - Warm plucked D-minor modal bass ostinato
 *   - Paper-rip transition whooshes synced EXACTLY to every torn-paper wipe
 *   - Dramatic suspense drop during Scene 6 («؟»)
 *   - Sidechain-ducked cleanly under Gemini Charon Arabic narration WAVs
 */
export async function buildCollageAudio(): Promise<string> {
  const outDir = path.join(PUBLIC_DIR, 'audio', 'minbaytayn-collage');
  fs.mkdirSync(outDir, { recursive: true });
  const bedRaw = path.join(outDir, 'groove_raw.wav');
  const masterWav = path.join(outDir, 'najda_collage_master.wav');

  const sr = 48_000;
  const dur = CL_CANVAS.durationSec;
  const N = Math.round(sr * dur);
  const L = new Float32Array(N);
  const R = new Float32Array(N);

  const bpm = 108;
  const beatDur = 60 / bpm; // ~0.5556s
  const stepDur = beatDur / 2; // 8th-note grid

  // D-minor modal bass riff (Hz): D2, A2, F2, E2, D2, G2, F2, A2
  const bassNotes = [73.42, 110.0, 87.31, 82.41, 73.42, 98.0, 87.31, 110.0];
  // Warm plucked accent notes (D4, F4, A4, G4, E4, A4)
  const pluckNotes = [293.66, 349.23, 440.0, 392.0, 329.63, 440.0, 349.23, 523.25];

  const voWindows: Array<[number, number]> = [
    [CL_TIMING.vo1At, CL_TIMING.vo1At + 4.16],
    [CL_TIMING.vo2At, CL_TIMING.vo2At + 4.03],
    [CL_TIMING.vo3At, CL_TIMING.vo3At + 3.94],
    [CL_TIMING.vo4At, CL_TIMING.vo4At + 3.42],
  ];

  // Wipe SFX times matching CollageFilm.tsx exactly
  const wipeTimes = [2.08, 6.32, 10.90, 15.10, 19.20, 20.42, 23.32];
  // Stamp pop times
  const popTimes = [0.14, 2.12, 6.49, 11.19, 15.32, 19.22, 20.38, 23.34];

  for (let i = 0; i < N; i++) {
    const t = i / sr;

    // Master envelope (clean fade-in and ending fade-out)
    let env = 1.0;
    if (t < 0.08) env *= t / 0.08;
    if (t > dur - 0.85) env *= Math.max(0, (dur - t) / 0.85);

    // Suspense stop during Scene 6 (19.15 -> 20.32s)
    const inSuspense = t >= 19.15 && t < 20.32;
    const grooveGain = inSuspense ? 0.08 : 1.0;

    // Gentle ducking under narration so every Arabic syllable cuts through crystal clear
    let voDuck = 1.0;
    for (const [s, e] of voWindows) {
      if (t >= s - 0.12 && t <= e + 0.18) {
        voDuck = Math.min(voDuck, 0.36);
      }
    }

    // 1. Kick drum on beats 0, 2 of each 4-beat bar (+ energetic intro hit)
    const beatIdx = Math.floor(t / beatDur);
    const bt = t - beatIdx * beatDur;
    let kick = 0;
    if (beatIdx % 2 === 0 && bt < 0.24) {
      const f = 48 + 95 * Math.exp(-bt * 28);
      kick = Math.sin(2 * Math.PI * f * bt) * Math.exp(-bt * 16) * 0.56;
    }

    // 2. Crisp rimshot / snap on off-beats 1, 3
    let snap = 0;
    if (beatIdx % 2 === 1 && bt < 0.09) {
      const n = noise(i * 1.13);
      const tone = Math.sin(2 * Math.PI * 1650 * bt) * Math.exp(-bt * 85);
      snap = (n * Math.exp(-bt * 58) * 0.28 + tone * 0.14);
    }

    // 3. Soft brush shaker on 8th notes
    const stepIdx = Math.floor(t / stepDur);
    const st = t - stepIdx * stepDur;
    let hat = 0;
    if (st < 0.055) {
      const accent = stepIdx % 2 === 0 ? 0.085 : 0.045;
      hat = noise(i * 2.31) * Math.exp(-st * 75) * accent;
    }

    // 4. Warm rhythmic bass ostinato
    const barStep = stepIdx % bassNotes.length;
    const bf = bassNotes[barStep];
    const bassEnv = Math.exp(-st * 6.5);
    const bass =
      (Math.sin(2 * Math.PI * bf * t) + 0.25 * Math.sin(4 * Math.PI * bf * t)) *
      bassEnv *
      0.24;

    // 5. Light plucked acoustic chord accent every 2nd step (quietly panned L/R)
    const pf = pluckNotes[barStep];
    const pluckEnv = stepIdx % 2 === 0 ? Math.exp(-st * 8.5) : Math.exp(-st * 12) * 0.45;
    const pluck = Math.sin(2 * Math.PI * pf * t) * pluckEnv * 0.085;

    // 6. Paper-rip / crisp swoosh SFX synced to torn wipes
    let sfxL = 0;
    let sfxR = 0;
    for (const wt of wipeTimes) {
      const dt = t - (wt - 0.16);
      if (dt >= 0 && dt < 0.34) {
        const wEnv = Math.sin((dt / 0.34) * Math.PI);
        const rip = noise(i * 3.17 + wt * 100) * wEnv * wEnv * 0.16;
        // Subtle stereo sweep
        const pan = dt / 0.34;
        sfxL += rip * (1 - pan * 0.5);
        sfxR += rip * (0.5 + pan * 0.5);
      }
    }

    // 7. Crisp punchy pop on key text slams
    for (const pt of popTimes) {
      const dt = t - pt;
      if (dt >= 0 && dt < 0.11) {
        const f = 140 + 380 * Math.exp(-dt * 45);
        const pop = Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 38) * 0.18;
        sfxL += pop;
        sfxR += pop;
      }
    }

    // 8. Suspense ping right on «؟» (19.22s)
    if (t >= 19.22 && t < 20.4) {
      const dt = t - 19.22;
      const bell =
        (Math.sin(2 * Math.PI * 587.33 * dt) + 0.35 * Math.sin(2 * Math.PI * 880 * dt)) *
        Math.exp(-dt * 3.2) *
        0.16;
      sfxL += bell;
      sfxR += bell * 0.92;
    }

    const mix = (kick + snap + hat + bass) * grooveGain * voDuck * env;
    L[i] = clamp(mix + pluck * 0.8 * grooveGain * voDuck * env + sfxL * env, -0.96, 0.96);
    R[i] = clamp(mix + pluck * 1.15 * grooveGain * voDuck * env + sfxR * env, -0.96, 0.96);
  }

  writeWavStereo(bedRaw, sr, L, R);

  // Mix with crisp Gemini Charon narration WAVs + loudnorm (-15.5 LUFS, true peak -1.5 dBTP)
  const voFiles = [
    { file: path.join(PUBLIC_DIR, 'audio/camel-poem/vo_1_trim.wav'), atMs: Math.round(CL_TIMING.vo1At * 1000) },
    { file: path.join(PUBLIC_DIR, 'audio/camel-poem/vo_2_trim.wav'), atMs: Math.round(CL_TIMING.vo2At * 1000) },
    { file: path.join(PUBLIC_DIR, 'audio/camel-poem/vo_3_trim.wav'), atMs: Math.round(CL_TIMING.vo3At * 1000) },
    { file: path.join(PUBLIC_DIR, 'audio/camel-poem/vo_4_trim.wav'), atMs: Math.round(CL_TIMING.vo4At * 1000) },
  ];

  const args: string[] = ['-y', '-i', bedRaw];
  for (const v of voFiles) args.push('-i', v.file);

  const filterParts: string[] = [];
  filterParts.push(`[0:a]volume=0.86,lowpass=f=10500[bed]`);
  for (let idx = 0; idx < voFiles.length; idx++) {
    filterParts.push(
      `[${idx + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${voFiles[idx].atMs}|${voFiles[idx].atMs},volume=1.35[v${idx}]`,
    );
  }
  const mixInputs = `[bed]` + voFiles.map((_, idx) => `[v${idx}]`).join('');
  filterParts.push(
    `${mixInputs}amix=inputs=${voFiles.length + 1}:duration=first:dropout_transition=0:normalize=0,loudnorm=I=-15.5:TP=-1.5:LRA=9[out]`,
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[out]',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-t',
    String(dur),
    masterWav,
  );

  await execFileAsync('ffmpeg', args);
  return masterWav;
}
