import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Clapperboard,
  Film,
  Layers,
  Languages,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import type {
  ProductionProject,
  RenderJob,
  SkillEntry,
  SystemHealth,
  VoiceoverAsset,
} from './shared/types.ts';
import { ArabicLabView } from './components/ArabicLabView.tsx';
import { BriefAndPipelineView } from './components/BriefAndPipelineView.tsx';
import { HyperFramesSkillsView } from './components/HyperFramesSkillsView.tsx';
import { MotionEngineView } from './components/MotionEngineView.tsx';
import { RenderQaView } from './components/RenderQaView.tsx';
import { StudioPreview } from './components/StudioPreview.tsx';

type NavTab = 'motion' | 'studio' | 'arabic' | 'render' | 'skills';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('motion');
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [skills, setSkills] = useState<SkillEntry[]>([]);
  const [projects, setProjects] = useState<ProductionProject[]>([]);
  const [project, setProject] = useState<ProductionProject | null>(null);
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isStartingRender, setIsStartingRender] = useState(false);

  const loadBootstrap = useCallback(async () => {
    setIsLoading(true);
    try {
      const [hRes, sRes, pRes, jRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/skills'),
        fetch('/api/projects'),
        fetch('/api/renders'),
      ]);
      const hData = (await hRes.json()) as SystemHealth;
      const sData = (await sRes.json()) as { skills: SkillEntry[] };
      const pData = (await pRes.json()) as { projects: ProductionProject[] };
      const jData = (await jRes.json()) as { jobs: RenderJob[] };

      setHealth(hData);
      setSkills(sData.skills ?? []);
      setProjects(pData.projects ?? []);
      if (pData.projects?.length > 0) {
        setProject(pData.projects[0]);
      }
      setJobs(jData.jobs ?? []);
      if (jData.jobs?.length > 0) {
        setActiveJobId(jData.jobs[0].id);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to connect to studio server');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  // Poll active in-progress render job cleanly
  useEffect(() => {
    const target = jobs.find((j) => j.id === activeJobId);
    const hasRunning =
      jobs.some((j) => !['completed', 'failed'].includes(j.status)) ||
      (target && !['completed', 'failed'].includes(target.status));

    if (!hasRunning) return;

    const timer = window.setInterval(async () => {
      try {
        const res = await fetch('/api/renders');
        const data = (await res.json()) as { jobs: RenderJob[] };
        setJobs(data.jobs ?? []);
      } catch {
        // Ignore transient poll errors
      }
    }, 1200);

    return () => window.clearInterval(timer);
  }, [jobs, activeJobId]);

  const handleSaveProject = async () => {
    if (!project) return;
    setIsSaving(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save project');
      setProject(data.project as ProductionProject);
      setProjects((prev) => prev.map((p) => (p.id === data.project.id ? data.project : p)));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save project');
    } finally {
      setIsSaving(false);
    }
  };

  const handleGeneratePipeline = async () => {
    if (!project) return;
    setIsGenerating(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/pipeline/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id, brief: project.brief }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI generation failed');
      const next = data.project as ProductionProject;
      setProject(next);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === next.id);
        return exists ? prev.map((p) => (p.id === next.id ? next : p)) : [next, ...prev];
      });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'AI generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartRender = async () => {
    if (!project) return;
    setIsStartingRender(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id, project }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to queue render');
      const job = data.job as RenderJob;
      setJobs((prev) => [job, ...prev]);
      setActiveJobId(job.id);
      setActiveTab('render');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to queue render');
    } finally {
      setIsStartingRender(false);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/render/${encodeURIComponent(jobId)}/retry`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Retry failed');
      const job = data.job as RenderJob;
      setJobs((prev) => [job, ...prev]);
      setActiveJobId(job.id);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Retry failed');
    }
  };

  const handleVoiceoverGenerated = (asset: VoiceoverAsset) => {
    setProject((prev) =>
      prev
        ? {
            ...prev,
            voiceover: asset,
            brief: { ...prev.brief, enableVoiceover: true },
          }
        : prev,
    );
  };

  const activeJob = jobs.find((j) => j.id === activeJobId) ?? jobs[0];
  const latestCompletedForProject = jobs.find(
    (j) => j.status === 'completed' && j.projectId === project?.id,
  );

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Clapperboard }> = [
    { id: 'motion', label: 'Motion Engine', icon: Box },
    { id: 'studio', label: 'Production Studio', icon: Clapperboard },
    { id: 'arabic', label: 'Arabic Engine', icon: Languages },
    { id: 'render', label: 'Render & QA', icon: Film },
    { id: 'skills', label: 'HyperFrames & Skills', icon: Layers },
  ];

  const tabTitles: Record<NavTab, string> = {
    motion: 'Cinematic Motion Engine',
    studio: 'Production Studio',
    arabic: 'Arabic Typography Engine',
    render: 'Render Queue & Quality Assurance',
    skills: 'HyperFrames & Motion Skills',
  };

  return (
    <div className="min-h-screen flex bg-[#0B0D10] text-[#F4F1EA]">
      {/* Fixed SaaS Studio Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0E1014]">
        <div className="px-6 py-5 border-b border-white/[0.08]">
          <div className="font-display text-lg font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap">
            Qalam Studio
          </div>
          <div className="text-[11px] text-[#9BA1AB] mt-0.5">Arabic Ad Film Production</div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#191D25] text-[#F4F1EA]'
                    : 'text-[#9BA1AB] hover:text-[#F4F1EA] hover:bg-white/[0.03]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E6B86A]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Honest Environment Summary */}
        {health && (
          <div className="p-5 border-t border-white/[0.08] space-y-2 text-[11px] text-[#9BA1AB]">
            <div className="text-[#D8D3C9] font-medium">Runtime Capabilities</div>
            <div className="flex justify-between">
              <span>FFmpeg</span>
              <span className="font-mono-tabular text-[#F4F1EA]">
                {health.ffmpegAvailable ? health.ffmpegVersion.split('-')[0] : 'Missing'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>HyperFrames WebGL</span>
              <span className="text-[#F4F1EA]">
                {health.browserBinaryFound ? 'Ready' : 'Missing'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>HarfBuzz / FriBidi</span>
              <span className="text-[#F4F1EA]">
                {health.harfbuzzEnabled && health.fribidiEnabled ? 'Active' : 'Missing'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Installed Skills</span>
              <span className="font-mono-tabular text-[#F4F1EA]">{health.skillsCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Arabic Fonts</span>
              <span className="font-mono-tabular text-[#F4F1EA]">{health.arabicFonts.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Git Remote</span>
              <span className="text-[#F4F1EA]">
                {health.gitConnected ? 'Connected' : 'Local Only'}
              </span>
            </div>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Single-Row Top Bar */}
        <header className="h-16 px-6 flex items-center justify-between gap-6 border-b border-white/[0.08] bg-[#0E1014]/90 backdrop-blur-sm sticky top-0 z-20">
          <div className="flex items-center gap-3 text-sm min-w-0">
            <span className="lg:hidden font-display font-semibold text-[#F4F1EA] whitespace-nowrap">
              Qalam Studio
            </span>
            <span className="hidden lg:inline text-[#9BA1AB] whitespace-nowrap">Projects</span>
            <span className="hidden lg:inline text-[#9BA1AB]" aria-hidden="true">/</span>
            <span className="hidden lg:inline text-[#9BA1AB] truncate font-arabic-display" dir="rtl">
              {project ? project.brief.brandNameAr : 'Campaign'}
            </span>
            <span className="hidden lg:inline text-[#9BA1AB]" aria-hidden="true">/</span>
            <h1 className="font-semibold text-[#F4F1EA] truncate whitespace-nowrap">
              {tabTitles[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void handleStartRender()}
              disabled={!project || isStartingRender}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {isStartingRender ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              Render MP4
            </button>
          </div>
        </header>

        {/* Mobile Tab Switcher */}
        <div className="flex lg:hidden items-center gap-1 px-4 py-2 border-b border-white/[0.08] bg-[#0E1014] overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                activeTab === item.id ? 'bg-[#1C212A] text-[#F4F1EA]' : 'text-[#9BA1AB]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Viewport Content */}
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {errorBanner && (
            <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-red-950/30 border border-red-500/30 text-xs text-red-200">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-red-300 hover:text-white whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          )}

          {isLoading || !project ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-sm text-[#9BA1AB]">
              <Loader2 className="w-5 h-5 animate-spin text-[#E6B86A]" />
              <span>Loading Qalam Studio workspace...</span>
            </div>
          ) : (
            <>
              {activeTab === 'motion' && <MotionEngineView project={project} health={health} />}

              {activeTab === 'studio' && (
                <div className="space-y-8">
                  {/* Hero Stage Split */}
                  <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-6 items-stretch">
                    <StudioPreview
                      project={project}
                      latestJob={latestCompletedForProject}
                      onJumpToRender={() => setActiveTab('render')}
                    />

                    {/* Editorial Campaign Summary Rail */}
                    <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 flex flex-col justify-between gap-6">
                      <div className="space-y-5">
                        <div className="space-y-1.5">
                          <div className="text-xs text-[#9BA1AB]">
                            {project.brief.brandNameEn || 'Campaign'} · {project.script.dialectLabel}
                          </div>
                          <h2
                            className="text-2xl font-bold text-[#F4F1EA] leading-snug font-arabic-display text-balance"
                            dir="rtl"
                          >
                            {project.concept.conceptTitle}
                          </h2>
                          <p className="text-sm text-[#9BA1AB] leading-relaxed font-arabic-body" dir="rtl">
                            {project.concept.bigIdea}
                          </p>
                        </div>

                        <dl className="divide-y divide-white/[0.06] text-xs border-t border-white/[0.08] pt-2">
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[#9BA1AB]">Format</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular">
                              {project.brief.format} · {project.brief.fps} fps
                            </dd>
                          </div>
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[#9BA1AB]">Scenes</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular">
                              {project.scenes.length} scenes
                            </dd>
                          </div>
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[#9BA1AB]">Typography</dt>
                            <dd className="text-[#F4F1EA]">{project.visual.titleFont}</dd>
                          </div>
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[#9BA1AB]">Motion Personality</dt>
                            <dd className="text-[#F4F1EA]">{project.motion.personality}</dd>
                          </div>
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[#9BA1AB]">Render Engine</dt>
                            <dd className="text-[#F4F1EA]">FFmpeg · HarfBuzz · libass</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => void handleGeneratePipeline()}
                          disabled={isGenerating}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.05] disabled:opacity-50 transition-colors"
                        >
                          {isGenerating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 text-[#E6B86A]" />
                          )}
                          {isGenerating ? 'Generating Concept & Script...' : 'Run AI Directors'}
                        </button>
                        {projects.length > 1 && (
                          <select
                            value={project.id}
                            onChange={(e) => {
                              const found = projects.find((p) => p.id === e.target.value);
                              if (found) setProject(found);
                            }}
                            aria-label="Switch campaign project"
                            className="w-full px-3 py-2 text-xs bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#D8D3C9]"
                          >
                            {projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.brief.brandNameAr} — {p.concept.conceptTitle}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Full Multi-Stage Production Pipeline Editor */}
                  <BriefAndPipelineView
                    project={project}
                    onUpdateProject={setProject}
                    onGeneratePipeline={handleGeneratePipeline}
                    isGenerating={isGenerating}
                    onSaveProject={handleSaveProject}
                    isSaving={isSaving}
                  />
                </div>
              )}

              {activeTab === 'arabic' && <ArabicLabView health={health} />}

              {activeTab === 'render' && (
                <RenderQaView
                  project={project}
                  jobs={jobs}
                  activeJob={activeJob}
                  onSelectJob={setActiveJobId}
                  onStartRender={handleStartRender}
                  onRetryJob={handleRetryJob}
                  isStartingRender={isStartingRender}
                  onVoiceoverGenerated={handleVoiceoverGenerated}
                />
              )}

              {activeTab === 'skills' && (
                <HyperFramesSkillsView project={project} skills={skills} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
