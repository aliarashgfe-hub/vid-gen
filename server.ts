import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import type { ProductionProject, SystemHealth } from './src/shared/types.ts';
import { generateAdvertisingPipeline, generateArabicVoiceover } from './server/aiDirectors.ts';
import { runArabicAutomatedTestSuite, validateArabicRendering } from './server/arabicEngine.ts';
import {
  APP_ROOT,
  PROJECTS_DIR,
  PUBLIC_DIR,
  RENDERS_DIR,
  execFileAsync,
  isGeminiConfigured,
  resolveInside,
} from './server/config.ts';
import { buildHyperFramesProject, runHyperFramesCheck } from './server/hyperframesBuilder.ts';
import { buildCinematicMotionDemo } from './server/motionEngine/cinematicDemoBuilder.ts';
import {
  getHfDemoJob,
  listHfDemoJobs,
  startHyperFramesDemoJob,
} from './server/motionEngine/hyperframesRenderer.ts';
import { renderRemotionPoemFilm } from './server/remotion/remotionRenderer.ts';
import { getRenderJob, listRenderJobs, retryRenderJob, startRenderJob } from './server/renderEngine.ts';
import { createSampleProject } from './server/sampleProject.ts';
import { listInstalledSkills, readSkillDetail } from './server/skillsRegistry.ts';

const BriefSchema = z.object({
  brandNameAr: z.string().min(1).max(120),
  brandNameEn: z.string().max(120).default(''),
  productName: z.string().min(1).max(200),
  targetAudience: z.string().min(1).max(300),
  objective: z.string().min(1).max(300),
  dialect: z.enum(['iraqi', 'msa', 'gulf', 'levantine', 'egyptian']),
  toneAdjectives: z.string().min(1).max(200),
  format: z.enum(['9:16', '16:9', '1:1', '4:5']),
  fps: z.union([z.literal(24), z.literal(30), z.literal(60)]),
  quality: z.enum(['draft', 'standard', 'master']),
  totalDurationSec: z.number().min(6).max(60),
  callToAction: z.string().min(1).max(160),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  arabicTitleFont: z.enum(['Noto Kufi Arabic', 'Noto Sans Arabic', 'Noto Naskh Arabic']),
  arabicBodyFont: z.enum(['Noto Kufi Arabic', 'Noto Sans Arabic', 'Noto Naskh Arabic']),
  enableVoiceover: z.boolean(),
  enableMusicBed: z.boolean(),
  enableWordCaptions: z.boolean(),
});

function sanitizeProjectId(raw: string): string {
  const clean = raw.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!clean) throw new Error('Invalid project ID');
  return clean.slice(0, 64);
}

