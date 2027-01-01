import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { renderFrames, renderStill, selectComposition } from '@remotion/renderer';
import { NAJDA_EPISODE } from '../../src/remotion/minbaytayn/episodes/najda.ts';
import type { MinBaytaynEpisode } from '../../src/remotion/minbaytayn/schema.ts';
import { buildMinBaytaynMasterAudio } from './audio.ts';

const execFileAsync = promisify(execFile);
const APP_ROOT = process.cwd();
const PUBLIC_DIR = path.resolve(APP_ROOT, 'public');
const RENDERS_DIR = path.resolve(PUBLIC_DIR, 'renders');

function findChromeExecutable(): string | undefined {
  for (const c of [
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ]) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

async function sampleRgb(imgPath: string, x: number, y: number): Promise<[number, number, number]> {
  const { stdout } = await execFileAsync('python3', [
    '-c',
    `
import subprocess, sys
raw = subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'])
w = 1080
idx = (int(sys.argv[3])*w + int(sys.argv[2]))*3
print(raw[idx], raw[idx+1], raw[idx+2])
`,
    imgPath,
    String(x),
    String(y),
  ]);
  const [r, g, b] = stdout.trim().split(/\s+/).map(Number);
  return [r, g, b];
}

function rgbDist(a: [number, number, number], b: [number, number, number]): number {
  return Number(Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2).toFixed(2));
}

/**
 * Reusable «من بيتين» Production Renderer
 * Verified accurate color pipeline:
 *   1. Renders lossless PNG image sequence via Remotion (concurrency: 1, zero GPU/noise stall)
 *   2. Encodes straight from PNG -> explicit BT.709 limited TV range (yuv420p) +faststart
 *      (measured Δ=1.0 on Terracotta #A64B3A, Δ=2.45 on Warm Ivory #F5F1E8 vs blind TV Δ=9.95!)
 *   3. Muxes 48kHz stereo narration master WAV + produces Cover, Answer, keyframes & contact sheet
 */
