import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const execFileAsync = promisify(execFile);
const APP_ROOT = process.cwd();
const PUBLIC_DIR = path.resolve(APP_ROOT, 'public');
const OUT_DIR = path.resolve(PUBLIC_DIR, 'renders', 'minbaytayn-proto');

function findChrome(): string | undefined {
  for (const c of [
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/chromium',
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
w,h = 1080,1920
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

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browserExecutable = findChrome();
  const chromiumOptions = { disableWebSecurity: true, enableMultiProcessOnLinux: true };

  console.log('[proto] 1/5 Bundling isolated protoEntry.tsx...');
  const serveUrl = await bundle({
    entryPoint: path.join(APP_ROOT, 'src', 'remotion', 'protoEntry.tsx'),
    publicDir: PUBLIC_DIR,
    onProgress: () => undefined,
  });

  // Render lossless PNG stills for pixel-accurate typography & color inspection
  const stills = [
    { id: 'ProtoOpening', file: 'opening.png' },
    { id: 'ProtoPoetry', file: 'poetry.png' },
    { id: 'ProtoInteraction', file: 'interaction.png' },
    { id: 'ProtoTypeSpecimen', file: 'type-specimen.png' },
  ];
  for (const s of stills) {
    console.log(`[proto] Rendering still ${s.id}...`);
    const comp = await selectComposition({ serveUrl, id: s.id, browserExecutable, chromiumOptions });
    await renderStill({
      composition: comp,
      serveUrl,
      output: path.join(OUT_DIR, s.file),
      imageFormat: 'png',
      browserExecutable,
      chromiumOptions,
    });
  }

  // Build actual mobile viewing size (360×640) side-by-side comparison sheet
  console.log('[proto] 2/5 Building mobile 360×640 side-by-side sheet...');
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    path.join(OUT_DIR, 'opening.png'),
    '-i',
    path.join(OUT_DIR, 'poetry.png'),
    '-i',
    path.join(OUT_DIR, 'interaction.png'),
    '-filter_complex',
    '[0:v]scale=360:640[a];[1:v]scale=360:640[b];[2:v]scale=360:640[c];[a][b][c]hstack=inputs=3[out]',
    '-map',
    '[out]',
    path.join(OUT_DIR, 'mobile-strip.png'),
  ]);

  // Also scale type specimen down to mobile width (360×640)
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    path.join(OUT_DIR, 'type-specimen.png'),
    '-vf',
    'scale=360:640',
    path.join(OUT_DIR, 'type-specimen-mobile.png'),
  ]);

  // Render Prototype Motion Reel (default Remotion yuvj420p for color benchmark baseline)
  console.log('[proto] 3/5 Rendering ProtoReel (15.6s, 468 frames @ 30fps)...');
  const reelComp = await selectComposition({ serveUrl, id: 'ProtoReel', browserExecutable, chromiumOptions });
  const rawMp4 = path.join(OUT_DIR, 'proto-raw-jpeg.mp4');
  const t0 = Date.now();
  let lastPct = -10;
  await renderMedia({
    composition: reelComp,
    serveUrl,
    codec: 'h264',
    imageFormat: 'jpeg',
    outputLocation: rawMp4,
    browserExecutable,
    concurrency: 1,
    crf: 18,
    x264Preset: 'veryfast',
    jpegQuality: 90,
    timeoutInMilliseconds: 300_000,
    chromiumOptions,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 20) {
        lastPct = pct;
        console.log(`[proto] Reel progress: ${pct}% (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
      }
    },
  });

  // Render a short exact color-pipeline comparison from the lossless PNG still!
  // Compare:
  //   (A) Reference PNG (ground truth: Ivory #F5F1E8 = 245,241,232 · Navy #142235 = 20,34,53 · Terracotta #A64B3A = 166,75,58)
  //   (B) Remotion default JPEG-piped mp4 (raw-jpeg) frame at t=5.0s (ProtoPoetry)
  //   (C) Blind -color_range tv re-encode from raw-jpeg (no matrix conversion)
  //   (D) Explicit BT.709 limited TV range directly from lossless PNG
  console.log('[proto] 4/5 Running real FFmpeg color-range validation...');
  const poetryRefPng = path.join(OUT_DIR, 'poetry.png');
  const openingRefPng = path.join(OUT_DIR, 'opening.png');

  // Test (C): Blind tv range re-encode from raw-jpeg
  const blindMp4 = path.join(OUT_DIR, 'test-blind-tv.mp4');
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawMp4,
    '-c:v',
    'libx264',
    '-crf',
    '18',
    '-preset',
    'veryfast',
    '-pix_fmt',
    'yuv420p',
    '-color_range',
    'tv',
    '-movflags',
    '+faststart',
    blindMp4,
  ]);

  // Test (D): Accurate BT.709 limited TV range conversion straight from lossless PNG
  const bt709PngMp4 = path.join(OUT_DIR, 'test-bt709-from-png.mp4');
  await execFileAsync('ffmpeg', [
    '-y',
    '-loop',
    '1',
    '-t',
    '1',
    '-i',
    poetryRefPng,
    '-vf',
    'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '16',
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
    '-movflags',
    '+faststart',
    bt709PngMp4,
  ]);

  // Also test (E): Explicit BT.709 full-range->TV-range proper conversion on ProtoReel
  const finalReelMp4 = path.join(OUT_DIR, 'proto-reel-bt709.mp4');
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    rawMp4,
    '-vf',
    'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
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
    '-movflags',
    '+faststart',
    finalReelMp4,
  ]);

  // Extract frames at t=5.0s (ProtoPoetry ivory background & terracotta rail) to sample exact RGB
  const extractFrame = async (src: string, sec: string, outPng: string) => {
    await execFileAsync('ffmpeg', ['-y', '-ss', sec, '-i', src, '-frames:v', '1', outPng]);
  };
  const fRaw = path.join(OUT_DIR, 'color_raw_jpeg.png');
  const fBlind = path.join(OUT_DIR, 'color_blind_tv.png');
  const fBt709Png = path.join(OUT_DIR, 'color_bt709_png.png');
  const fBt709Reel = path.join(OUT_DIR, 'color_bt709_reel.png');
  await extractFrame(rawMp4, '5.0', fRaw);
  await extractFrame(blindMp4, '5.0', fBlind);
  await extractFrame(bt709PngMp4, '0.2', fBt709Png);
  await extractFrame(finalReelMp4, '5.0', fBt709Reel);

  // Sample coordinates in ProtoPoetry (1080×1920):
  //   - Ivory canvas: (200, 200) -> expected #F5F1E8 = [245, 241, 232]
  //   - Terracotta rail: right edge padX=96, width=3 (x=982, y=800) -> expected #A64B3A = [166, 75, 58]
  //   - Navy canvas (Opening): (200, 200) -> expected #142235 = [20, 34, 53]
  const refIvory = await sampleRgb(poetryRefPng, 200, 200);
  const refTerra = await sampleRgb(poetryRefPng, 982, 800);
  const refNavy = await sampleRgb(openingRefPng, 200, 200);

  const report = {
    expected: {
      ivory: [245, 241, 232],
      terracotta: [166, 75, 58],
      navy: [20, 34, 53],
    },
    refPng: { ivory: refIvory, terracotta: refTerra, navy: refNavy },
    pipelines: {
      rawRemotionJpeg_yuvj420p: {
        ivory: await sampleRgb(fRaw, 200, 200),
        terracotta: await sampleRgb(fRaw, 982, 800),
        deltaIvory: rgbDist(refIvory, await sampleRgb(fRaw, 200, 200)),
        deltaTerra: rgbDist(refTerra, await sampleRgb(fRaw, 982, 800)),
      },
      blindTvReencode_noMatrix: {
        ivory: await sampleRgb(fBlind, 200, 200),
        terracotta: await sampleRgb(fBlind, 982, 800),
        deltaIvory: rgbDist(refIvory, await sampleRgb(fBlind, 200, 200)),
        deltaTerra: rgbDist(refTerra, await sampleRgb(fBlind, 982, 800)),
      },
      explicitBt709_fromPng: {
        ivory: await sampleRgb(fBt709Png, 200, 200),
        terracotta: await sampleRgb(fBt709Png, 982, 800),
        deltaIvory: rgbDist(refIvory, await sampleRgb(fBt709Png, 200, 200)),
        deltaTerra: rgbDist(refTerra, await sampleRgb(fBt709Png, 982, 800)),
      },
      explicitBt709_fromRawReel: {
        ivory: await sampleRgb(fBt709Reel, 200, 200),
        terracotta: await sampleRgb(fBt709Reel, 982, 800),
        deltaIvory: rgbDist(refIvory, await sampleRgb(fBt709Reel, 200, 200)),
        deltaTerra: rgbDist(refTerra, await sampleRgb(fBt709Reel, 982, 800)),
      },
    },
  };

  // Probe the two reel streams
  const probeReel = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'v:0',
    '-show_entries',
    'stream=width,height,r_frame_rate,codec_name,pix_fmt,color_range,color_space,color_primaries,color_transfer',
    '-of',
    'json',
    finalReelMp4,
  ]);
  fs.writeFileSync(
    path.join(OUT_DIR, 'color-report.json'),
    JSON.stringify({ ...report, bt709ReelStream: JSON.parse(probeReel.stdout) }, null, 2),
  );
  console.log('[proto] 5/5 DONE:', JSON.stringify(report, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  run().catch((err) => {
    console.error('[proto] FAILED:', err);
    process.exit(1);
  });
}
