import { useEffect, useState } from 'react';
import { Code2, FileText, Loader2, ShieldCheck } from 'lucide-react';
import type { ProductionProject, SkillEntry } from '../shared/types.ts';

interface HyperFramesSkillsViewProps {
  project: ProductionProject;
  skills: SkillEntry[];
}

export function HyperFramesSkillsView({ project, skills }: HyperFramesSkillsViewProps) {
  const [tab, setTab] = useState<'skills' | 'hyperframes'>('skills');
  const [selectedSkillName, setSelectedSkillName] = useState<string>(skills[0]?.name ?? 'hyperframes');
  const [skillDetail, setSkillDetail] = useState<{
    content: string;
    references: string[];
    scripts: string[];
  } | null>(null);
  const [loadingSkill, setLoadingSkill] = useState(false);

  const [hfBuild, setHfBuild] = useState<{
    indexUrl: string;
    indexHtml: string;
    specMd: string;
    sceneFiles: Array<{ id: string; filename: string; content: string }>;
    totalDurationSec: number;
  } | null>(null);
  const [hfBuilding, setHfBuilding] = useState(false);
  const [hfCheck, setHfCheck] = useState<{ ok: boolean; output: string } | null>(null);
  const [hfChecking, setHfChecking] = useState(false);
  const [activeFile, setActiveFile] = useState<'index' | 'spec' | string>('index');

  useEffect(() => {
    if (!selectedSkillName) return;
    let cancelled = false;
    setLoadingSkill(true);
    fetch(`/api/skills/${encodeURIComponent(selectedSkillName)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setSkillDetail({
            content: data.content,
            references: data.references,
            scripts: data.scripts,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSkill(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSkillName]);

  const buildComposition = async () => {
    setHfBuilding(true);
    try {
      const res = await fetch('/api/pipeline/hyperframes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id, project }),
      });
      const data = await res.json();
      if (res.ok) {
        setHfBuild(data);
        setActiveFile('index');
      }
    } finally {
      setHfBuilding(false);
    }
  };

  const runCheck = async () => {
    setHfChecking(true);
    try {
      const res = await fetch('/api/pipeline/hyperframes/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id }),
      });
      const data = await res.json();
      setHfCheck(data);
    } finally {
      setHfChecking(false);
    }
  };

  const displayedCode = !hfBuild
    ? ''
    : activeFile === 'index'
      ? hfBuild.indexHtml
      : activeFile === 'spec'
        ? hfBuild.specMd
        : hfBuild.sceneFiles.find((f) => f.id === activeFile)?.content ?? '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-1 p-1 bg-[#12151A] border border-white/[0.08] rounded-lg">
          <button
            type="button"
            onClick={() => setTab('skills')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'skills' ? 'bg-[#202631] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
            }`}
          >
            Installed Skills ({skills.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('hyperframes')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'hyperframes' ? 'bg-[#202631] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
            }`}
          >
            HyperFrames Composition
          </button>
        </div>

        {tab === 'hyperframes' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void buildComposition()}
              disabled={hfBuilding}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {hfBuilding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Code2 className="w-3.5 h-3.5" />}
              Build HyperFrames Files
            </button>
            <button
              type="button"
              onClick={() => void runCheck()}
              disabled={hfChecking}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.05] disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {hfChecking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              Run hyperframes check
            </button>
          </div>
        )}
      </div>

      {tab === 'skills' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6 items-start">
          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/[0.08] text-xs font-semibold text-[#F4F1EA]">
              .agents/skills Directory
            </div>
            <ul className="divide-y divide-white/[0.06] max-h-[600px] overflow-y-auto">
              {skills.map((skill) => {
                const active = skill.name === selectedSkillName;
                return (
                  <li key={skill.name}>
                    <button
                      type="button"
                      onClick={() => setSelectedSkillName(skill.name)}
                      className={`w-full text-left px-5 py-3.5 transition-colors ${
                        active ? 'bg-white/[0.05]' : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#F4F1EA]">{skill.name}</span>
                        <span className="text-[11px] font-mono-tabular text-[#9BA1AB]">
                          {skill.fileCount} files
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9BA1AB] mt-0.5">
                        {skill.source}
                        {skill.hasReferences ? ' · refs' : ''}
                        {skill.hasScripts ? ' · scripts' : ''}
                        {skill.hasTemplates ? ' · templates' : ''}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08]">
              <span className="text-xs font-semibold text-[#F4F1EA] flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#E6B86A]" />
                .agents/skills/{selectedSkillName}/SKILL.md
              </span>
              {skillDetail && (
                <span className="text-[11px] text-[#9BA1AB] font-mono-tabular">
                  {skillDetail.references.length} refs · {skillDetail.scripts.length} scripts
                </span>
              )}
            </div>
            {loadingSkill ? (
              <div className="p-8 flex items-center justify-center text-xs text-[#9BA1AB] gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading skill instructions...
              </div>
            ) : skillDetail ? (
              <div className="p-5 space-y-4">
                {(skillDetail.references.length > 0 || skillDetail.scripts.length > 0) && (
                  <div className="text-[11px] text-[#9BA1AB] space-y-1 border-b border-white/[0.08] pb-3">
                    {skillDetail.references.length > 0 && (
                      <div>
                        <span className="text-[#D8D3C9] font-medium">References: </span>
                        {skillDetail.references.join(', ')}
                      </div>
                    )}
                    {skillDetail.scripts.length > 0 && (
                      <div>
                        <span className="text-[#D8D3C9] font-medium">Scripts: </span>
                        {skillDetail.scripts.join(', ')}
                      </div>
                    )}
                  </div>
                )}
                <pre className="text-xs font-mono-tabular text-[#D8D3C9] bg-[#0B0D10] p-4 rounded-lg overflow-x-auto max-h-[500px] whitespace-pre-wrap leading-relaxed">
                  {skillDetail.content}
                </pre>
              </div>
            ) : (
              <div className="p-8 text-xs text-[#9BA1AB] text-center">Select a skill to inspect.</div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {hfCheck && (
            <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F4F1EA]">HyperFrames CLI Check Result</span>
                <span className={hfCheck.ok ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                  {hfCheck.ok ? 'Completed' : 'Notice'}
                </span>
              </div>
              <pre className="text-[11px] font-mono-tabular text-[#9BA1AB] bg-[#0B0D10] p-3 rounded-lg overflow-x-auto max-h-40">
                {hfCheck.output}
              </pre>
            </div>
          )}

          {hfBuild ? (
            <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-1 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setActiveFile('index')}
                    className={`px-3 py-1 text-xs rounded ${
                      activeFile === 'index' ? 'bg-[#202631] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
                    }`}
                  >
                    index.html
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFile('spec')}
                    className={`px-3 py-1 text-xs rounded ${
                      activeFile === 'spec' ? 'bg-[#202631] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
                    }`}
                  >
                    SPEC.md
                  </button>
                  {hfBuild.sceneFiles.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActiveFile(f.id)}
                      className={`px-3 py-1 text-xs rounded whitespace-nowrap ${
                        activeFile === f.id ? 'bg-[#202631] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {f.filename}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono-tabular text-[#9BA1AB]">
                  {hfBuild.totalDurationSec}s · {hfBuild.sceneFiles.length} sub-compositions
                </span>
              </div>
              <pre className="text-xs font-mono-tabular text-[#D8D3C9] bg-[#0B0D10] p-5 overflow-x-auto max-h-[540px] leading-relaxed">
                {displayedCode}
              </pre>
            </div>
          ) : (
            <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-12 text-center space-y-3">
              <Code2 className="w-6 h-6 text-[#9BA1AB] mx-auto" />
              <div className="text-sm font-medium text-[#F4F1EA]">Generate HyperFrames Composition</div>
              <p className="text-xs text-[#9BA1AB] max-w-md mx-auto">
                Emits <span className="font-mono-tabular">index.html</span>, per-scene <span className="font-mono-tabular">compositions/*.html</span> templates with GSAP timelines, and <span className="font-mono-tabular">SPEC.md</span> following the official HyperFrames contract.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