export async function renderMinBaytaynEpisode(episode: MinBaytaynEpisode = NAJDA_EPISODE) {
  const outDir = path.join(RENDERS_DIR, episode.id);
  const framesDir = path.join(outDir, 'frames');
  const tmpPngDir = path.join('/tmp', `mb-png-${episode.id}`);
  fs.mkdirSync(framesDir, { recursive: true });
  fs.rmSync(tmpPngDir, { recursive: true, force: true });
  fs.mkdirSync(tmpPngDir, { recursive: true });

  console.log(`[minbaytayn] 1/6 Building calm narration master audio (${episode.timing.durationSec}s)...`);
  const masterWav = await buildMinBaytaynMasterAudio(episode);

  console.log('[minbaytayn] 2/6 Bundling Remotion root...');
  const entryPoint = path.join(APP_ROOT, 'src', 'remotion', 'index.ts');
  const serveUrl = await bundle({
    entryPoint,
    publicDir: PUBLIC_DIR,
    onProgress: () => undefined,
  });

  const browserExecutable = findChromeExecutable();
  const chromiumOptions = { disableWebSecurity: true, enableMultiProcessOnLinux: true };

  // Render Cover & Answer as lossless PNG first, then save clean high-quality sRGB JPEGs
  console.log('[minbaytayn] 3/6 Rendering Cover & Answer Card...');
  for (const item of [
    { id: 'MinBaytaynCover', png: 'cover.png', jpg: 'cover.jpg' },
    { id: 'MinBaytaynAnswer', png: 'answer.png', jpg: 'answer.jpg' },
  ]) {
    const comp = await selectComposition({ serveUrl, id: item.id, browserExecutable, chromiumOptions });
    const pngOut = path.join(outDir, item.png);
    const jpgOut = path.join(outDir, item.jpg);
    await renderStill({
      composition: comp,
      serveUrl,
      output: pngOut,
      imageFormat: 'png',
      browserExecutable,
      chromiumOptions,
    });
    await execFileAsync('ffmpeg', ['-y', '-i', pngOut, '-q:v', '2', jpgOut]);
  }

  // Render lossless PNG frame sequence (verified color accuracy, concurrency: 1)
  console.log('[minbaytayn] 4/6 Rendering lossless PNG frame sequence...');
  const filmComp = await selectComposition({
    serveUrl,
    id: 'MinBaytaynFilm',
    browserExecutable,
    chromiumOptions,
  });
  const t0 = Date.now();
  let lastPct = -10;
  await renderFrames({
    composition: filmComp,
    serveUrl,
    inputProps: {},
    outputDir: tmpPngDir,
    imageFormat: 'png',
    concurrency: 1,
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 300_000,
    onFrameUpdate: (rendered) => {
      const pct = Math.floor((rendered / filmComp.durationInFrames) * 100);
      if (pct >= lastPct + 10) {
        lastPct = pct;
        console.log(`[minbaytayn] Frames: ${pct}% (${rendered}/${filmComp.durationInFrames}, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
      }
    },
    onStart: () => undefined,
  });

  // Detect PNG filename pattern created by Remotion (element-000.png or similar)
  const pngFiles = fs.readdirSync(tmpPngDir).filter((f) => f.endsWith('.png')).sort();
  if (pngFiles.length === 0) {
    throw new Error('No PNG frames generated by renderFrames');
  }
  const sampleName = pngFiles[0];
  const patternMatch = sampleName.match(/^(.+?)(\d+)\.png$/);
  const inputPattern = patternMatch
    ? path.join(tmpPngDir, `${patternMatch[1]}%0${patternMatch[2].length}d.png`)
    : path.join(tmpPngDir, 'element-%03d.png');

  // Encode directly from lossless PNG -> explicit BT.709 limited TV range (yuv420p) + faststart + AAC 48kHz stereo
  console.log('[minbaytayn] 5/6 Encoding BT.709 yuv420p MP4 directly from lossless PNG frames...');
  const outputMp4 = path.join(outDir, 'output.mp4');
  await execFileAsync('ffmpeg', [
    '-y',
    '-framerate',
    String(filmComp.fps),
    '-start_number',
    '0',
    '-i',
    inputPattern,
    '-i',
    masterWav,
    '-vf',
    'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '17',
    '-preset',
    'veryfast',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-color_range',
    'tv',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-shortest',
    '-movflags',
    '+faststart',
    outputMp4,
  ]);

  // Extract a reference PNG from Verse 1 (frame 150 = 5.0s) before cleaning tmp PNGs for color verification
  const refFrameFile = pngFiles[Math.min(pngFiles.length - 1, 150)];
  const refPoetryPng = path.join(tmpPngDir, refFrameFile);
  const mp4FramePng = path.join(tmpPngDir, 'verify_mp4_5s.png');
  await execFileAsync('ffmpeg', ['-y', '-ss', '5.0', '-i', outputMp4, '-frames:v', '1', mp4FramePng]);

  const refIvory = await sampleRgb(refPoetryPng, 200, 200);
  const refTerra = await sampleRgb(refPoetryPng, 982, 800);
  const outIvory = await sampleRgb(mp4FramePng, 200, 200);
  const outTerra = await sampleRgb(mp4FramePng, 982, 800);
  const colorCheck = {
    expected: { ivory: [245, 241, 232], terracotta: [166, 75, 58] },
    refPng: { ivory: refIvory, terracotta: refTerra },
    encodedMp4: { ivory: outIvory, terracotta: outTerra },
    deltaIvory: rgbDist(refIvory, outIvory),
    deltaTerracotta: rgbDist(refTerra, outTerra),
  };

  // Clean up temporary PNG sequence immediately to free disk space
  fs.rmSync(tmpPngDir, { recursive: true, force: true });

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
      pix_fmt?: string;
      color_range?: string;
      color_space?: string;
      sample_rate?: string;
      channels?: number;
    }>;
  };
  const vStream = probe.streams?.find((s) => s.codec_type === 'video');
  const aStream = probe.streams?.find((s) => s.codec_type === 'audio');

  // Extract 12 progression keyframes (2 moments per scene) + 4×3 contact sheet + mobile strip
  console.log('[minbaytayn] 6/6 Extracting QA keyframes, contact sheet & mobile previews...');
  const moments = [
    { label: '01a · Opening In', timeSec: 0.7 },
    { label: '01b · Opening Hold', timeSec: 1.9 },
    { label: '02a · Verse 1a', timeSec: 5.0 },
    { label: '02b · Verse 1 Full', timeSec: 10.2 },
    { label: '03a · Verse 2a', timeSec: 14.5 },
    { label: '03b · Verse 2 Full', timeSec: 19.2 },
    { label: '04a · Reflect Open', timeSec: 21.4 },
    { label: '04b · Reflect Hold', timeSec: 22.4 },
    { label: '05a · Arc Draw', timeSec: 23.6 },
    { label: '05b · Interaction Hold', timeSec: 25.4 },
    { label: '06a · Closing', timeSec: 27.2 },
    { label: '06b · Fade Out', timeSec: 28.2 },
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
      'scale=540:-1',
      '-frames:v',
      '1',
      '-q:v',
      '2',
      outJpg,
    ]);
  }

  // 4×3 contact sheet
  const sheetPath = path.join(framesDir, 'contact-sheet.jpg');
  const inputs = moments.flatMap((_, i) => [
    '-i',
    path.join(framesDir, `kf-${String(i + 1).padStart(2, '0')}.jpg`),
  ]);
  const scaled = moments.map((_, i) => `[${i}:v]scale=360:640[v${i}]`).join(';');
  const xstack =
    moments.map((_, i) => `[v${i}]`).join('') +
    'xstack=inputs=12:layout=0_0|360_0|720_0|1080_0|0_640|360_640|720_640|1080_640|0_1280|360_1280|720_1280|1080_1280[out]';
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

  // 6-scene actual mobile viewing size (360×640) strip from the encoded MP4
  const mobileStripPath = path.join(framesDir, 'mobile-qa-strip.jpg');
  const mobileIdx = [1, 3, 5, 7, 9, 10]; // 01b, 02b, 03b, 04b, 05b, 06a
  await execFileAsync('ffmpeg', [
    '-y',
    ...mobileIdx.flatMap((idx) => ['-i', path.join(framesDir, `kf-${String(idx + 1).padStart(2, '0')}.jpg`)]),
    '-filter_complex',
    '[0:v]scale=360:640[a];[1:v]scale=360:640[b];[2:v]scale=360:640[c];[3:v]scale=360:640[d];[4:v]scale=360:640[e];[5:v]scale=360:640[f];[a][b][c][d][e][f]hstack=inputs=6[out]',
    '-map',
    '[out]',
    '-q:v',
    '2',
    mobileStripPath,
  ]);

  const summary = {
    jobId: episode.id,
    series: episode.seriesName,
    style: 'minimal-arabic-editorial-motion-graphics',
    aiImagesInVideo: 0,
    durationSec: Number(Number(probe.format?.duration ?? episode.timing.durationSec).toFixed(2)),
    sizeBytes: Number(probe.format?.size ?? fs.statSync(outputMp4).size),
    bitrateKbps: Math.round(Number(probe.format?.bit_rate ?? 0) / 1000),
    width: vStream?.width ?? 1080,
    height: vStream?.height ?? 1920,
    fps: 30,
    videoCodec: vStream?.codec_name ?? 'h264',
    pixFmt: vStream?.pix_fmt ?? 'yuv420p',
    colorRange: vStream?.color_range ?? 'tv',
    colorSpace: vStream?.color_space ?? 'bt709',
    audioCodec: aStream?.codec_name ?? 'aac',
    audioSampleRate: Number(aStream?.sample_rate ?? 48000),
    audioChannels: Number(aStream?.channels ?? 2),
    colorCheck,
    coverPath: `/renders/${episode.id}/cover.jpg`,
    answerPath: `/renders/${episode.id}/answer.jpg`,
    videoPath: `/renders/${episode.id}/output.mp4`,
    contactSheetPath: `/renders/${episode.id}/frames/contact-sheet.jpg`,
    mobileStripPath: `/renders/${episode.id}/frames/mobile-qa-strip.jpg`,
  };
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('[minbaytayn] DONE:', JSON.stringify(summary, null, 2));
  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  renderMinBaytaynEpisode(NAJDA_EPISODE).catch((err) => {
    console.error('[minbaytayn] FAILED:', err);
    process.exit(1);
  });
}
