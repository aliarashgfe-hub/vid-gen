import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { MG_DURATION_SEC, buildNajdaMotionAudio } from './najdaMotionAudio.ts';

const execFileAsync = promisify(execFile);
const APP_ROOT = process.cwd();
const PUBLIC_DIR = path.resolve(APP_ROOT, 'public');
const RENDERS_DIR = path.resolve(PUBLIC_DIR, 'renders');

function findChromeExecutable(): string | undefined {
  const candidates = [
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

export async function renderNajdaMotionSuite(jobId = 'najda-mg') {
  const jobDir = path.join(RENDERS_DIR, jobId);
  const framesDir = path.join(jobDir, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });

  const masterWav = path.join(PUBLIC_DIR, 'audio', 'najda-mg', 'master_najda_mg.wav');
  if (fs.existsSync(masterWav) && fs.statSync(masterWav).size > 100_000) {
    console.log('[najda-mg] 1/5 Reusing existing master_najda_mg.wav');
  } else {
    console.log('[najda-mg] 1/5 Synthesizing motion-synced audio (shutter whooshes + ticks + Gemini VO)...');
    await buildNajdaMotionAudio();
  }

  console.log('[najda-mg] 2/5 Bundling Remotion 2D motion graphics project...');
  const entryPoint = path.join(APP_ROOT, 'src', 'remotion', 'index.ts');
  const bundleLocation = await bundle({
    entryPoint,
    publicDir: PUBLIC_DIR,
    onProgress: () => undefined,
  });

  const browserExecutable = findChromeExecutable();
  const chromiumOptions = {
    disableWebSecurity: true,
    enableMultiProcessOnLinux: true,
  };

  console.log('[najda-mg] 3/5 Rendering Swiss-Editorial Cover (NajdaCover)...');
  const coverComp = await selectComposition({
    serveUrl: bundleLocation,
    id: 'NajdaCover',
    browserExecutable,
    chromiumOptions,
  });
  await renderStill({
    composition: coverComp,
    serveUrl: bundleLocation,
    output: path.join(jobDir, 'cover.jpg'),
    imageFormat: 'jpeg',
    jpegQuality: 94,
    browserExecutable,
    chromiumOptions,
  });

  console.log('[najda-mg] 4/5 Rendering Swiss-Editorial Answer Card (NajdaAnswer)...');
  const answerComp = await selectComposition({
    serveUrl: bundleLocation,
    id: 'NajdaAnswer',
    browserExecutable,
    chromiumOptions,
  });
  await renderStill({
    composition: answerComp,
    serveUrl: bundleLocation,
    output: path.join(jobDir, 'answer.jpg'),
    imageFormat: 'jpeg',
    jpegQuality: 94,
    browserExecutable,
    chromiumOptions,
  });

  console.log('[najda-mg] 5/5 Rendering Full HD 2D Motion Graphics MP4 (NajdaFilm)...');
  const filmComp = await selectComposition({
    serveUrl: bundleLocation,
    id: 'NajdaFilm',
    browserExecutable,
    chromiumOptions,
  });
  const outputMp4 = path.join(jobDir, 'output.mp4');
  const t0 = Date.now();
  let lastPct = -5;
  await renderMedia({
    composition: filmComp,
    serveUrl: bundleLocation,
    codec: 'h264',
    audioCodec: 'aac',
    outputLocation: outputMp4,
    browserExecutable,
    concurrency: 1,
    crf: 19,
    x264Preset: 'veryfast',
    pixelFormat: 'yuv420p',
    jpegQuality: 88,
    timeoutInMilliseconds: 300_000,
    chromiumOptions,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 5) {
        lastPct = pct;
        const elapsed = ((Date.now() - t0) / 1000).toFixed(0);
        console.log(`[najda-mg] Render progress: ${pct}% (${elapsed}s)`);
      }
    },
  });

  // Probe final MP4
  const { stdout: probeRaw } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    outputMp4,
  ]);
  const probe = JSON.parse(probeRaw) as {
    format?: { duration?: string; size?: string; bit_rate?: string };
    streams?: Array<{
      codec_type?: string;
      codec_name?: string;
      width?: number;
      height?: number;
      sample_rate?: string;
      channels?: number;
    }>;
  };
  const vStream = probe.streams?.find((s) => s.codec_type === 'video');
  const aStream = probe.streams?.find((s) => s.codec_type === 'audio');

  // Extract 12 frames (2 moments per scene + transition midpoints!) to inspect MOTION & typography
  const moments = [
    { label: '01a · Hook Open', timeSec: 0.7 },
    { label: '01b · Hook Settled', timeSec: 1.85 },
    { label: '02a · Squeeze Start', timeSec: 4.55 },
    { label: '02b · Walls Locked', timeSec: 6.1 },
    { label: '03a · Sonar Pulse', timeSec: 8.6 },
    { label: '03b · Broken Path', timeSec: 10.4 },
    { label: '04a · Shells Open', timeSec: 12.6 },
    { label: '04b · Calm Core', timeSec: 14.8 },
    { label: '05a · Dial Tick', timeSec: 16.9 },
    { label: '05b · Vermilion Peak', timeSec: 18.6 },
    { label: '06a · Broadsheet', timeSec: 20.4 },
    { label: '06b · Mystery Final', timeSec: 22.6 },
  ];

  for (let i = 0; i < moments.length; i++) {
    const outJpg = path.join(framesDir, `kf-${String(i + 1).padStart(2, '0')}.jpg`);
    await execFileAsync('ffmpeg', [
      '-y',
      '-ss',
      String(moments[i].timeSec),
      '-i',
      outputMp4,
      '-vf',
      'scale=540:-1,format=yuvj420p',
      '-frames:v',
      '1',
      '-q:v',
      '2',
      outJpg,
    ]);
  }

  // 4×3 motion-progression contact sheet
  const sheetPath = path.join(framesDir, 'contact-sheet.jpg');
  const inputs = moments.flatMap((_, i) => [
    '-i',
    path.join(framesDir, `kf-${String(i + 1).padStart(2, '0')}.jpg`),
  ]);
  const scaled = moments.map((_, i) => `[${i}:v]scale=360:640[v${i}]`).join(';');
  const xstack =
    moments.map((_, i) => `[v${i}]`).join('') +
    'xstack=inputs=12:layout=0_0|360_0|720_0|1080_0|0_640|360_640|720_640|1080_640|0_1280|360_1280|720_1280|1080_1280,format=yuvj420p[out]';
  await execFileAsync('ffmpeg', [
    '-y',
    ...inputs,
    '-filter_complex',
    `${scaled};${xstack}`,
    '-map',
    '[out]',
    '-q:v',
    '2',
    sheetPath,
  ]);

  // Also grab a mid-transition frame (Scene 03->04 iris wipe) to visually confirm wipe smoothness!
  await execFileAsync('ffmpeg', [
    '-y',
    '-ss',
    '11.22',
    '-i',
    outputMp4,
    '-vf',
    'scale=540:-1,format=yuvj420p',
    '-frames:v',
    '1',
    '-q:v',
    '2',
    path.join(framesDir, 'transition-iris.jpg'),
  ]);

  const summary = {
    jobId,
    style: 'swiss-editorial-2d-motion-graphics',
    aiImagesInVideo: 0,
    durationSec: Number(Number(probe.format?.duration ?? MG_DURATION_SEC).toFixed(2)),
    sizeBytes: Number(probe.format?.size ?? fs.statSync(outputMp4).size),
    bitrateKbps: Math.round(Number(probe.format?.bit_rate ?? 0) / 1000),
    width: vStream?.width ?? 1080,
    height: vStream?.height ?? 1920,
    videoCodec: vStream?.codec_name ?? 'h264',
    audioCodec: aStream?.codec_name ?? 'aac',
    audioSampleRate: Number(aStream?.sample_rate ?? 48000),
    audioChannels: Number(aStream?.channels ?? 2),
    coverPath: `/renders/${jobId}/cover.jpg`,
    answerPath: `/renders/${jobId}/answer.jpg`,
    videoPath: `/renders/${jobId}/output.mp4`,
    contactSheetPath: `/renders/${jobId}/frames/contact-sheet.jpg`,
  };
  fs.writeFileSync(path.join(jobDir, 'meta.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('[najda-mg] DONE:', JSON.stringify(summary, null, 2));
  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  renderNajdaMotionSuite('najda-mg').catch((err) => {
    console.error('[najda-mg] FAILED:', err);
    process.exit(1);
  });
}