function loadAllProjects(): ProductionProject[] {
  const list: ProductionProject[] = [];
  if (fs.existsSync(PROJECTS_DIR)) {
    for (const file of fs.readdirSync(PROJECTS_DIR)) {
      if (!file.endsWith('.json')) continue;
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf8')) as ProductionProject;
        if (parsed?.id && parsed?.brief) list.push(parsed);
      } catch {
        // Skip unreadable project file
      }
    }
  }
  if (list.length === 0) {
    const sample = createSampleProject();
    saveProject(sample);
    list.push(sample);
  }
  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function saveProject(project: ProductionProject): ProductionProject {
  const safeId = sanitizeProjectId(project.id);
  const updated: ProductionProject = {
    ...project,
    id: safeId,
    updatedAt: new Date().toISOString(),
  };
  const filePath = resolveInside(PROJECTS_DIR, `${safeId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), 'utf8');
  return updated;
}

function getProjectById(id: string): ProductionProject | null {
  try {
    const safeId = sanitizeProjectId(id);
    const filePath = resolveInside(PROJECTS_DIR, `${safeId}.json`);
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as ProductionProject;
  } catch {
    return null;
  }
}

let cachedHealth: { at: number; data: SystemHealth } | null = null;

async function probeSystemHealth(): Promise<SystemHealth> {
  if (cachedHealth && Date.now() - cachedHealth.at < 30_000) {
    return cachedHealth.data;
  }

  let ffmpegAvailable = false;
  let ffmpegVersion = 'unavailable';
  let harfbuzzEnabled = false;
  let fribidiEnabled = false;
  let libassEnabled = false;
  let ffprobeAvailable = false;
  let arabicFonts: string[] = [];

  try {
    const { stdout } = await execFileAsync('ffmpeg', ['-version']);
    ffmpegAvailable = true;
    const line = stdout.split('\n')[0] || '';
    const vMatch = line.match(/ffmpeg version\s+([^\s]+)/);
    ffmpegVersion = vMatch ? vMatch[1] : 'installed';
    libassEnabled = stdout.includes('--enable-libass');
    fribidiEnabled = stdout.includes('--enable-libfribidi');
    // Check dynamic linkage for HarfBuzz
    const { stdout: whichOut } = await execFileAsync('which', ['ffmpeg']);
    const { stdout: lddOut } = await execFileAsync('ldd', [whichOut.trim()]);
    harfbuzzEnabled = lddOut.includes('libharfbuzz');
  } catch {
    ffmpegAvailable = false;
  }

  try {
    await execFileAsync('ffprobe', ['-version']);
    ffprobeAvailable = true;
  } catch {
    ffprobeAvailable = false;
  }

  try {
    const { stdout } = await execFileAsync('fc-list', [':lang=ar', 'family']);
    arabicFonts = Array.from(
      new Set(
        stdout
          .split('\n')
          .map((s) => s.split(',')[0].trim())
          .filter(Boolean),
      ),
    ).sort();
  } catch {
    arabicFonts = [];
  }

  const hfChromeCacheDir = path.join(process.env.HOME || '/home/appuser', '.cache', 'hyperframes', 'chrome');
  let hfChromeFound = false;
  try {
    if (fs.existsSync(hfChromeCacheDir)) {
      hfChromeFound = fs.readdirSync(hfChromeCacheDir, { recursive: true }).some((p) =>
        String(p).endsWith('chrome-headless-shell'),
      );
    }
  } catch {
    hfChromeFound = false;
  }

  const data: SystemHealth = {
    ffmpegAvailable,
    ffmpegVersion,
    ffprobeAvailable,
    harfbuzzEnabled,
    fribidiEnabled,
    libassEnabled,
    arabicFonts,
    geminiConfigured: isGeminiConfigured(),
    hyperframesCliCached: true,
    skillsCount: listInstalledSkills().length,
    gitConnected: fs.existsSync(path.join(APP_ROOT, '.git')),
    browserBinaryFound:
      hfChromeFound || fs.existsSync('/usr/bin/chromium') || fs.existsSync('/usr/bin/google-chrome'),
  };
  cachedHealth = { at: Date.now(), data };
  return data;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Serve generated renders, audio, and HyperFrames compositions safely
  app.use('/renders', express.static(path.join(PUBLIC_DIR, 'renders')));
  app.use('/audio', express.static(path.join(PUBLIC_DIR, 'audio')));
  app.use('/compositions', express.static(path.join(PUBLIC_DIR, 'compositions')));

  // Direct streaming + attachment download endpoints for the «من بيتين» high-motion editorial collage MP4, Cover & Answer card
  const najdaDir = path.join(PUBLIC_DIR, 'renders', 'minbaytayn-collage');
  const activeVideoPath = path.join(najdaDir, 'output.mp4');
  app.get('/api/video/stream', (req: Request, res: Response) => {
    if (!fs.existsSync(activeVideoPath)) {
      res.status(404).json({ error: 'Video file not found' });
      return;
    }
    const stat = fs.statSync(activeVideoPath);
    const total = stat.size;
    const range = req.headers.range;
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), total - 1) : Math.min(start + 1024 * 1024 - 1, total - 1);
        if (start >= total) {
          res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
          return;
        }
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', String(end - start + 1));
        fs.createReadStream(activeVideoPath, { start, end }).pipe(res);
        return;
      }
    }
    res.setHeader('Content-Length', String(total));
    fs.createReadStream(activeVideoPath).pipe(res);
  });

  app.get('/api/video/download', (_req: Request, res: Response) => {
    if (!fs.existsSync(activeVideoPath)) {
      res.status(404).json({ error: 'Video file not found' });
      return;
    }
    res.download(activeVideoPath, 'minbaytayn-collage.mp4');
  });

  app.get('/api/najda/cover/download', (_req: Request, res: Response) => {
    const file = path.join(najdaDir, 'cover.jpg');
    if (!fs.existsSync(file)) {
      res.status(404).json({ error: 'Cover file not found' });
      return;
    }
    res.download(file, 'minbaytayn-cover.jpg');
  });

  app.get('/api/najda/answer/download', (_req: Request, res: Response) => {
    const file = path.join(najdaDir, 'answer.jpg');
    if (!fs.existsSync(file)) {
      res.status(404).json({ error: 'Answer image not found' });
      return;
    }
    res.download(file, 'minbaytayn-answer.jpg');
  });

  app.get('/api/najda/meta', (_req: Request, res: Response) => {
    const file = path.join(najdaDir, 'meta.json');
    if (!fs.existsSync(file)) {
      res.status(404).json({ error: 'Render metadata not found' });
      return;
    }
    res.json(JSON.parse(fs.readFileSync(file, 'utf8')));
  });

  // System health & real capability matrix
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const health = await probeSystemHealth();
      res.json(health);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Health probe failed' });
    }
  });

  // Installed skills registry (HyperFrames + motion-skills + ad-video-skills + kinetic-typography)
  app.get('/api/skills', (_req: Request, res: Response) => {
    res.json({ skills: listInstalledSkills() });
  });

  app.get('/api/skills/:name', (req: Request, res: Response) => {
    const detail = readSkillDetail(String(req.params.name));
    if (!detail) {
      res.status(404).json({ error: 'Skill not found' });
      return;
    }
    res.json(detail);
  });

  // Projects CRUD
  app.get('/api/projects', (_req: Request, res: Response) => {
    res.json({ projects: loadAllProjects() });
  });

  app.get('/api/projects/:id', (req: Request, res: Response) => {
    const project = getProjectById(String(req.params.id));
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json({ project });
  });

  app.put('/api/projects/:id', (req: Request, res: Response) => {
    try {
      const body = req.body as { project?: ProductionProject };
      if (!body?.project || !body.project.brief) {
        res.status(400).json({ error: 'Invalid project payload' });
        return;
      }
      const parsedBrief = BriefSchema.safeParse(body.project.brief);
      if (!parsedBrief.success) {
        res.status(400).json({ error: 'Invalid brief fields', details: parsedBrief.error.flatten() });
        return;
      }
      const saved = saveProject({ ...body.project, id: String(req.params.id), brief: parsedBrief.data });
      res.json({ project: saved });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to save project' });
    }
  });

  // AI multi-stage director pipeline (Creative -> Script -> Storyboard -> Visual -> Motion)
  app.post('/api/pipeline/generate', async (req: Request, res: Response) => {
    const parsed = BriefSchema.safeParse(req.body?.brief);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid campaign brief', details: parsed.error.flatten() });
      return;
    }
    try {
      const bundle = await generateAdvertisingPipeline(parsed.data);
      const id =
        typeof req.body?.projectId === 'string' && req.body.projectId.trim()
          ? sanitizeProjectId(req.body.projectId)
          : `campaign-${Date.now()}`;
      const project: ProductionProject = saveProject({
        id,
        updatedAt: new Date().toISOString(),
        brief: parsed.data,
        concept: bundle.concept,
        script: bundle.script,
        scenes: bundle.scenes,
        visual: bundle.visual,
        motion: bundle.motion,
      });
      res.json({ project });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to generate production pipeline',
      });
    }
  });

  // Real Arabic Voiceover Generation (Gemini 3.8 Flash Lite TTS on v1beta)
  app.post('/api/pipeline/audio', async (req: Request, res: Response) => {
    const schema = z.object({
      projectId: z.string().min(1),
      scriptText: z.string().min(2).max(2000),
      dialect: z.enum(['iraqi', 'msa', 'gulf', 'levantine', 'egyptian']),
      voice: z.enum(['Kore', 'Charon', 'Puck', 'Fenrir', 'Zephyr']).optional(),
      style: z.string().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid audio request', details: parsed.error.flatten() });
      return;
    }
    try {
      const asset = await generateArabicVoiceover(parsed.data);
      const existing = getProjectById(parsed.data.projectId);
      if (existing) {
        existing.voiceover = asset;
        existing.brief.enableVoiceover = true;
        saveProject(existing);
      }
      res.json({ voiceover: asset });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Voiceover synthesis failed',
      });
    }
  });

  // Build real HyperFrames HTML/GSAP composition files
  app.post('/api/pipeline/hyperframes', (req: Request, res: Response) => {
    try {
      const projectId = String(req.body?.projectId ?? '');
      const project =
        (req.body?.project as ProductionProject | undefined) ?? getProjectById(projectId);
      if (!project) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      const result = buildHyperFramesProject(project);
      res.json({
        indexUrl: result.indexUrl,
        indexHtml: result.indexHtml,
        specMd: result.specMd,
        sceneFiles: result.sceneFiles,
        totalDurationSec: result.totalDurationSec,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'HyperFrames composition build failed',
      });
    }
  });

  app.post('/api/pipeline/hyperframes/check', async (req: Request, res: Response) => {
    try {
      const projectId = String(req.body?.projectId ?? '');
      const project = getProjectById(projectId);
      if (!project) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      const built = buildHyperFramesProject(project);
      const check = await runHyperFramesCheck(built.projectDir);
      res.json(check);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'HyperFrames check failed' });
    }
  });

  // Arabic Typography Engine API
  app.post('/api/arabic/validate', (req: Request, res: Response) => {
    const text = typeof req.body?.text === 'string' ? req.body.text : '';
    res.json(validateArabicRendering(text));
  });

  app.post('/api/arabic/test-suite', async (_req: Request, res: Response) => {
    try {
      const suite = await runArabicAutomatedTestSuite();
      res.json(suite);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Arabic automated test suite failed',
      });
    }
  });

  // Render pipeline jobs
  app.get('/api/renders', (_req: Request, res: Response) => {
    res.json({ jobs: listRenderJobs() });
  });

  app.post('/api/render', (req: Request, res: Response) => {
    try {
      const bodyProject = req.body?.project as ProductionProject | undefined;
      const projectId = String(req.body?.projectId ?? bodyProject?.id ?? '');
      const target = bodyProject ?? getProjectById(projectId);
      if (!target) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      const parsedBrief = BriefSchema.safeParse(target.brief);
      if (!parsedBrief.success) {
        res.status(400).json({ error: 'Invalid brief configuration', details: parsedBrief.error.flatten() });
        return;
      }
      const saved = saveProject({ ...target, brief: parsedBrief.data });
      const job = startRenderJob(saved);
      saved.lastRenderJobId = job.id;
      saveProject(saved);
      res.status(202).json({ job });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to start render job' });
    }
  });

  app.get('/api/render/:jobId', (req: Request, res: Response) => {
    const job = getRenderJob(String(req.params.jobId));
    if (!job) {
      res.status(404).json({ error: 'Render job not found' });
      return;
    }
    res.json({ job });
  });

  app.post('/api/render/:jobId/retry', (req: Request, res: Response) => {
    const job = retryRenderJob(String(req.params.jobId));
    if (!job) {
      res.status(404).json({ error: 'Render job not found or project snapshot unavailable' });
      return;
    }
    res.status(202).json({ job });
  });

  // ── Cinematic HyperFrames + GSAP + Three.js 3D Motion Engine API ──
  const FormatSchema = z.enum(['9:16', '16:9', '1:1', '4:5']).default('16:9');

  app.get('/api/motion-engine/jobs', (_req: Request, res: Response) => {
    res.json({ jobs: listHfDemoJobs() });
  });

  app.get('/api/motion-engine/jobs/:jobId', (req: Request, res: Response) => {
    const job = getHfDemoJob(String(req.params.jobId));
    if (!job) {
      res.status(404).json({ error: 'Motion engine render job not found' });
      return;
    }
    res.json({ job });
  });

  app.post('/api/motion-engine/demo/build', (req: Request, res: Response) => {
    try {
      const fmtParsed = FormatSchema.safeParse(req.body?.format ?? '16:9');
      if (!fmtParsed.success) {
        res.status(400).json({ error: 'Invalid video format' });
        return;
      }
      const bodyProject = req.body?.project as ProductionProject | undefined;
      const projectId = String(req.body?.projectId ?? bodyProject?.id ?? '');
      const target = bodyProject ?? (projectId ? getProjectById(projectId) : null) ?? createSampleProject();
      const build = buildCinematicMotionDemo({
        project: target,
        format: fmtParsed.data,
        demoId: `live-preview-${fmtParsed.data.replace(':', 'x')}`,
      });
      res.json({ build });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to build motion composition',
      });
    }
  });

  app.post('/api/motion-engine/demo/render', (req: Request, res: Response) => {
    try {
      const fmtParsed = FormatSchema.safeParse(req.body?.format ?? '16:9');
      if (!fmtParsed.success) {
        res.status(400).json({ error: 'Invalid video format' });
        return;
      }
      const bodyProject = req.body?.project as ProductionProject | undefined;
      const projectId = String(req.body?.projectId ?? bodyProject?.id ?? '');
      const target = bodyProject ?? (projectId ? getProjectById(projectId) : null) ?? createSampleProject();
      const job = startHyperFramesDemoJob(target, fmtParsed.data);
      res.status(202).json({ job });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to start HyperFrames WebGL render',
      });
    }
  });

  // ── Native Remotion 4 Render Pipeline API ──
  const remotionJobsFile = path.join(RENDERS_DIR, 'hf-motion-jobs.json');
  const activeRemotionJobs = new Set<string>();

  function upsertMotionJobRecord(job: import('./src/shared/types.ts').RenderJob) {
    fs.mkdirSync(RENDERS_DIR, { recursive: true });
    let list: import('./src/shared/types.ts').RenderJob[] = [];
    if (fs.existsSync(remotionJobsFile)) {
      try {
        list = JSON.parse(fs.readFileSync(remotionJobsFile, 'utf8')) as import('./src/shared/types.ts').RenderJob[];
      } catch {
        list = [];
      }
    }
    const next = [job, ...list.filter((item) => item.id !== job.id)];
    fs.writeFileSync(remotionJobsFile, JSON.stringify(next, null, 2), 'utf8');
  }

  app.post('/api/remotion/render', (_req: Request, res: Response) => {
    const jobId = `remotion-obsidian-${Date.now().toString(36)}`;
    if (activeRemotionJobs.size > 0) {
      res.status(409).json({ error: 'A Remotion render is already in progress.' });
      return;
    }
    activeRemotionJobs.add(jobId);

    const queuedJob: import('./src/shared/types.ts').RenderJob = {
      id: jobId,
      projectId: 'remotion-obsidian',
      projectTitle: 'أبو الحظّ · Remotion (Obsidian & Gold)',
      status: 'rendering_scenes',
      progress: 12,
      currentStep: 'Bundling React TSX composition via @remotion/bundler...',
      format: '9:16',
      fps: 30,
      quality: 'master',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      durationSec: 19.6,
      logs: [`[${new Date().toISOString().slice(11, 19)}] Queued native Remotion 4 render: ${jobId}`],
      engine: 'remotion',
    };
    upsertMotionJobRecord(queuedJob);
    res.status(202).json({ job: queuedJob });

    void renderRemotionPoemFilm(jobId)
      .then((completed) => {
        upsertMotionJobRecord(completed);
      })
      .catch((err) => {
        upsertMotionJobRecord({
          ...queuedJob,
          status: 'failed',
          progress: 0,
          currentStep: 'Remotion render failed',
          error: err instanceof Error ? err.message : 'Unknown Remotion error',
          updatedAt: new Date().toISOString(),
        });
      })
      .finally(() => {
        activeRemotionJobs.delete(jobId);
      });
  });

  // Mount Vite middleware in dev, static dist in prod
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const distDir = path.resolve(APP_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Qalam Studio listening on http://localhost:${port}`);
  });
}

void createApp();
