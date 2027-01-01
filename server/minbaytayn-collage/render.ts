import { bundle } from '@remotion/bundler';
import { renderFrames, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { APP_ROOT, PUBLIC_DIR, RENDERS_DIR, execFileAsync } from '../config.ts';
import { buildCollageAudio } from './audio.ts';

function findBrowserExecutable(): string | undefined {
  const candidates = [
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

async function run(): Promise<void> {
  const jobId = 'minbaytayn-collage';
  const outDir = path.join(RENDERS_DIR, jobId);
  const framesDir = path.join(outDir, 'frames');
  const tmpPngDir = `/tmp/mb-png-${jobId}`;

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.rmSync(tmpPngDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(tmpPngDir, { recursive: true });

  console.log('[collage] 1/6 Building energetic 108 BPM editorial audio...');
  const masterWav = await buildCollageAudio();
  console.log('[collage] Audio ready:', masterWav);

  console.log('[collage] 2/6 Bundling Remotion project...');
  const serveUrl = await bundle({
    entryPoint: path.join(APP_ROOT, 'src', 'remotion', 'index.ts'),
    publicDir: PUBLIC_DIR,
    webpackOverride: (cfg) => cfg,
  });

  const browserExecutable = findBrowserExecutable();
  const chromiumOptions = {
    disableWebSecurity: true,
    enableMultiProcessOnLinux: true,
  };

  // Render Cover & Answer stills
  console.log('[collage] 3/6 Rendering Cover & Answer cards...');
  for (const [compId, baseName] of [
    ['CollageCover', 'cover'],
    ['CollageAnswer', 'answer'],
  ] as const) {
    const comp = await selectComposition({
      serveUrl,
      id: compId,
      inputProps: {},
      browserExecutable,
      chromiumOptions,
    });
    const pngOut = `/tmp/${jobId}-${baseName}.png`;
    const jpgOut = path.join(outDir, `${baseName}.jpg`);
    await renderStill({
      composition: comp,
      serveUrl,
      output: pngOut,
      imageFormat: 'png',
      inputProps: {},
      browserExecutable,
      chromiumOptions,
    });
    await execFileAsync('ffmpeg', ['-y', '-i', pngOut, '-q:v', '2', jpgOut]);
    fs.rmSync(pngOut, { force: true });
  }

  // Render full lossless PNG sequence at concurrency: 1
  console.log('[collage] 4/6 Rendering lossless PNG frame sequence (750 frames)...');
  const filmComp = await selectComposition({
    serveUrl,
    id: 'CollageFilm',
    inputProps: {},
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
    timeoutInMilliseconds: 360_000,
    onFrameUpdate: (rendered) => {
      const pct = Math.floor((rendered / filmComp.durationInFrames) * 100);
      if (pct >= lastPct + 10) {
        lastPct = pct;
        console.log(
          `[collage] Frames: ${pct}% (${rendered}/${filmComp.durationInFrames}, ${(
            (Date.now() - t0) /
            1000
          ).toFixed(0)}s)`,
        );
      }
    },
    onStart: () => undefined,
  });

  const pngFiles = fs.readdirSync(tmpPngDir).filter((f) => f.endsWith('.png')).sort();
  if (pngFiles.length === 0) throw new Error('No PNG frames generated');
  const patternMatch = pngFiles[0].match(/^(.+?)(\d+)\.png$/);
  const inputPattern = patternMatch
    ? path.join(tmpPngDir, `${patternMatch[1]}%0${patternMatch[2].length}d.png`)
    : path.join(tmpPngDir, 'element-%03d.png');

  // Encode explicit BT.709 TV range yuv420p H.264 MP4 + AAC 48kHz stereo
  console.log('[collage] 5/6 Encoding BT.709 yuv420p MP4...');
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
    '-pix_fmt',
    'yuv420p',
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
    '-movflags',
    '+faststart',
    '-shortest',
    outputMp4,
  ]);

  // Clean up temporary PNG directory
  fs.rmSync(tmpPngDir, { recursive: true, force: true });

  // Extract QA keyframes + 4x2 contact sheet + mobile preview strip
  console.log('[collage] 6/6 Extracting QA keyframes & metadata...');
  const kfTimes = [1.1, 3.6, 5.2, 8.2, 12.8, 16.8, 19.6, 21.8, 24.1];
  for (let i = 0; i < kfTimes.length; i++) {
    const outKf = path.join(framesDir, `kf-${String(i + 1).padStart(2, '0')}.jpg`);
    await execFileAsync('ffmpeg', [
      '-y',
      '-ss',
      String(kfTimes[i]),
      '-i',
      outputMp4,
      '-frames:v',
      '1',
      '-q:v',
      '2',
      outKf,
    ]);
  }

  // Contact sheet (3x3)
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    path.join(framesDir, 'kf-%02d.jpg'),
    '-vf',
    'scale=360:640,tile=3x3:padding=12:margin=12:color=0x0D1726',
    '-frames:v',
    '1',
    '-q:v',
    '2',
    path.join(framesDir, 'contact-sheet.jpg'),
  ]);

  // Probe final MP4
  const { stdout: probeOut } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,pix_fmt,color_range,color_space,color_transfer,color_primaries,sample_rate,channels',
    '-of',
    'json',
    outputMp4,
  ]);
  const probe = JSON.parse(probeOut) as {
    format: { duration: string; size: string; bit_rate: string };
    streams: Array<Record<string, unknown>>;
  };
  const vStream = probe.streams.find((s) => s.width);
  const aStream = probe.streams.find((s) => s.sample_rate);

  const meta = {
    jobId,
    series: 'من بيتين',
    style: 'high-energy-editorial-paper-cutout-collage',
    durationSec: Number(Number(probe.format.duration).toFixed(2)),
    sizeBytes: Number(probe.format.size),
    bitrateKbps: Math.round(Number(probe.format.bit_rate) / 1000),
    width: vStream?.width ?? 1080,
    height: vStream?.height ?? 1920,
    fps: 30,
    videoCodec: vStream?.codec_name ?? 'h264',
    pixFmt: vStream?.pix_fmt ?? 'yuv420p',
    colorRange: vStream?.color_range ?? 'tv',
    colorSpace: vStream?.color_space ?? 'bt709',
    audioCodec: aStream?.codec_name ?? 'aac',
    sampleRate: Number(aStream?.sample_rate ?? 48000),
    channels: Number(aStream?.channels ?? 2),
    renderedAt: new Date().toISOString(),
  };

  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');
  console.log('[collage] DONE!', JSON.stringify(meta, null, 2));
}

run().catch((err) => {
  console.error('[collage] FATAL:', err);
  process.exit(1);
});
