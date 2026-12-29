import { useState } from 'react';
import { Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  FORMAT_SPECS,
  type ArabicDialect,
  type ArabicFontFamily,
  type CameraMotionType,
  type ExportQuality,
  type ProductionProject,
  type StoryboardScene,
  type TransitionType,
  type VideoFormat,
} from '../shared/types.ts';

interface BriefAndPipelineViewProps {
  project: ProductionProject;
  onUpdateProject: (next: ProductionProject) => void;
  onGeneratePipeline: () => Promise<void>;
  isGenerating: boolean;
  onSaveProject: () => Promise<void>;
  isSaving: boolean;
}

const DIALECT_OPTIONS: Array<{ value: ArabicDialect; label: string }> = [
  { value: 'iraqi', label: 'Iraqi Arabic (بغدادي راقي)' },
  { value: 'msa', label: 'Modern Standard Arabic (الفصحى)' },
  { value: 'gulf', label: 'Gulf Arabic (خليجي)' },
  { value: 'levantine', label: 'Levantine Arabic (شامي)' },
  { value: 'egyptian', label: 'Egyptian Arabic (مصري)' },
];

const FONT_OPTIONS: ArabicFontFamily[] = [
  'Noto Kufi Arabic',
  'Noto Sans Arabic',
  'Noto Naskh Arabic',
];

const ASSET_LIBRARY = [
  { label: 'Roasted Coffee Beans', url: '/src/assets/images/ad_scene_coffee_beans_1798565336363.jpg' },
  { label: 'Espresso Pour', url: '/src/assets/images/ad_scene_espresso_pour_1798565336075.jpg' },
  { label: 'Baghdad Morning Bar', url: '/src/assets/images/ad_scene_baghdad_morning_1798565336583.jpg' },
  { label: 'Luxury Tin Packaging', url: '/src/assets/images/ad_hero_packaging_1798565337841.jpg' },
];

