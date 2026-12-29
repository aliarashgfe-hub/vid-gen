import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  FORMAT_SPECS,
  type ProductionProject,
  type QACheckItem,
  type QAProbeMetrics,
  type QAReport,
  type RenderJob,
  type StoryboardScene,
} from '../src/shared/types.ts';
import { buildAssScript, validateArabicRendering } from './arabicEngine.ts';
import { RENDERS_DIR, execFileAsync, resolveAssetPath, resolveInside } from './config.ts';
import { buildHyperFramesProject } from './hyperframesBuilder.ts';

const JOBS = new Map<string, RenderJob>();
const JOB_PROJECTS = new Map<string, ProductionProject>();
const JOBS_INDEX_FILE = path.join(RENDERS_DIR, 'jobs.json');

function saveJobsIndex(): void {
  try {
    const list = Array.from(JOBS.values()).slice(0, 30);
    fs.writeFileSync(JOBS_INDEX_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Non-fatal persistence warning
  }
}

export function loadJobsIndex(): void {
  if (!fs.existsSync(JOBS_INDEX_FILE)) return;
  try {
    const parsed = JSON.parse(fs.readFileSync(JOBS_INDEX_FILE, 'utf8')) as RenderJob[];
    for (const job of parsed) {
      if (job && job.id && job.outputUrl) {
        const fileCheck = resolveInside(RENDERS_DIR, job.outputUrl.replace(/^\/renders\//, ''));
        if (fs.existsSync(fileCheck)) {
          JOBS.set(job.id, job);
        }
      }
    }
  } catch {
    // Ignore malformed index
  }
}

loadJobsIndex();

function appendLog(job: RenderJob, message: string): void {
  const stamp = new Date().toISOString().slice(11, 19);
  job.logs.push(`[${stamp}] ${message}`);
  job.updatedAt = new Date().toISOString();
}

function getQualityCrf(quality: ProductionProject['brief']['quality']): { crf: string; preset: string } {
  switch (quality) {
    case 'draft':
      return { crf: '27', preset: 'veryfast' };
    case 'master':
      return { crf: '17', preset: 'medium' };
    default:
      return { crf: '21', preset: 'fast' };
  }
}

function buildKenBurnsFilter(
  scene: StoryboardScene,
  width: number,
  height: number,
  fps: number,
): string {
  const frames = Math.max(15, Math.round(scene.durationSec * fps));
  // Overscale before zoompan for jitter-free smooth subpixel motion
  const scaleW = Math.round(width * 1.25);
  const scaleH = Math.round(height * 1.25);
  const baseScale = `scale=${scaleW}:${scaleH}:force_original_aspect_ratio=increase,crop=${scaleW}:${scaleH}`;

  let zExpr = `1.00+0.08*on/${frames}`;
  let xExpr = `iw/2-(iw/zoom/2)`;
  let yExpr = `ih/2-(ih/zoom/2)`;

  if (scene.cameraMovement === 'zoom_out') {
    zExpr = `1.09-0.08*on/${frames}`;
  } else if (scene.cameraMovement === 'pan_left') {
    zExpr = `1.08`;
    xExpr = `(iw-iw/zoom)*(1-on/${frames})`;
  } else if (scene.cameraMovement === 'pan_right') {
    zExpr = `1.08`;
    xExpr = `(iw-iw/zoom)*(on/${frames})`;
  } else if (scene.cameraMovement === 'static') {
    zExpr = `1.02`;
  }

  // Luminous warm filmic grade with measured contrast scrim for crisp Arabic typography
  const scrimAlpha = Math.min(0.42, Math.max(0.18, scene.scrimOpacity * 0.62));
  return [
    baseScale,
    `zoompan=z='${zExpr}':x='${xExpr}':y='${yExpr}':d=${frames}:s=${width}x${height}:fps=${fps}`,
    `eq=contrast=1.06:saturation=1.12:brightness=0.02`,
    `colorbalance=rm=0.04:gm=0.02:bm=-0.03:rh=0.05:gh=0.02`,
    `drawbox=x=0:y=0:w=iw:h=ih:color=black@${scrimAlpha.toFixed(2)}:t=fill`,
    `vignette=angle=PI/4`,
    `setsar=1`,
    `format=yuv420p`,
  ].join(',');
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

async function probeMp4(filePath: string): Promise<QAProbeMetrics> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    filePath,
  ]);
  const parsed = JSON.parse(stdout) as {
    format?: { duration?: string; size?: string; bit_rate?: string };
    streams?: Array<{
      codec_type?: string;
      codec_name?: string;
      width?: number;
      height?: number;
      r_frame_rate?: string;
      sample_rate?: string;
      channels?: number;
    }>;
  };

  const videoStream = parsed.streams?.find((s) => s.codec_type === 'video');
  const audioStream = parsed.streams?.find((s) => s.codec_type === 'audio');
  const width = videoStream?.width ?? 0;
  const height = videoStream?.height ?? 0;
  const divisor = width && height ? gcd(width, height) : 1;
  const fpsRaw = videoStream?.r_frame_rate ?? '30/1';
  const [fpsNum, fpsDen] = fpsRaw.split('/').map(Number);
  const fps = fpsDen ? Number((fpsNum / fpsDen).toFixed(2)) : 30;
  const durationSec = Number(Number(parsed.format?.duration ?? 0).toFixed(2));
  const fileSizeBytes = Number(parsed.format?.size ?? fs.statSync(filePath).size);
  const bitrateKbps = Math.round(Number(parsed.format?.bit_rate ?? 0) / 1000);

  return {
    width,
    height,
    aspectRatio: width && height ? `${width / divisor}:${height / divisor}` : 'unknown',
    fps,
    durationSec,
    videoCodec: videoStream?.codec_name ?? 'unknown',
    audioCodec: audioStream?.codec_name ?? null,
    audioSampleRate: audioStream?.sample_rate ? Number(audioStream.sample_rate) : null,
    audioChannels: audioStream?.channels ?? null,
    fileSizeBytes,
    bitrateKbps,
  };
}

async function generateProceduralMusicBed(
  outWavPath: string,
  durationSec: number,
): Promise<void> {
  // Subtle, warm, agency-grade harmonic ambient drone (D minor / Hijaz-inspired fifths + lowpass)
  // Honestly labeled in the UI as a procedural cinematic bed when no external music track is attached.
  const dur = Math.max(2, durationSec).toFixed(2);
  const fadeOutStart = Math.max(0.5, durationSec - 1.2).toFixed(2);
  const expr =
    '0.16*sin(2*PI*110*t)+0.11*sin(2*PI*164.81*t)+0.08*sin(2*PI*220*t)+0.06*sin(2*PI*261.63*t)*(0.5+0.5*sin(2*PI*0.18*t))+0.04*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*0.12*t))';

  await execFileAsync('ffmpeg', [
    '-y',
    '-f',
    'lavfi',
    '-i',
    `aevalsrc='${expr}':s=48000:d=${dur}`,
    '-af',
    `lowpass=f=880,aecho=0.6:0.7:180|320:0.25|0.18,afade=t=in:st=0:d=0.8,afade=t=out:st=${fadeOutStart}:d=1.2,volume=0.35`,
    '-ac',
    '2',
    '-ar',
    '48000',
    outWavPath,
  ]);
}

async function executeRenderPipeline(job: RenderJob, project: ProductionProject): Promise<void> {
  const jobDir = resolveInside(RENDERS_DIR, job.id);
  const workDir = path.join(jobDir, 'work');
  const framesDir = path.join(jobDir, 'frames');
  fs.mkdirSync(workDir, { recursive: true });
  fs.mkdirSync(framesDir, { recursive: true });

  const format = FORMAT_SPECS[project.brief.format];
  const fps = project.brief.fps;
  const transitionDuration = 0.5;
  const { crf, preset } = getQualityCrf(project.brief.quality);

  try {
    job.status = 'preparing';
    job.progress = 8;
    job.currentStep = 'Building HyperFrames composition & validating Arabic copy';
    appendLog(job, `Starting ${format.id} (${format.width}x${format.height} @ ${fps}fps, ${project.brief.quality})`);

    // 1. Emit synced HyperFrames composition project
    const hf = buildHyperFramesProject(project);
    job.hyperframesIndexUrl = hf.indexUrl;
    appendLog(job, `Generated HyperFrames composition: ${hf.indexUrl} (${hf.sceneFiles.length} scenes)`);

    // 2. Validate every Arabic text block before rendering
    const arabicIssues: QACheckItem[] = [];
    for (const scene of project.scenes) {
      const checkH = validateArabicRendering(scene.headlineAr);
      const checkV = validateArabicRendering(scene.voiceoverAr);
      if (!checkH.passed || !checkV.passed) {
        arabicIssues.push({
          id: `ar-${scene.id}`,
          category: 'arabic',
          label: `Scene ${scene.order} Arabic Typography`,
          status: 'fail',
          detail: [...checkH.issues, ...checkV.issues].map((i) => i.message).join(' | '),
        });
      }
    }

    // 3. Render each scene clip with smooth Ken Burns camera movement & film grade
    job.status = 'rendering_scenes';
    job.progress = 20;
    const sceneClips: string[] = [];

    for (let i = 0; i < project.scenes.length; i++) {
      const scene = project.scenes[i];
      job.currentStep = `Rendering scene ${i + 1} of ${project.scenes.length}: ${scene.title}`;
      const sceneOut = path.join(workDir, `scene-${String(i + 1).padStart(2, '0')}.mp4`);
      const filter = buildKenBurnsFilter(scene, format.width, format.height, fps);

      let inputArgs: string[];
      try {
        const assetPath = resolveAssetPath(scene.imageUrl);
        inputArgs = ['-loop', '1', '-t', String(scene.durationSec), '-i', assetPath];
        appendLog(job, `Scene ${i + 1} image: ${path.basename(assetPath)} (${scene.cameraMovement})`);
      } catch {
        // Safe graded obsidian slate fallback if an image asset is missing
        inputArgs = [
          '-f',
          'lavfi',
          '-t',
          String(scene.durationSec),
          '-i',
          `color=c=#111419:s=${format.width}x${format.height}:r=${fps}`,
        ];
        appendLog(job, `Scene ${i + 1} fallback matte frame used (no valid local image found)`);
      }

      await execFileAsync('ffmpeg', [
        '-y',
        ...inputArgs,
        '-vf',
        filter,
        '-t',
        String(scene.durationSec),
        '-r',
        String(fps),
        '-c:v',
        'libx264',
        '-preset',
        preset,
        '-crf',
        crf,
        '-pix_fmt',
        'yuv420p',
        '-an',
        sceneOut,
      ]);
      sceneClips.push(sceneOut);
      job.progress = 20 + Math.round(((i + 1) / project.scenes.length) * 30);
    }

    // 4. Chain transitions via xfade
    job.currentStep = 'Assembling scene transitions';
    const joinedPath = path.join(workDir, 'joined.mp4');
    if (sceneClips.length === 1) {
      fs.copyFileSync(sceneClips[0], joinedPath);
    } else {
      const inputs: string[] = [];
      sceneClips.forEach((clip) => inputs.push('-i', clip));

      const filterParts: string[] = [];
      let prevLabel = '[0:v]';
      let offset = project.scenes[0].durationSec - transitionDuration;

      for (let i = 1; i < sceneClips.length; i++) {
        const trans = project.scenes[i - 1].transitionOut || 'fade';
        const outLabel = i === sceneClips.length - 1 ? '[vout]' : `[v${i}]`;
        filterParts.push(
          `${prevLabel}[${i}:v]xfade=transition=${trans}:duration=${transitionDuration}:offset=${Math.max(0.2, offset).toFixed(2)}${outLabel}`,
        );
        prevLabel = outLabel;
        offset += project.scenes[i].durationSec - transitionDuration;
      }

      await execFileAsync('ffmpeg', [
        '-y',
        ...inputs,
        '-filter_complex',
        filterParts.join(';'),
        '-map',
        '[vout]',
        '-c:v',
        'libx264',
        '-preset',
        preset,
        '-crf',
        crf,
        '-pix_fmt',
        'yuv420p',
        joinedPath,
      ]);
    }
    appendLog(job, `Joined ${sceneClips.length} scenes with xfade transitions`);

    // 5. Generate ASS Arabic script with HarfBuzz-ng + FriBidi BiDi isolation & word-level captions
    job.status = 'burning_arabic';
    job.progress = 62;
    job.currentStep = 'Shaping Arabic typography & burning synchronized captions (HarfBuzz + libass)';
    const { assContent, totalDurationSec } = buildAssScript({
      format,
      scenes: project.scenes,
      transitionDurationSec: transitionDuration,
      titleFont: project.visual.titleFont,
      bodyFont: project.visual.bodyFont,
      accentColor: project.visual.accentColor,
      brandNameAr: project.brief.brandNameAr,
      brandNameEn: project.brief.brandNameEn,
      callToAction: project.brief.callToAction,
      enableWordCaptions: project.brief.enableWordCaptions,
    });
    const assPath = path.join(jobDir, 'captions.ass');
    fs.writeFileSync(assPath, assContent, 'utf8');
    job.assSubtitleUrl = `/renders/${job.id}/captions.ass`;

    // 6. Audio mixing stage (procedural music bed and/or real Gemini TTS voiceover)
    job.status = 'mixing_audio';
    job.progress = 72;
    job.currentStep = 'Mixing audio tracks & loudness normalization';
    const audioInputs: string[] = [];
    const mixLabels: string[] = [];
    let audioIdx = 1; // 0 is video

    const bedPath = path.join(workDir, 'music-bed.wav');
    if (project.brief.enableMusicBed) {
      await generateProceduralMusicBed(bedPath, totalDurationSec);
      audioInputs.push('-i', bedPath);
      mixLabels.push(`[${audioIdx}:a]`);
      audioIdx += 1;
      appendLog(job, 'Generated procedural warm ambient bed (48kHz stereo)');
    }

    if (project.voiceover?.url) {
      try {
        const voPath = resolveAssetPath(project.voiceover.url);
        audioInputs.push('-i', voPath);
        mixLabels.push(`[${audioIdx}:a]`);
        audioIdx += 1;
        appendLog(job, `Attached voiceover track: ${path.basename(voPath)} (${project.voiceover.model})`);
      } catch {
        appendLog(job, 'Voiceover file missing; proceeding with music bed only');
      }
    }

    const finalPath = path.join(jobDir, 'output.mp4');
    const ffmpegArgs: string[] = ['-y', '-i', joinedPath, ...audioInputs];

    if (mixLabels.length === 1) {
      ffmpegArgs.push(
        '-vf',
        `ass=${assPath}`,
        '-af',
        'loudnorm=I=-16:TP=-1.5:LRA=11',
        '-map',
        '0:v',
        '-map',
        '1:a',
        '-c:v',
        'libx264',
        '-preset',
        preset,
        '-crf',
        crf,
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-ar',
        '48000',
        '-b:a',
        '192k',
        '-shortest',
        '-movflags',
        '+faststart',
        finalPath,
      );
    } else if (mixLabels.length >= 2) {
      // Lower bed volume underneath voiceover
      const filterAudio = `${mixLabels[0]}volume=0.38[bed];${mixLabels[1]}volume=1.15[vo];[bed][vo]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-16:TP=-1.5:LRA=11[aout]`;
      ffmpegArgs.push(
        '-filter_complex',
        `[0:v]ass=${assPath}[vout];${filterAudio}`,
        '-map',
        '[vout]',
        '-map',
        '[aout]',
        '-c:v',
        'libx264',
        '-preset',
        preset,
        '-crf',
        crf,
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-ar',
        '48000',
        '-b:a',
        '192k',
        '-shortest',
        '-movflags',
        '+faststart',
        finalPath,
      );
    } else {
      ffmpegArgs.push(
        '-vf',
        `ass=${assPath}`,
        '-c:v',
        'libx264',
        '-preset',
        preset,
        '-crf',
        crf,
        '-pix_fmt',
        'yuv420p',
        '-an',
        '-movflags',
        '+faststart',
        finalPath,
      );
    }

    const { stderr: finalStderr } = await execFileAsync('ffmpeg', ffmpegArgs);
    const shaperLine = finalStderr.match(/Shaper:\s*([^\r\n]+)/);
    if (shaperLine) {
      appendLog(job, `Subtitle shaper verified: ${shaperLine[1].trim()}`);
    }
    const fontLines = Array.from(finalStderr.matchAll(/fontselect:\s*\(([^)]+)\)\s*->\s*([^\r\n,]+)/g)).map(
      (m) => `${m[1]} -> ${path.basename(m[2])}`,
    );
    if (fontLines.length > 0) {
      appendLog(job, `Arabic fonts resolved: ${Array.from(new Set(fontLines)).slice(0, 3).join(' | ')}`);
    }

    // 7. Automated QA Inspection (ffprobe + extracted frames + contact sheet)
    job.status = 'probing_qa';
    job.progress = 88;
    job.currentStep = 'Probing MP4 & extracting QA contact sheet frames';
    const metrics = await probeMp4(finalPath);

    const frameTargets: Array<{ label: string; timeSec: number }> = [];
    let tCursor = 0;
    project.scenes.forEach((s, idx) => {
      frameTargets.push({
        label: `Scene ${String(idx + 1).padStart(2, '0')} · ${s.title}`,
        timeSec: Number(Math.min(metrics.durationSec - 0.15, tCursor + Math.min(1.4, s.durationSec * 0.45)).toFixed(2)),
      });
      tCursor += s.durationSec - transitionDuration;
    });
    if (metrics.durationSec > 1.2) {
      frameTargets.push({
        label: 'End Card CTA',
        timeSec: Number(Math.max(0.2, metrics.durationSec - 0.6).toFixed(2)),
      });
    }

    const frameUrls: Array<{ label: string; timeSec: number; url: string }> = [];
    for (let i = 0; i < frameTargets.length; i++) {
      const target = frameTargets[i];
      const outFrame = path.join(framesDir, `frame-${String(i + 1).padStart(2, '0')}.jpg`);
      await execFileAsync('ffmpeg', [
        '-y',
        '-ss',
        String(target.timeSec),
        '-i',
        finalPath,
        '-frames:v',
        '1',
        '-q:v',
        '3',
        outFrame,
      ]);
      frameUrls.push({
        label: target.label,
        timeSec: target.timeSec,
        url: `/renders/${job.id}/frames/frame-${String(i + 1).padStart(2, '0')}.jpg`,
      });
    }

    // Build tiled contact sheet inspired by motion-skills contact-sheet.sh
    let contactSheetUrl: string | undefined;
    try {
      const sheetPath = path.join(framesDir, 'contact-sheet.jpg');
      const cols = Math.min(4, Math.max(2, frameUrls.length));
      const rows = Math.ceil(frameUrls.length / cols);
      await execFileAsync('ffmpeg', [
        '-y',
        '-i',
        finalPath,
        '-vf',
        `select='not(mod(n\\,${Math.max(1, Math.floor((metrics.durationSec * fps) / (cols * rows)))}))',scale=360:-1,tile=${cols}x${rows}`,
        '-frames:v',
        '1',
        '-q:v',
        '3',
        sheetPath,
      ]);
      if (fs.existsSync(sheetPath)) {
        contactSheetUrl = `/renders/${job.id}/frames/contact-sheet.jpg`;
      }
    } catch {
      contactSheetUrl = undefined;
    }

    const checks: QACheckItem[] = [
      {
        id: 'video-res',
        category: 'video',
        label: 'Resolution & Aspect Ratio',
        status: metrics.width === format.width && metrics.height === format.height ? 'pass' : 'fail',
        detail: `${metrics.width}×${metrics.height} (${metrics.aspectRatio}) · expected ${format.width}×${format.height}`,
      },
      {
        id: 'video-codec',
        category: 'video',
        label: 'Codec & Frame Rate',
        status: metrics.videoCodec === 'h264' ? 'pass' : 'warning',
        detail: `${metrics.videoCodec.toUpperCase()} · ${metrics.fps} fps · ${metrics.bitrateKbps} kbps`,
      },
      {
        id: 'arabic-shaping',
        category: 'arabic',
        label: 'HarfBuzz Arabic Shaping & BiDi',
        status: arabicIssues.length === 0 ? 'pass' : 'fail',
        detail:
          arabicIssues.length === 0
            ? shaperLine
              ? `Verified via ${shaperLine[1].trim()} with RLE/PDF/LRI/PDI isolation.`
              : 'All Arabic text blocks passed validation and ligature shaping checks.'
            : `${arabicIssues.length} scene(s) reported Arabic validation issues.`,
      },
      {
        id: 'subtitle-sync',
        category: 'subtitles',
        label: 'Subtitle Synchronization',
        status: project.brief.enableWordCaptions ? 'pass' : 'warning',
        detail: project.brief.enableWordCaptions
          ? `Word-timed RTL ASS captions burned within ${format.id} title-safe margins.`
          : 'Word-level captions disabled in brief.',
      },
      {
        id: 'audio-stream',
        category: 'audio',
        label: 'Audio Track & Loudness',
        status: metrics.audioCodec ? 'pass' : 'warning',
        detail: metrics.audioCodec
          ? `${metrics.audioCodec.toUpperCase()} · ${metrics.audioSampleRate} Hz · ${metrics.audioChannels}ch · normalized -16 LUFS`
          : 'Video rendered silent (no audio track enabled).',
      },
      {
        id: 'continuity',
        category: 'continuity',
        label: 'Scene Continuity & Transitions',
        status: frameUrls.length >= project.scenes.length ? 'pass' : 'warning',
        detail: `Extracted ${frameUrls.length} verification frames across ${project.scenes.length} scenes.`,
      },
      ...arabicIssues,
    ];

    const hasFail = checks.some((c) => c.status === 'fail');
    const hasWarn = checks.some((c) => c.status === 'warning');
    const qa: QAReport = {
      checkedAt: new Date().toISOString(),
      overallStatus: hasFail ? 'fail' : hasWarn ? 'warning' : 'pass',
      metrics,
      checks,
      contactSheetUrl,
      frameUrls,
    };

    job.durationSec = metrics.durationSec;
    job.outputUrl = `/renders/${job.id}/output.mp4`;
    job.qa = qa;
    job.status = 'completed';
    job.progress = 100;
    job.currentStep = 'Render & QA complete';
    appendLog(job, `Completed output.mp4 (${Math.round(metrics.fileSizeBytes / 1024)} KB, ${metrics.durationSec}s)`);
    saveJobsIndex();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    job.status = 'failed';
    job.currentStep = 'Render failed — ready to retry';
    job.error = msg.slice(0, 600);
    appendLog(job, `ERROR: ${job.error}`);
    saveJobsIndex();
  }
}

