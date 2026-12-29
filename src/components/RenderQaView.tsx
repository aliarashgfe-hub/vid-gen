import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  Loader2,
  Mic,
  RefreshCw,
} from 'lucide-react';
import type { ProductionProject, RenderJob, VoiceoverAsset } from '../shared/types.ts';

interface RenderQaViewProps {
  project: ProductionProject;
  jobs: RenderJob[];
  activeJob?: RenderJob;
  onSelectJob: (jobId: string) => void;
  onStartRender: () => Promise<void>;
  onRetryJob: (jobId: string) => Promise<void>;
  isStartingRender: boolean;
  onVoiceoverGenerated: (asset: VoiceoverAsset) => void;
}

const VOICES = ['Charon', 'Kore', 'Puck', 'Fenrir', 'Zephyr'] as const;

export function RenderQaView({
  project,
  jobs,
  activeJob,
  onSelectJob,
  onStartRender,
  onRetryJob,
  isStartingRender,
  onVoiceoverGenerated,
}: RenderQaViewProps) {
  const [selectedVoice, setSelectedVoice] = useState<(typeof VOICES)[number]>('Charon');
  const [voLoading, setVoLoading] = useState(false);
  const [voError, setVoError] = useState<string | null>(null);

  const handleGenerateVoiceover = async () => {
    setVoLoading(true);
    setVoError(null);
    try {
      const res = await fetch('/api/pipeline/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          scriptText: project.script.fullVoiceover,
          dialect: project.brief.dialect,
          voice: selectedVoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voiceover generation failed');
      onVoiceoverGenerated(data.voiceover as VoiceoverAsset);
    } catch (err) {
      setVoError(err instanceof Error ? err.message : 'Voiceover generation failed');
    } finally {
      setVoLoading(false);
    }
  };

  const isRunning =
    activeJob &&
    !['completed', 'failed'].includes(activeJob.status);

  return (
    <div className="space-y-6">
      {/* Audio Director panel */}
      <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#F4F1EA]">Audio Director · Arabic Voiceover</h3>
            <p className="text-xs text-[#9BA1AB] mt-0.5">
              Synthesizes real WAV voiceover using <span className="font-mono-tabular">gemini-3.8-flash-lite-tts</span> on the server. When no voiceover is attached, renders include the procedural ambient bed (if enabled).
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value as (typeof VOICES)[number])}
              aria-label="Voice persona"
              className="px-3 py-2 text-xs bg-[#0B0D10] border border-white/[0.12] rounded-lg text-[#F4F1EA]"
            >
              {VOICES.map((v) => (
                <option key={v} value={v}>
                  Voice: {v}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleGenerateVoiceover()}
              disabled={voLoading}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.05] disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {voLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
              {voLoading ? 'Synthesizing...' : 'Generate Voiceover'}
            </button>
          </div>
        </div>

        {voError && (
          <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/30 text-xs text-red-300">
            {voError}
          </div>
        )}

        {project.voiceover ? (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg bg-[#0B0D10] border border-white/[0.08]">
            <div className="text-xs text-[#9BA1AB] space-y-0.5">
              <div className="text-[#F4F1EA] font-medium">Voiceover Ready ({project.voiceover.voice})</div>
              <div className="font-mono-tabular">
                {project.voiceover.model} · {project.voiceover.language} · {project.voiceover.durationSec.toFixed(1)}s
              </div>
            </div>
            <audio controls src={project.voiceover.url} className="h-9 max-w-full" />
          </div>
        ) : null}
      </div>

      {/* Main Render Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Job List */}
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
            <h3 className="text-sm font-semibold text-[#F4F1EA]">Render History</h3>
            <button
              type="button"
              onClick={() => void onStartRender()}
              disabled={isStartingRender}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {isStartingRender ? 'Starting...' : 'New Render'}
            </button>
          </div>
          {jobs.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#9BA1AB]">
              No render jobs yet. Click <span className="text-[#F4F1EA]">New Render</span> to compile a real H.264/AAC MP4.
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {jobs.map((job) => {
                const selected = activeJob?.id === job.id;
                return (
                  <li key={job.id}>
                    <button
                      type="button"
                      onClick={() => onSelectJob(job.id)}
                      className={`w-full text-left px-5 py-3.5 transition-colors ${
                        selected ? 'bg-white/[0.05]' : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#F4F1EA] truncate" dir="rtl">
                          {job.projectTitle}
                        </span>
                        <span
                          className={`text-[11px] font-medium capitalize whitespace-nowrap ${
                            job.status === 'completed'
                              ? 'text-emerald-400'
                              : job.status === 'failed'
                                ? 'text-red-400'
                                : 'text-[#E6B86A]'
                          }`}
                        >
                          {job.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-tabular text-[#9BA1AB] mt-1">
                        {job.format} · {job.fps} fps · {job.durationSec.toFixed(1)}s · {job.quality}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Selected Job Details + QA Report */}
        <div className="space-y-6">
          {!activeJob ? (
            <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-12 text-center space-y-3">
              <Film className="w-6 h-6 text-[#9BA1AB] mx-auto" />
              <div className="text-sm font-medium text-[#F4F1EA]">Select or start a render job</div>
              <p className="text-xs text-[#9BA1AB] max-w-md mx-auto">
                Each job compiles a real MP4 via FFmpeg + xfade + HarfBuzz-ng/FriBidi/libass Arabic rendering, mixes audio, and runs automated QA frame extraction.
              </p>
            </div>
          ) : (
            <>
              {/* Progress / Status */}
              <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F1EA]" dir="rtl">
                      {activeJob.projectTitle}
                    </h3>
                    <div className="text-xs text-[#9BA1AB] font-mono-tabular mt-0.5">
                      {activeJob.id} · {activeJob.format} · {activeJob.fps} fps · {activeJob.quality}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeJob.status === 'failed' && (
                      <button
                        type="button"
                        onClick={() => void onRetryJob(activeJob.id)}
                        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-white/[0.15] text-[#F4F1EA] hover:bg-white/[0.05] transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Retry Job
                      </button>
                    )}
                    {activeJob.status === 'completed' && activeJob.outputUrl && (
                      <a
                        href={activeJob.outputUrl}
                        download={`${activeJob.id}.mp4`}
                        className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download MP4
                      </a>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#D8D3C9] flex items-center gap-2">
                      {isRunning && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E6B86A]" />}
                      {activeJob.currentStep}
                    </span>
                    <span className="font-mono-tabular text-[#9BA1AB]">{activeJob.progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#0B0D10] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        activeJob.status === 'failed' ? 'bg-red-500' : 'bg-[#E6B86A]'
                      }`}
                      style={{ width: `${activeJob.progress}%` }}
                    />
                  </div>
                </div>

                {activeJob.error && (
                  <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/30 text-xs text-red-300 font-mono-tabular break-words">
                    {activeJob.error}
                  </div>
                )}

                {activeJob.outputUrl && activeJob.status === 'completed' && (
                  <div className="pt-2 flex flex-col lg:flex-row gap-6 items-start">
                    <video
                      key={activeJob.outputUrl}
                      src={activeJob.outputUrl}
                      controls
                      playsInline
                      className="rounded-lg border border-white/[0.1] bg-black max-h-[420px] w-auto"
                    />
                    {activeJob.qa && (
                      <div className="flex-1 w-full space-y-4">
                        <div className="text-xs font-semibold text-[#F4F1EA]">
                          ffprobe Technical Metrics
                        </div>
                        <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs border-t border-white/[0.08] pt-3">
                          <div>
                            <dt className="text-[#9BA1AB]">Resolution</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular mt-0.5">
                              {activeJob.qa.metrics.width}×{activeJob.qa.metrics.height} ({activeJob.qa.metrics.aspectRatio})
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#9BA1AB]">Duration / FPS</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular mt-0.5">
                              {activeJob.qa.metrics.durationSec}s · {activeJob.qa.metrics.fps} fps
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#9BA1AB]">Video Codec</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular mt-0.5">
                              {activeJob.qa.metrics.videoCodec.toUpperCase()} · {activeJob.qa.metrics.bitrateKbps} kbps
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#9BA1AB]">Audio Codec</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular mt-0.5">
                              {activeJob.qa.metrics.audioCodec
                                ? `${activeJob.qa.metrics.audioCodec.toUpperCase()} · ${activeJob.qa.metrics.audioSampleRate} Hz`
                                : 'None'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#9BA1AB]">File Size</dt>
                            <dd className="text-[#F4F1EA] font-mono-tabular mt-0.5">
                              {(activeJob.qa.metrics.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB
                            </dd>
                          </div>
                          {activeJob.assSubtitleUrl && (
                            <div>
                              <dt className="text-[#9BA1AB]">ASS Subtitles</dt>
                              <dd className="mt-0.5">
                                <a
                                  href={activeJob.assSubtitleUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#E6B86A] hover:underline"
                                >
                                  Inspect captions.ass
                                </a>
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* QA Verification Table & Contact Sheet */}
              {activeJob.qa && (
                <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
                    <h3 className="text-sm font-semibold text-[#F4F1EA]">Quality Assurance Report</h3>
                    <span
                      className={`text-xs font-semibold uppercase ${
                        activeJob.qa.overallStatus === 'pass'
                          ? 'text-emerald-400'
                          : activeJob.qa.overallStatus === 'warning'
                            ? 'text-amber-400'
                            : 'text-red-400'
                      }`}
                    >
                      {activeJob.qa.overallStatus}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[#9BA1AB]">
                          <th className="py-2.5 px-6 font-medium">Check</th>
                          <th className="py-2.5 px-4 font-medium">Status</th>
                          <th className="py-2.5 px-6 font-medium">Evidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {activeJob.qa.checks.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3 px-6 text-[#F4F1EA] font-medium whitespace-nowrap">
                              {c.label}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                {c.status === 'pass' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <AlertTriangle
                                    className={`w-3.5 h-3.5 ${
                                      c.status === 'fail' ? 'text-red-400' : 'text-amber-400'
                                    }`}
                                  />
                                )}
                                <span
                                  className={
                                    c.status === 'pass'
                                      ? 'text-emerald-400'
                                      : c.status === 'fail'
                                        ? 'text-red-400'
                                        : 'text-amber-400'
                                  }
                                >
                                  {c.status.toUpperCase()}
                                </span>
                              </span>
                            </td>
                            <td className="py-3 px-6 text-[#9BA1AB]">{c.detail}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Extracted Verification Frames */}
                  {activeJob.qa.frameUrls.length > 0 && (
                    <div className="p-6 border-t border-white/[0.08] space-y-4">
                      <div className="text-xs font-semibold text-[#F4F1EA]">
                        Extracted Verification Frames
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {activeJob.qa.frameUrls.map((frame) => (
                          <figure key={frame.url} className="space-y-1.5">
                            <img
                              src={frame.url}
                              alt={frame.label}
                              className="w-full h-auto rounded-lg border border-white/[0.1] bg-black"
                            />
                            <figcaption className="text-[11px] text-[#9BA1AB] flex justify-between gap-2">
                              <span className="truncate" dir="rtl">{frame.label}</span>
                              <span className="font-mono-tabular shrink-0">{frame.timeSec.toFixed(1)}s</span>
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeJob.qa.contactSheetUrl && (
                    <div className="p-6 border-t border-white/[0.08] space-y-3">
                      <div className="text-xs font-semibold text-[#F4F1EA]">Contact Sheet</div>
                      <img
                        src={activeJob.qa.contactSheetUrl}
                        alt="Rendered video contact sheet"
                        className="w-full h-auto rounded-lg border border-white/[0.1] bg-black"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Execution Log */}
              <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-5 space-y-2">
                <div className="text-xs font-semibold text-[#F4F1EA]">Render Log</div>
                <pre className="text-[11px] font-mono-tabular text-[#9BA1AB] bg-[#0B0D10] p-3.5 rounded-lg overflow-x-auto max-h-48 leading-relaxed">
                  {activeJob.logs.length > 0 ? activeJob.logs.join('\n') : 'Waiting for worker...'}
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
