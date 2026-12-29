import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Film, Pause, Play, RotateCcw } from 'lucide-react';
import { FORMAT_SPECS, type ProductionProject, type RenderJob } from '../shared/types.ts';

interface StudioPreviewProps {
  project: ProductionProject;
  latestJob?: RenderJob;
  onJumpToRender: () => void;
}

export function StudioPreview({ project, latestJob, onJumpToRender }: StudioPreviewProps) {
  const [mode, setMode] = useState<'stage' | 'mp4'>(
    latestJob?.status === 'completed' && latestJob.outputUrl ? 'mp4' : 'stage',
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const format = FORMAT_SPECS[project.brief.format];
  const transitionOverlap = 0.5;

  const sceneWindows = useMemo(() => {
    let cursor = 0;
    return project.scenes.map((scene, idx) => {
      const start = cursor;
      const end = start + scene.durationSec;
      cursor = end - (idx < project.scenes.length - 1 ? transitionOverlap : 0);
      return { scene, start, end, idx };
    });
  }, [project.scenes]);

  const totalDuration = useMemo(() => {
    if (sceneWindows.length === 0) return 0;
    return Number(sceneWindows[sceneWindows.length - 1].end.toFixed(2));
  }, [sceneWindows]);

  useEffect(() => {
    if (latestJob?.status === 'completed' && latestJob.outputUrl && latestJob.projectId === project.id) {
      setMode('mp4');
    }
  }, [latestJob?.id, latestJob?.status, latestJob?.outputUrl, latestJob?.projectId, project.id]);

  // Build paused GSAP timeline mirroring HyperFrames composition contract
  useEffect(() => {
    if (mode !== 'stage' || !stageRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        onUpdate: () => {
          setCurrentTime(Number(tl.time().toFixed(2)));
        },
        onComplete: () => {
          setIsPlaying(false);
        },
      });

      sceneWindows.forEach(({ scene, start, end, idx }) => {
        const sceneSel = `[data-preview-scene="${scene.id}"]`;
        const imgSel = `[data-preview-img="${scene.id}"]`;
        const copySel = `[data-preview-copy="${scene.id}"]`;
        const wordSel = `[data-preview-word="${scene.id}"]`;
        const subSel = `[data-preview-sub="${scene.id}"]`;
        const ctaSel = `[data-preview-cta="${scene.id}"]`;

        if (idx === 0) {
          tl.set(sceneSel, { autoAlpha: 1 }, 0);
        } else {
          tl.fromTo(
            sceneSel,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: transitionOverlap, ease: 'power2.inOut' },
            start,
          );
        }

        const fromScale = scene.cameraMovement === 'zoom_out' ? 1.1 : 1.0;
        const toScale = scene.cameraMovement === 'zoom_out' ? 1.0 : scene.cameraMovement === 'static' ? 1.02 : 1.09;
        const fromX = scene.cameraMovement === 'pan_left' ? 18 : scene.cameraMovement === 'pan_right' ? -18 : 0;
        const toX = scene.cameraMovement === 'pan_left' ? -18 : scene.cameraMovement === 'pan_right' ? 18 : 0;

        tl.fromTo(
          imgSel,
          { scale: fromScale, x: fromX },
          { scale: toScale, x: toX, duration: scene.durationSec, ease: 'power1.inOut' },
          start,
        );

        // Arabic-safe word-level entrance (never per-character split)
        tl.fromTo(
          wordSel,
          { opacity: 0, filter: 'blur(6px)', y: 10 },
          {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            duration: 0.36,
            stagger: Math.max(0.05, project.motion.staggerWordMs / 1000),
            ease: 'expo.out',
          },
          start + 0.25,
        );

        tl.fromTo(
          subSel,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' },
          start + 0.52,
        );

        if (idx === sceneWindows.length - 1) {
          tl.fromTo(
            ctaSel,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' },
            start + 0.72,
          );
        }

        if (idx < sceneWindows.length - 1) {
          tl.to(copySel, { opacity: 0, duration: 0.22, ease: 'power2.in' }, end - transitionOverlap - 0.1);
          tl.to(sceneSel, { autoAlpha: 0, duration: transitionOverlap, ease: 'power2.inOut' }, end - transitionOverlap);
        }
      });

      tl.seek(Math.min(currentTime, Math.max(0, totalDuration - 0.05)));
      tlRef.current = tl;
    }, stageRef);

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, sceneWindows, project.motion.staggerWordMs, totalDuration]);

  const togglePlay = () => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isPlaying) {
      tl.pause();
      setIsPlaying(false);
    } else {
      if (tl.time() >= totalDuration - 0.05) {
        tl.seek(0);
      }
      tl.play();
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    const tl = tlRef.current;
    if (!tl) return;
    tl.pause();
    tl.seek(0);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleScrub = (value: number) => {
    const tl = tlRef.current;
    setCurrentTime(value);
    if (tl) {
      tl.pause();
      tl.seek(value);
      setIsPlaying(false);
    }
  };

  const activeScene =
    sceneWindows.find((w) => currentTime >= w.start && currentTime < w.end)?.scene ??
    project.scenes[0];

  const isPortrait = project.brief.format === '9:16' || project.brief.format === '4:5';
  const aspectStyle =
    project.brief.format === '9:16'
      ? 'aspect-[9/16] max-h-[560px]'
      : project.brief.format === '16:9'
        ? 'aspect-[16/9] w-full max-w-[780px]'
        : project.brief.format === '1:1'
          ? 'aspect-square max-h-[500px]'
          : 'aspect-[4/5] max-h-[540px]';

  const hasCompletedMp4 = latestJob?.status === 'completed' && Boolean(latestJob.outputUrl);

  return (
    <div className="flex flex-col border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
      {/* Compact toolbar */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-3 text-xs text-[#9BA1AB] min-w-0">
          <span className="font-medium text-[#F4F1EA] whitespace-nowrap">{format.label}</span>
          <span aria-hidden="true">/</span>
          <span className="font-mono-tabular whitespace-nowrap">
            {format.width}×{format.height}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular whitespace-nowrap">{project.brief.fps} fps</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular whitespace-nowrap">{totalDuration.toFixed(1)}s</span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#0B0D10] rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setMode('stage')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'stage' ? 'bg-[#1C212A] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
            }`}
          >
            Live Stage
          </button>
          <button
            type="button"
            onClick={() => setMode('mp4')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'mp4' ? 'bg-[#1C212A] text-[#F4F1EA]' : 'text-[#9BA1AB] hover:text-[#F4F1EA]'
            }`}
          >
            Rendered MP4
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div className="flex items-center justify-center bg-[#0B0D10] px-6 py-8 min-h-[420px]">
        {mode === 'mp4' ? (
          hasCompletedMp4 && latestJob?.outputUrl ? (
            <video
              key={latestJob.outputUrl}
              src={latestJob.outputUrl}
              controls
              playsInline
              className={`${aspectStyle} rounded-lg border border-white/[0.1] bg-black object-contain`}
            />
          ) : (
            <div className="flex flex-col items-center text-center max-w-sm gap-4 py-12">
              <div className="w-12 h-12 rounded-xl bg-[#181C23] border border-white/[0.08] flex items-center justify-center text-[#9BA1AB]">
                <Film className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F4F1EA]">No MP4 rendered yet for this session</p>
                <p className="text-xs text-[#9BA1AB] mt-1.5 leading-relaxed">
                  Render your timeline with FFmpeg, HarfBuzz-ng Arabic shaping, and libass synchronized captions.
                </p>
              </div>
              <button
                type="button"
                onClick={onJumpToRender}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] transition-colors whitespace-nowrap"
              >
                Open Render &amp; QA
              </button>
            </div>
          )
        ) : (
          <div
            ref={stageRef}
            className={`relative overflow-hidden rounded-lg border border-white/[0.1] bg-[#0B0D10] w-full ${aspectStyle}`}
            style={{ width: isPortrait ? 'auto' : '100%' }}
            dir="rtl"
          >
            {sceneWindows.map(({ scene, idx }) => {
              const words = scene.headlineAr.trim().split(/\s+/).filter(Boolean);
              const isLast = idx === sceneWindows.length - 1;
              return (
                <div
                  key={scene.id}
                  data-preview-scene={scene.id}
                  className="absolute inset-0"
                  style={{ opacity: idx === 0 ? 1 : 0, visibility: idx === 0 ? 'visible' : 'hidden' }}
                >
                  <div data-preview-img={scene.id} className="absolute inset-0 origin-center">
                    <img
                      src={scene.imageUrl}
                      alt={scene.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(11,13,16,0.58) 0%, rgba(11,13,16,${scene.scrimOpacity}) 46%, rgba(11,13,16,0.85) 100%)`,
                    }}
                  />

                  {/* Top brand header */}
                  <div
                    className="absolute top-[6%] inset-x-[7%] text-center text-[11px] font-semibold tracking-wide"
                    style={{ color: project.brief.accentColor }}
                  >
                    <span className="font-arabic-display">{project.brief.brandNameAr}</span>
                    {project.brief.brandNameEn ? (
                      <>
                        <span className="mx-1.5 opacity-60">·</span>
                        <span dir="ltr" className="inline-block">
                          {project.brief.brandNameEn}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {/* Headline + subline */}
                  <div
                    data-preview-copy={scene.id}
                    className="absolute inset-x-[8%] top-[38%] text-center flex flex-col items-center gap-3"
                  >
                    <h3
                      className="font-arabic-display font-bold text-[#F4F1EA] leading-[1.35] text-balance"
                      style={{
                        fontSize: isPortrait ? 'clamp(1.25rem, 2.2vw, 1.75rem)' : 'clamp(1.5rem, 2.6vw, 2.25rem)',
                        fontFamily: `'${project.visual.titleFont}', 'Noto Kufi Arabic', sans-serif`,
                      }}
                    >
                      {words.map((word, wi) => (
                        <span
                          key={`${scene.id}-w-${wi}`}
                          data-preview-word={scene.id}
                          className="inline-block mx-[0.14em]"
                        >
                          {word}
                        </span>
                      ))}
                    </h3>
                    <p
                      data-preview-sub={scene.id}
                      className="text-xs sm:text-sm text-[#D8D3C9] max-w-[85%] leading-relaxed"
                      style={{ fontFamily: `'${project.visual.bodyFont}', 'Noto Sans Arabic', sans-serif` }}
                    >
                      {scene.sublineAr}
                    </p>
                  </div>

                  {/* End-card CTA */}
                  {isLast && project.brief.callToAction ? (
                    <div
                      data-preview-cta={scene.id}
                      className="absolute bottom-[22%] inset-x-[8%] text-center text-xs sm:text-sm font-bold font-arabic-display"
                      style={{ color: project.brief.accentColor }}
                    >
                      {project.brief.callToAction}
                    </div>
                  ) : null}

                  {/* Subtitle safe-area caption preview */}
                  {project.brief.enableWordCaptions && scene.voiceoverAr ? (
                    <div className="absolute bottom-[10%] inset-x-[9%] text-center">
                      <p
                        className="text-[11px] sm:text-xs text-[#F4F1EA]/95 leading-relaxed bg-black/55 px-3 py-1.5 rounded-md inline-block max-w-full"
                        style={{ fontFamily: `'${project.visual.bodyFont}', 'Noto Sans Arabic', sans-serif` }}
                      >
                        {scene.voiceoverAr}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Transport bar */}
      {mode === 'stage' && (
        <div className="flex items-center gap-4 px-5 py-3 border-t border-white/[0.08] bg-[#12151A]">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
            className="w-9 h-9 rounded-lg bg-[#E6B86A] text-[#111214] flex items-center justify-center hover:bg-[#efc680] transition-colors shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart preview"
            className="w-9 h-9 rounded-lg border border-white/[0.1] text-[#D8D3C9] flex items-center justify-center hover:bg-white/[0.05] transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(0.1, totalDuration)}
            step={0.05}
            value={Math.min(currentTime, totalDuration)}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label="Timeline scrubber"
            className="flex-1 accent-[#E6B86A] h-1.5 bg-white/[0.12] rounded-lg cursor-pointer"
          />

          <div className="text-xs font-mono-tabular text-[#9BA1AB] whitespace-nowrap shrink-0">
            <span className="text-[#F4F1EA]">{currentTime.toFixed(1)}s</span>
            <span className="mx-1">/</span>
            <span>{totalDuration.toFixed(1)}s</span>
          </div>
          {activeScene ? (
            <div className="hidden xl:block text-xs text-[#9BA1AB] truncate max-w-[160px]" dir="rtl">
              {activeScene.title}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
