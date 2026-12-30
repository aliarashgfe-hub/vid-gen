import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  CheckCircle2,
  Download,
  Film,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  FORMAT_SPECS,
  type ProductionProject,
  type RenderJob,
  type SystemHealth,
  type VideoFormat,
} from '../shared/types.ts';

interface MotionBuildMeta {
  id: string;
  indexUrl: string;
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  elementCount: number;
  sceneCount: number;
  hasThreeJs3D: boolean;
  bpm: number;
}

interface MotionEngineViewProps {
  project: ProductionProject;
  health: SystemHealth | null;
}

const SCENE_BREAKDOWN = [
  {
    code: '01',
    title: 'Geometric Hook & Reticle',
    window: '0.0s – 2.3s',
    elements: '48 bars · 12 grid lines · SVG reticle · sweep beam',
    technique: 'Staggered center-out expo.out bars, rotating reticle, masked Arabic title reveal',
  },
  {
    code: '02',
    title: 'Three.js 3D Product & Disassembly',
    window: '1.9s – 6.2s',
    elements: '10-part canister · 3 halo rings · 18 beans · 650 bokeh particles',
    technique: 'Iris clip-path entry, PBR metallic orbit, lid lift disassembly, SVG HUD leader lines',
  },
  {
    code: '03',
    title: 'Audio-Reactive Kinetic Peak',
    window: '6.0s – 8.2s',
    elements: '72 radial waveform bars · 28 ribbons · 3 Arabic words',
    technique: 'Directional wipe, 120 BPM beat-locked radial bars, whole-word kinetic hits',
  },
  {
    code: '04',
    title: 'Monogram Stroke-Draw & Lockup',
    window: '8.0s – 11.0s',
    elements: 'SVG diamond emblem · brand lockup · hairline rule · CTA',
    technique: 'Iris reveal, strokeDashoffset monogram draw, 2.4s broadcast reading hold',
  },
];

const REMOTION_SCENE_BREAKDOWN = [
  {
    code: 'I',
    title: 'Colonnade of Twelve Arches',
    window: '0.00s – 4.65s',
    elements: '12 pointed bronze arches · volumetric god-ray · marble floor · 48 gold motes',
    technique: 'Forward perspective dolly camera, soft blurred sunbeam, static Arabic verse',
  },
  {
    code: 'II',
    title: 'Antique Brass Astrolabe',
    window: '4.65s – 8.95s',
    elements: '5 counter-rotating engraved rings · 72 degree ticks · rete star pointers',
    technique: 'Smooth celestial alignment rotation, starfield parallax, zero-motion caption',
  },
  {
    code: 'III',
    title: 'Shamsa Skylight & Mirror Pool',
    window: '8.95s – 13.15s',
    elements: '12-point Islamic rosette · feathered light shaft · 5 expanding water ripples',
    technique: 'Slow geometric rotation, blurred water specular shimmer, serene D Nahawand Oud',
  },
  {
    code: 'IV',
    title: 'Obsidian Solar Eclipse',
    window: '13.15s – 16.65s',
    elements: 'Eclipsing sphere · champagne corona · anamorphic flare · triple desert dunes',
    technique: 'Diamond-ring flare orbit, layered dune parallax, rising atmospheric sub swell',
  },
  {
    code: 'V',
    title: 'Monograph Title Lockup',
    window: '16.65s – 19.60s',
    elements: 'Double hairline bronze frame · crescent-star medallion · radial gold aura',
    technique: 'Velvet ambient light sweep behind complete 4-hemistich static Arabic poem',
  },
];