export function BriefAndPipelineView({
  project,
  onUpdateProject,
  onGeneratePipeline,
  isGenerating,
  onSaveProject,
  isSaving,
}: BriefAndPipelineViewProps) {
  const [section, setSection] = useState<'brief' | 'creative' | 'script' | 'storyboard' | 'motion'>('storyboard');

  const updateBrief = <K extends keyof ProductionProject['brief']>(
    key: K,
    value: ProductionProject['brief'][K],
  ) => {
    const nextBrief = { ...project.brief, [key]: value };
    const nextVisual = {
      ...project.visual,
      accentColor: key === 'accentColor' ? String(value) : project.visual.accentColor,
      titleFont: key === 'arabicTitleFont' ? (value as ArabicFontFamily) : project.visual.titleFont,
      bodyFont: key === 'arabicBodyFont' ? (value as ArabicFontFamily) : project.visual.bodyFont,
    };
    onUpdateProject({ ...project, brief: nextBrief, visual: nextVisual });
  };

  const updateScene = (index: number, patch: Partial<StoryboardScene>) => {
    const nextScenes = project.scenes.map((s, i) => (i === index ? { ...s, ...patch } : s));
    onUpdateProject({ ...project, scenes: nextScenes });
  };

  const addScene = () => {
    const nextOrder = project.scenes.length + 1;
    const newScene: StoryboardScene = {
      id: `scene-${String(nextOrder).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      order: nextOrder,
      title: `مشهد ${nextOrder}`,
      durationSec: 4,
      visualDescription: 'وصف اللقطة البصرية وزاوية الإضاءة.',
      cameraAngle: 'Medium Close-Up (50mm)',
      cameraMovement: 'zoom_in',
      cameraMovementLabel: 'دفع بطيء للأمام',
      lighting: 'إضاءة جانبية دافئة',
      composition: 'توازن بصري مع مساحة للعنوان العربي',
      headlineAr: 'عنوان المشهد الجديد',
      sublineAr: 'سطر داعم مختصر',
      voiceoverAr: 'نص التعليق الصوتي لهذا المشهد.',
      transitionOut: 'fade',
      sfxCue: 'انتقال صوتي هادئ',
      imageUrl: ASSET_LIBRARY[nextOrder % ASSET_LIBRARY.length].url,
      scrimOpacity: 0.45,
    };
    onUpdateProject({ ...project, scenes: [...project.scenes, newScene] });
  };

  const removeScene = (index: number) => {
    if (project.scenes.length <= 1) return;
    const nextScenes = project.scenes
      .filter((_, i) => i !== index)
      .map((s, i) => ({ ...s, order: i + 1 }));
    onUpdateProject({ ...project, scenes: nextScenes });
  };

  const tabs: Array<{ id: typeof section; label: string }> = [
    { id: 'brief', label: '01. Brief & Format' },
    { id: 'creative', label: '02. Creative Concept' },
    { id: 'script', label: '03. Arabic Script' },
    { id: 'storyboard', label: '04. Storyboard' },
    { id: 'motion', label: '05. Visual & Motion' },
  ];

  return (
    <div className="space-y-6">
      {/* Segmented stage selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-1 p-1 bg-[#12151A] border border-white/[0.08] rounded-lg overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                section === tab.id
                  ? 'bg-[#202631] text-[#F4F1EA]'
                  : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void onSaveProject()}
            disabled={isSaving}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-white/[0.12] text-[#F4F1EA] hover:bg-white/[0.05] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => void onGeneratePipeline()}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {isGenerating ? 'Directing Campaign...' : 'Regenerate with AI Directors'}
          </button>
        </div>
      </div>

      {/* 01. Brief & Format */}
      {section === 'brief' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">Campaign &amp; Brand Brief</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Brand Name (Arabic)</span>
                <input
                  dir="rtl"
                  value={project.brief.brandNameAr}
                  onChange={(e) => updateBrief('brandNameAr', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
                />
              </label>
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Brand Name (English)</span>
                <input
                  value={project.brief.brandNameEn}
                  onChange={(e) => updateBrief('brandNameEn', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
                />
              </label>
            </div>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#9BA1AB]">Product / Offer</span>
              <input
                dir="rtl"
                value={project.brief.productName}
                onChange={(e) => updateBrief('productName', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#9BA1AB]">Target Audience</span>
              <input
                dir="rtl"
                value={project.brief.targetAudience}
                onChange={(e) => updateBrief('targetAudience', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#9BA1AB]">Advertising Objective</span>
              <textarea
                dir="rtl"
                rows={2}
                value={project.brief.objective}
                onChange={(e) => updateBrief('objective', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Arabic Dialect</span>
                <select
                  value={project.brief.dialect}
                  onChange={(e) => updateBrief('dialect', e.target.value as ArabicDialect)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
                >
                  {DIALECT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Tone Adjectives</span>
                <input
                  dir="rtl"
                  value={project.brief.toneAdjectives}
                  onChange={(e) => updateBrief('toneAdjectives', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
                />
              </label>
            </div>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#9BA1AB]">Call to Action</span>
              <input
                dir="rtl"
                value={project.brief.callToAction}
                onChange={(e) => updateBrief('callToAction', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
              />
            </label>
          </div>

          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">Format, Export &amp; Arabic Typography</h3>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(FORMAT_SPECS) as VideoFormat[]).map((fmtKey) => {
                const spec = FORMAT_SPECS[fmtKey];
                const active = project.brief.format === fmtKey;
                return (
                  <button
                    key={fmtKey}
                    type="button"
                    onClick={() => updateBrief('format', fmtKey)}
                    className={`p-3.5 rounded-lg text-left border transition-colors ${
                      active
                        ? 'border-[#E6B86A] bg-[#E6B86A]/10 text-[#F4F1EA]'
                        : 'border-white/[0.08] bg-[#0B0D10] text-[#9BA1AB] hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#F4F1EA]">{spec.label}</div>
                    <div className="text-[11px] font-mono-tabular mt-1">
                      {spec.width}×{spec.height} · {spec.useCase}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-4">
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Frame Rate</span>
                <select
                  value={project.brief.fps}
                  onChange={(e) => updateBrief('fps', Number(e.target.value) as 24 | 30 | 60)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] font-mono-tabular"
                >
                  <option value={24}>24 fps</option>
                  <option value={30}>30 fps</option>
                  <option value={60}>60 fps</option>
                </select>
              </label>
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Export Quality</span>
                <select
                  value={project.brief.quality}
                  onChange={(e) => updateBrief('quality', e.target.value as ExportQuality)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA]"
                >
                  <option value="draft">Draft (Fast)</option>
                  <option value="standard">Standard (CRF 21)</option>
                  <option value="master">Master (CRF 17)</option>
                </select>
              </label>
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Accent Color</span>
                <input
                  type="color"
                  value={project.brief.accentColor}
                  onChange={(e) => updateBrief('accentColor', e.target.value)}
                  className="w-full h-[38px] p-1 bg-[#0B0D10] border border-white/[0.1] rounded-lg cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Arabic Title Font</span>
                <select
                  value={project.brief.arabicTitleFont}
                  onChange={(e) => updateBrief('arabicTitleFont', e.target.value as ArabicFontFamily)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA]"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 block">
                <span className="text-xs text-[#9BA1AB]">Arabic Caption Font</span>
                <select
                  value={project.brief.arabicBodyFont}
                  onChange={(e) => updateBrief('arabicBodyFont', e.target.value as ArabicFontFamily)}
                  className="w-full px-3 py-2 text-sm bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA]"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/[0.08]">
              <label className="flex items-center justify-between text-xs text-[#D8D3C9] cursor-pointer">
                <span>Burn word-timed Arabic RTL captions (HarfBuzz + libass)</span>
                <input
                  type="checkbox"
                  checked={project.brief.enableWordCaptions}
                  onChange={(e) => updateBrief('enableWordCaptions', e.target.checked)}
                  className="accent-[#E6B86A] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-[#D8D3C9] cursor-pointer">
                <span>Include procedural warm ambient audio bed (48 kHz)</span>
                <input
                  type="checkbox"
                  checked={project.brief.enableMusicBed}
                  onChange={(e) => updateBrief('enableMusicBed', e.target.checked)}
                  className="accent-[#E6B86A] w-4 h-4"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 02. Creative Concept */}
      {section === 'creative' && (
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/[0.08] pb-4">
            <h3 className="text-xl font-bold text-[#F4F1EA] font-arabic-display" dir="rtl">
              {project.concept.conceptTitle}
            </h3>
            <div className="text-xs text-[#9BA1AB]">
              <span>{project.concept.toneMatrixCell}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Personality: {project.concept.motionPersonality}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <div className="text-xs text-[#9BA1AB]">Creative Insight</div>
              <p className="text-sm text-[#F4F1EA] leading-relaxed font-arabic-body" dir="rtl">
                {project.concept.creativeInsight}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs text-[#9BA1AB]">Big Idea</div>
              <p className="text-sm text-[#F4F1EA] leading-relaxed font-arabic-body" dir="rtl">
                {project.concept.bigIdea}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs text-[#9BA1AB]">Emotional Arc</div>
              <p className="text-sm text-[#F4F1EA] leading-relaxed font-arabic-body" dir="rtl">
                {project.concept.emotionalArc}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs text-[#9BA1AB]">Color Grade Direction</div>
              <p className="text-sm text-[#F4F1EA] leading-relaxed font-arabic-body" dir="rtl">
                {project.concept.colorGradeNotes}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08]">
            <div className="text-xs text-[#9BA1AB] mb-2">Explicitly Banned Clichés</div>
            <ul className="space-y-1.5 text-sm text-[#D8D3C9] font-arabic-body" dir="rtl">
              {project.concept.bannedCliches.map((c, i) => (
                <li key={i}>
                  <span className="text-[#9BA1AB] mx-2">·</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 03. Arabic Script */}
      {section === 'script' && (
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
          <div className="p-6 border-b border-white/[0.08] space-y-2">
            <div className="text-xs text-[#9BA1AB]">{project.script.dialectLabel}</div>
            <h3 className="text-xl font-bold text-[#F4F1EA] font-arabic-display" dir="rtl">
              {project.script.headline}
            </h3>
            <label className="block pt-3 space-y-1.5">
              <span className="text-xs text-[#9BA1AB]">Full Voiceover Script (editable)</span>
              <textarea
                dir="rtl"
                rows={3}
                value={project.script.fullVoiceover}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    script: { ...project.script, fullVoiceover: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] font-arabic-body focus:outline-none focus:border-[#E6B86A]"
              />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#9BA1AB]">
                  <th className="py-3 px-6 font-medium">Beat</th>
                  <th className="py-3 px-4 font-medium text-right">Spoken Voiceover</th>
                  <th className="py-3 px-4 font-medium text-right">On-Screen Overlay</th>
                  <th className="py-3 px-4 font-medium text-right">Duration</th>
                  <th className="py-3 px-6 font-medium text-right">Delivery Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {project.script.lines.map((line) => (
                  <tr key={line.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-6 text-xs text-[#E6B86A] font-medium capitalize whitespace-nowrap">
                      {line.beat}
                    </td>
                    <td className="py-3.5 px-4 text-right font-arabic-body text-[#F4F1EA]" dir="rtl">
                      {line.spokenText}
                    </td>
                    <td className="py-3.5 px-4 text-right font-arabic-display text-[#D8D3C9]" dir="rtl">
                      {line.onScreenText}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular text-xs text-[#9BA1AB] whitespace-nowrap">
                      {line.durationSec.toFixed(1)}s
                    </td>
                    <td className="py-3.5 px-6 text-right text-xs text-[#9BA1AB]" dir="rtl">
                      {line.deliveryNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 04. Storyboard */}
      {section === 'storyboard' && (
        <div className="space-y-4">
          {project.scenes.map((scene, idx) => (
            <div
              key={scene.id}
              className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-[200px_1fr]"
            >
              <div className="relative bg-[#0B0D10] min-h-[180px]">
                <img
                  src={scene.imageUrl}
                  alt={scene.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 inset-x-2">
                  <select
                    value={scene.imageUrl}
                    onChange={(e) => updateScene(idx, { imageUrl: e.target.value })}
                    aria-label={`Select plate for scene ${scene.order}`}
                    className="w-full text-[11px] px-2 py-1 rounded bg-black/80 text-[#F4F1EA] border border-white/[0.15]"
                  >
                    {ASSET_LIBRARY.map((a) => (
                      <option key={a.url} value={a.url}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono-tabular text-[#9BA1AB]">
                      {String(scene.order).padStart(2, '0')}
                    </span>
                    <input
                      dir="rtl"
                      value={scene.title}
                      onChange={(e) => updateScene(idx, { title: e.target.value })}
                      className="text-sm font-semibold bg-transparent text-[#F4F1EA] border-b border-transparent focus:border-[#E6B86A] focus:outline-none"
                    />
                    <span className="text-xs text-[#9BA1AB]" aria-hidden="true">·</span>
                    <span className="text-xs text-[#9BA1AB]">{scene.cameraAngle}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-[#9BA1AB]">
                      <span>Dur</span>
                      <input
                        type="number"
                        min={2}
                        max={10}
                        step={0.2}
                        value={scene.durationSec}
                        onChange={(e) => updateScene(idx, { durationSec: Math.max(2, Number(e.target.value) || 4) })}
                        className="w-16 px-2 py-1 text-xs font-mono-tabular bg-[#0B0D10] border border-white/[0.1] rounded text-[#F4F1EA]"
                      />
                      <span>s</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeScene(idx)}
                      disabled={project.scenes.length <= 1}
                      aria-label={`Delete scene ${scene.order}`}
                      className="p-1.5 rounded text-[#9BA1AB] hover:text-red-400 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9BA1AB]">On-Screen Headline (Arabic)</span>
                    <input
                      dir="rtl"
                      value={scene.headlineAr}
                      onChange={(e) => updateScene(idx, { headlineAr: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-arabic-display bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9BA1AB]">Supporting Subline (Arabic)</span>
                    <input
                      dir="rtl"
                      value={scene.sublineAr}
                      onChange={(e) => updateScene(idx, { sublineAr: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-arabic-body bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#D8D3C9] focus:outline-none focus:border-[#E6B86A]"
                    />
                  </label>
                </div>

                <label className="space-y-1 block">
                  <span className="text-[11px] text-[#9BA1AB]">Voiceover &amp; Synchronized Caption Line</span>
                  <input
                    dir="rtl"
                    value={scene.voiceoverAr}
                    onChange={(e) => updateScene(idx, { voiceoverAr: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-arabic-body bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#D8D3C9] focus:outline-none focus:border-[#E6B86A]"
                  />
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9BA1AB]">Camera Move</span>
                    <select
                      value={scene.cameraMovement}
                      onChange={(e) => updateScene(idx, { cameraMovement: e.target.value as CameraMotionType })}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA]"
                    >
                      <option value="zoom_in">Slow Push In</option>
                      <option value="zoom_out">Slow Pull Out</option>
                      <option value="pan_left">Drift Left</option>
                      <option value="pan_right">Drift Right</option>
                      <option value="static">Locked Frame</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9BA1AB]">Transition Out</span>
                    <select
                      value={scene.transitionOut}
                      onChange={(e) => updateScene(idx, { transitionOut: e.target.value as TransitionType })}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA]"
                    >
                      <option value="fadeblack">Dip to Black</option>
                      <option value="fade">Soft Crossfade</option>
                      <option value="dissolve">Dissolve</option>
                      <option value="smoothleft">Smooth Slide Left</option>
                      <option value="smoothright">Smooth Slide Right</option>
                      <option value="circleopen">Iris Open</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9BA1AB]">Scrim Opacity</span>
                    <input
                      type="range"
                      min={0.28}
                      max={0.68}
                      step={0.02}
                      value={scene.scrimOpacity}
                      onChange={(e) => updateScene(idx, { scrimOpacity: Number(e.target.value) })}
                      className="w-full accent-[#E6B86A] mt-2"
                    />
                  </label>
                  <div className="space-y-1">
                    <span className="text-[11px] text-[#9BA1AB]">Lighting</span>
                    <div className="text-xs text-[#D8D3C9] truncate" dir="rtl" title={scene.lighting}>
                      {scene.lighting}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addScene}
            className="w-full py-3 rounded-xl border border-dashed border-white/[0.14] text-xs font-medium text-[#9BA1AB] hover:text-[#F4F1EA] hover:border-white/[0.28] flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Storyboard Scene
          </button>
        </div>
      )}

      {/* 05. Visual & Motion Spec */}
      {section === 'motion' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">Motion Language Spec</h3>
            <dl className="divide-y divide-white/[0.06] text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Personality</dt>
                <dd className="text-[#F4F1EA] font-medium">{project.motion.personality}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Entrance / Exit Easing</dt>
                <dd className="text-[#F4F1EA] font-mono-tabular text-xs">
                  {project.motion.easingOut} / {project.motion.easingIn}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Base Timing Unit</dt>
                <dd className="text-[#F4F1EA] font-mono-tabular text-xs">{project.motion.baseUnitSec}s</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Word Stagger</dt>
                <dd className="text-[#F4F1EA] font-mono-tabular text-xs">{project.motion.staggerWordMs} ms</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Transition Family</dt>
                <dd className="text-[#F4F1EA] text-right">{project.motion.transitionFamily}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Arabic Safety Rule</dt>
                <dd className="text-[#E6B86A] text-right max-w-xs" dir="rtl">
                  {project.motion.arabicAnimationRule}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">Visual Identity &amp; Grading</h3>
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Canvas', hex: project.visual.primaryColor },
                { label: 'Surface', hex: project.visual.surfaceColor },
                { label: 'Accent', hex: project.visual.accentColor },
                { label: 'Ink', hex: project.visual.inkColor },
              ].map((sw) => (
                <div key={sw.label} className="space-y-1.5">
                  <div
                    className="h-12 rounded-lg border border-white/[0.12]"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <div className="text-xs text-[#F4F1EA]">{sw.label}</div>
                  <div className="text-[11px] font-mono-tabular text-[#9BA1AB]">{sw.hex}</div>
                </div>
              ))}
            </div>
            <dl className="divide-y divide-white/[0.06] text-sm pt-2">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Title / Body Fonts</dt>
                <dd className="text-[#F4F1EA]">
                  {project.visual.titleFont} / {project.visual.bodyFont}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Contrast Grade</dt>
                <dd className="text-[#F4F1EA] text-right">{project.visual.contrastGrade}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Warmth Grade</dt>
                <dd className="text-[#F4F1EA] text-right">{project.visual.warmthGrade}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#9BA1AB]">Hierarchy Rule</dt>
                <dd className="text-[#D8D3C9] text-right max-w-xs" dir="rtl">
                  {project.visual.hierarchyRule}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