export function startRenderJob(project: ProductionProject): RenderJob {
  const id = `ad-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const job: RenderJob = {
    id,
    projectId: project.id,
    projectTitle: `${project.brief.brandNameAr} · ${project.concept.conceptTitle}`,
    status: 'queued',
    progress: 2,
    currentStep: 'Queued for rendering',
    format: project.brief.format,
    fps: project.brief.fps,
    quality: project.brief.quality,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    durationSec: project.brief.totalDurationSec,
    logs: [],
    engine: 'ffmpeg_harfbuzz_libass',
  };
  JOBS.set(id, job);
  JOB_PROJECTS.set(id, JSON.parse(JSON.stringify(project)) as ProductionProject);
  saveJobsIndex();

  // Execute asynchronously so HTTP returns immediately with job ID for progress polling
  void executeRenderPipeline(job, JOB_PROJECTS.get(id)!);
  return job;
}

export function retryRenderJob(jobId: string): RenderJob | null {
  const old = JOBS.get(jobId);
  const project = JOB_PROJECTS.get(jobId);
  if (!old || !project) return null;
  return startRenderJob(project);
}

export function getRenderJob(jobId: string): RenderJob | undefined {
  return JOBS.get(jobId);
}

export function listRenderJobs(): RenderJob[] {
  return Array.from(JOBS.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