export function MotionEngineView({ project, health }: MotionEngineViewProps) {
  const [format, setFormat] = useState<VideoFormat>('16:9');
  const [stageMode, setStageMode] = useState<'video' | 'live'>('video');
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [liveBuild, setLiveBuild] = useState<MotionBuildMeta | null>(null);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [isBuilding, setIsBuilding] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [isRemotionRendering, setIsRemotionRendering] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const loadJobs = useCallback(async () => {
    try {
      const res = await fetch('/api/motion-engine/jobs');
      const data = (await res.json()) as { jobs: RenderJob[] };
      const list = data.jobs ?? [];
      setJobs(list);
      setSelectedJobId((prev) => prev ?? list[0]?.id ?? null);
    } catch {
      setErrorMsg('Unable to load motion engine render jobs.');
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    const hasRunning = jobs.some((j) => !['completed', 'failed'].includes(j.status));
    if (!hasRunning) return;
    const timer = window.setInterval(() => {
      void loadJobs();
    }, 2000);
    return () => window.clearInterval(timer);
  }, [jobs, loadJobs]);

  const handleBuildLive = async () => {
    setIsBuilding(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/motion-engine/demo/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project, projectId: project.id, format }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Composition build failed');
      setLiveBuild(data.build as MotionBuildMeta);
      setStageMode('live');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to build live composition');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleStartHfRender = async () => {
    setIsRendering(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/motion-engine/demo/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project, projectId: project.id, format }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to queue HyperFrames render');
      const job = data.job as RenderJob;
      setJobs((prev) => [job, ...prev]);
      setSelectedJobId(job.id);
      setStageMode('video');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start HyperFrames render');
    } finally {
      setIsRendering(false);
    }
  };

  const handleStartRemotionRender = async () => {
    setIsRemotionRendering(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/remotion/render', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to queue Remotion render');
      const job = data.job as RenderJob;
      setJobs((prev) => [job, ...prev.filter((item) => item.id !== job.id)]);
      setSelectedJobId(job.id);
      setStageMode('video');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to start Remotion render');
    } finally {
      setIsRemotionRendering(false);
    }
  };

  const handleReplayLive = () => {
    try {
      const win = iframeRef.current?.contentWindow as
        | { __timelines?: { main?: { restart?: () => void } } }
        | undefined;
      win?.__timelines?.main?.restart?.();
    } catch {
      if (iframeRef.current && liveBuild) {
        iframeRef.current.src = `${liveBuild.indexUrl}?t=${Date.now()}`;
      }
    }
  };

  const activeJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0] ?? null;
  const activeMetrics = activeJob?.qa?.metrics;
  const isJobRunning = activeJob && !['completed', 'failed'].includes(activeJob.status);
  const isRemotionJob = activeJob?.engine === 'remotion';
  const isPoemJob = activeJob?.projectId === 'camel-poem' || isRemotionJob;
  const isPortraitJob = activeJob?.format === '9:16';

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#E6B86A]">
            {isRemotionJob
              ? 'Remotion 4 · Obsidian & Burnished Gold · Year of the Camel'
              : 'HyperFrames · GSAP · Three.js WebGL · 120 BPM Audio'}
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F4F1EA] tracking-tight">
            {isRemotionJob ? 'Remotion Studio Master Render' : 'Cinematic Motion Graphics Engine'}
          </h2>
          <p className="text-sm text-[#9BA1AB] max-w-2xl">
            {isRemotionJob
              ? 'Native React TSX video composition bundled with @remotion/bundler and rendered to H.264/AAC via @remotion/renderer with static Arabic typography and orchestral score.'
              : 'Deterministic code-driven commercial rendering with real 3D product disassembly, bokeh particle vortices, SVG technical callouts, and HarfBuzz-shaped Arabic kinetic typography.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as VideoFormat)}
            aria-label="Select render aspect ratio"
            className="px-3 py-2 text-xs bg-[#12151A] border border-white/[0.12] rounded-lg text-[#F4F1EA] whitespace-nowrap"
          >
            {(Object.keys(FORMAT_SPECS) as VideoFormat[]).map((fmt) => (
              <option key={fmt} value={fmt}>
                {FORMAT_SPECS[fmt].label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void handleBuildLive()}
            disabled={isBuilding}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.05] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isBuilding ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Box className="w-3.5 h-3.5 text-[#E6B86A]" />
            )}
            Live 3D Preview
          </button>

          <button
            type="button"
            onClick={() => void handleStartRemotionRender()}
            disabled={isRemotionRendering || Boolean(isJobRunning)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isRemotionRendering ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            Render via Remotion
          </button>

          <button
            type="button"
            onClick={() => void handleStartHfRender()}
            disabled={isRendering || Boolean(isJobRunning)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.05] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isRendering || isJobRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Film className="w-3.5 h-3.5 text-[#E6B86A]" />
            )}
            {isJobRunning ? 'Rendering MP4...' : 'Render HyperFrames'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="px-4 py-3 rounded-lg bg-red-950/30 border border-red-500/30 text-xs text-red-200 flex items-center justify-between gap-4">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-300 hover:text-white whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 items-start">
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.08] flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 bg-[#0B0D10] p-1 rounded-lg border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setStageMode('video')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  stageMode === 'video' ? 'bg-[#1D222B] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
                }`}
              >
                Rendered MP4
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!liveBuild) {
                    void handleBuildLive();
                  } else {
                    setStageMode('live');
                  }
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  stageMode === 'live' ? 'bg-[#1D222B] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
                }`}
              >
                Interactive WebGL Stage
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#9BA1AB]">
              {stageMode === 'live' && liveBuild && (
                <button
                  type="button"
                  onClick={handleReplayLive}
                  className="flex items-center gap-1.5 text-[#E6B86A] hover:text-[#f2cc89] whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay Timeline
                </button>
              )}
              {stageMode === 'video' && activeJob?.outputUrl && (
                <a
                  href={activeJob.outputUrl}
                  download={`${activeJob.id}.mp4`}
                  className="flex items-center gap-1.5 text-[#E6B86A] hover:text-[#f2cc89] whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download MP4
                </a>
              )}
            </div>
          </div>

          <div className="bg-[#060709] aspect-video w-full flex items-center justify-center relative">
            {stageMode === 'live' && liveBuild ? (
              <iframe
                ref={iframeRef}
                title="Live HyperFrames 3D Motion Composition"
                src={liveBuild.indexUrl}
                onLoad={() => {
                  window.setTimeout(handleReplayLive, 500);
                }}
                className="w-full h-full border-0"
              />
            ) : isLoadingJobs ? (
              <div className="flex items-center gap-2.5 text-sm text-[#9BA1AB]">
                <Loader2 className="w-4 h-4 animate-spin text-[#E6B86A]" />
                Loading rendered master...
              </div>
            ) : activeJob?.status === 'completed' && activeJob.outputUrl ? (
              <video
                key={activeJob.outputUrl}
                src={activeJob.outputUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
              />
            ) : isJobRunning ? (
              <div className="w-full max-w-md px-8 space-y-4 text-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#E6B86A] mx-auto" />
                <div className="space-y-1">
                  <div className="text-sm font-medium text-[#F4F1EA]">{activeJob.currentStep}</div>
                  <div className="text-xs text-[#9BA1AB] font-mono-tabular">
                    {activeJob.progress}% · headless Chrome + Three.js WebGL
                  </div>
                </div>
                <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E6B86A] transition-all duration-500"
                    style={{ width: `${activeJob.progress}%` }}
                  />
                </div>
              </div>
            ) : activeJob?.status === 'failed' ? (
              <div className="max-w-md px-6 text-center space-y-2">
                <XCircle className="w-6 h-6 text-red-400 mx-auto" />
                <div className="text-sm font-medium text-[#F4F1EA]">Render failed</div>
                <div className="text-xs text-red-300">{activeJob.error}</div>
              </div>
            ) : (
              <div className="text-center space-y-4 px-6">
                <Sparkles className="w-8 h-8 text-[#E6B86A] mx-auto" />
                <div className="space-y-1">
                  <div className="text-sm font-medium text-[#F4F1EA]">No HyperFrames render yet</div>
                  <div className="text-xs text-[#9BA1AB]">
                    Click Render HyperFrames MP4 or open Live 3D Preview to inspect the animated composition.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleStartHfRender()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  Render Demo MP4
                </button>
              </div>
            )}
          </div>

          {activeMetrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06] border-t border-white/[0.08] bg-[#0F1217]">
              <div className="px-4 py-3">
                <div className="text-[11px] text-[#9BA1AB]">Resolution</div>
                <div className="text-sm font-medium text-[#F4F1EA] font-mono-tabular mt-0.5">
                  {activeMetrics.width}×{activeMetrics.height}
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="text-[11px] text-[#9BA1AB]">Duration / FPS</div>
                <div className="text-sm font-medium text-[#F4F1EA] font-mono-tabular mt-0.5">
                  {activeMetrics.durationSec}s · {activeMetrics.fps} fps
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="text-[11px] text-[#9BA1AB]">Video Bitrate</div>
                <div className="text-sm font-medium text-[#F4F1EA] font-mono-tabular mt-0.5">
                  {activeMetrics.bitrateKbps} kbps
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="text-[11px] text-[#9BA1AB]">Audio Track</div>
                <div className="text-sm font-medium text-[#F4F1EA] font-mono-tabular mt-0.5">
                  {activeMetrics.audioCodec
                    ? `${activeMetrics.audioCodec.toUpperCase()} · ${Math.round((activeMetrics.audioSampleRate ?? 48000) / 1000)} kHz`
                    : 'Silent'}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F4F1EA]">Engine Verification</h3>
              <span className="text-[11px] text-[#E6B86A] font-mono-tabular">
                {health?.browserBinaryFound ? 'WebGL Ready' : 'Probing'}
              </span>
            </div>

            <dl className="divide-y divide-white/[0.06] text-xs">
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#9BA1AB]">Composition Engine</dt>
                <dd className="text-[#F4F1EA]">
                  {isRemotionJob ? 'remotion@4.0.552' : 'hyperframes@0.10.81'}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#9BA1AB]">{isPoemJob ? 'Visual Engine' : '3D Graphics'}</dt>
                <dd className="text-[#F4F1EA]">
                  {isRemotionJob
                    ? 'React TSX + SVG Cinema'
                    : isPoemJob
                      ? 'SVG Rig + Canvas FX'
                      : 'Three.js WebGL (PBR)'}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#9BA1AB]">Animation Driver</dt>
                <dd className="text-[#F4F1EA]">
                  {isRemotionJob ? 'useCurrentFrame + interpolate' : 'GSAP + hf-seek'}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#9BA1AB]">{isPoemJob ? 'Audio Mix' : 'Coordinated Elements'}</dt>
                <dd className="text-[#F4F1EA] font-mono-tabular">
                  {isRemotionJob
                    ? 'Orchestral + Arabic VO'
                    : isPoemJob
                      ? 'Arabic VO + Oud Score'
                      : '112+ objects'}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#9BA1AB]">Arabic Shaping</dt>
                <dd className="text-[#F4F1EA]">
                  {isRemotionJob
                    ? 'Year of the Camel · Static'
                    : isPoemJob
                      ? 'Year of the Camel · HarfBuzz'
                      : 'Noto Kufi · HarfBuzz'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">Render History</h3>
            {jobs.length === 0 ? (
              <div className="text-xs text-[#9BA1AB]">No completed HyperFrames jobs stored yet.</div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {jobs.map((job) => {
                  const selected = activeJob?.id === job.id;
                  return (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => {
                        setSelectedJobId(job.id);
                        setStageMode('video');
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#1B2029] border-[#E6B86A]/50'
                          : 'bg-[#0C0E12] border-white/[0.06] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#F4F1EA] truncate">
                          {isJobRunning ? job.format : job.projectTitle || job.format} · {job.durationSec}s
                        </span>
                        <span className="text-[11px] font-mono-tabular text-[#E6B86A] shrink-0">{job.status}</span>
                      </div>
                      <div className="text-[11px] text-[#9BA1AB] font-mono-tabular mt-0.5 truncate">
                        {job.format} · {job.id}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {activeJob?.logs && activeJob.logs.length > 0 && (
            <div className="border border-white/[0.08] bg-[#0B0D10] rounded-xl p-4 space-y-2">
              <div className="text-xs font-medium text-[#D8D3C9]">Execution Log</div>
              <pre className="text-[11px] leading-relaxed text-[#9BA1AB] font-mono-tabular whitespace-pre-wrap max-h-40 overflow-y-auto">
                {activeJob.logs.join('\n')}
              </pre>
            </div>
          )}
        </div>
      </div>

      <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08]">
          <h3 className="text-sm font-semibold text-[#F4F1EA]">
            {isRemotionJob
              ? 'Five-Scene Remotion Obsidian & Gold Architecture'
              : 'Four-Scene Motion Architecture'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0E1015] text-[#9BA1AB] border-b border-white/[0.08]">
              <tr>
                <th className="px-6 py-3 font-medium">Scene</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Window</th>
                <th className="px-4 py-3 font-medium">Visual Complexity</th>
                <th className="px-6 py-3 font-medium">Animation & Transition Technique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {(isRemotionJob ? REMOTION_SCENE_BREAKDOWN : SCENE_BREAKDOWN).map((s) => (
                <tr key={s.code}>
                  <td className="px-6 py-3.5 text-[#F4F1EA] font-medium whitespace-nowrap">
                    <span className="font-mono-tabular text-[#E6B86A] mr-2">{s.code}</span>
                    {s.title}
                  </td>
                  <td className="px-4 py-3.5 text-[#9BA1AB] font-mono-tabular whitespace-nowrap">
                    {s.window}
                  </td>
                  <td className="px-4 py-3.5 text-[#D8D3C9]">{s.elements}</td>
                  <td className="px-6 py-3.5 text-[#9BA1AB]">{s.technique}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {activeJob?.qa && (
        <div className="space-y-6">
          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F4F1EA]">Automated QA Report</h3>
              <span className="text-xs text-[#E6B86A] font-medium uppercase">
                {activeJob.qa.overallStatus}
              </span>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {activeJob.qa.checks.map((chk) => (
                <div key={chk.id} className="px-6 py-3 flex items-start gap-3 text-xs">
                  {chk.status === 'pass' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="font-medium text-[#F4F1EA]">{chk.label}</div>
                    <div className="text-[#9BA1AB]">{chk.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {activeJob.qa.frameUrls.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#F4F1EA]">
                Extracted Key Frames ({activeJob.qa.frameUrls.length} Checkpoints)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {activeJob.qa.frameUrls.map((frame) => (
                  <figure
                    key={frame.url}
                    className="border border-white/[0.08] bg-[#12151A] rounded-lg overflow-hidden"
                  >
                    <img
                      src={frame.url}
                      alt={frame.label}
                      className={`w-full bg-black ${
                        isPortraitJob ? 'aspect-[9/16] object-cover' : 'aspect-video object-cover'
                      }`}
                    />
                    <figcaption className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#F4F1EA] truncate">{frame.label}</span>
                      <span className="font-mono-tabular text-[#9BA1AB] shrink-0">
                        {frame.timeSec.toFixed(2)}s
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          {activeJob.qa.contactSheetUrl && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#F4F1EA]">
                {activeJob.qa.frameUrls.length >= 12
                  ? '4×3'
                  : activeJob.qa.frameUrls.length === 10
                    ? '5×2'
                    : '4×2'}{' '}
                Visual Contact Sheet
              </h3>
              <div className="border border-white/[0.08] bg-[#060709] rounded-xl overflow-hidden">
                <img
                  src={activeJob.qa.contactSheetUrl}
                  alt="Render visual contact sheet"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
