import { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Loader2, Pause, Play } from 'lucide-react';

const VIDEO_URL = '/api/video/stream';
const FALLBACK_VIDEO_URL = '/renders/minbaytayn-collage/output.mp4';
const DOWNLOAD_VIDEO_URL = '/api/video/download';
const COVER_URL = '/renders/minbaytayn-collage/cover.jpg';
const ANSWER_URL = '/renders/minbaytayn-collage/answer.jpg';
const DOWNLOAD_COVER_URL = '/api/najda/cover/download';
const DOWNLOAD_ANSWER_URL = '/api/najda/answer/download';

const SHOTS = [
  { id: '01', label: '01. الافتتاح', timeSec: 1.1, thumb: '/renders/minbaytayn-collage/frames/kf-01.jpg' },
  { id: '02', label: '02. ومطلوبةٌ', timeSec: 3.6, thumb: '/renders/minbaytayn-collage/frames/kf-02.jpg' },
  { id: '03', label: '03. ينادي بها', timeSec: 8.2, thumb: '/renders/minbaytayn-collage/frames/kf-04.jpg' },
  { id: '04', label: '04. وفي جوفها', timeSec: 12.8, thumb: '/renders/minbaytayn-collage/frames/kf-05.jpg' },
  { id: '05', label: '05. أبو الحظّ', timeSec: 16.8, thumb: '/renders/minbaytayn-collage/frames/kf-06.jpg' },
  { id: '06', label: '06. ما هي؟', timeSec: 21.8, thumb: '/renders/minbaytayn-collage/frames/kf-08.jpg' },
] as const;

const POEM_LINES = [
  'ومطلوبةٌ عند ضيق الفتى',
  'ينادي بها من أضاع السبيل',
  'وفي جوفها قد ثوى هادئاً',
  'أبو الحظّ ينتظر المستحيل',
] as const;

interface RenderMeta {
  durationSec: number;
  sizeBytes: number;
  width: number;
  height: number;
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeShotId, setActiveShotId] = useState<string>('01');
  const [downloadingKey, setDownloadingKey] = useState<'video' | 'cover' | 'answer' | null>(null);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [videoErr, setVideoErr] = useState<string | null>(null);
  const [meta, setMeta] = useState<RenderMeta | null>(null);

  useEffect(() => {
    fetch('/api/najda/meta')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RenderMeta | null) => {
        if (data) setMeta(data);
      })
      .catch(() => undefined);
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setVideoErr(null);
      void v.play().catch((err) => {
        setVideoErr(err instanceof Error ? err.message : 'تعذّر تشغيل الفيديو');
      });
    } else {
      v.pause();
    }
  };

  const triggerDownload = async (key: 'video' | 'cover' | 'answer', url: string, filename: string) => {
    setDownloadingKey(key);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objUrl), 3000);
    } catch {
      window.location.href = url;
    } finally {
      setDownloadingKey(null);
    }
  };

  const jumpToShot = (shot: (typeof SHOTS)[number]) => {
    const v = videoRef.current;
    setActiveShotId(shot.id);
    if (!v) return;
    v.currentTime = shot.timeSec;
    setVideoErr(null);
    void v.play().catch(() => undefined);
    v.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    let current: string = SHOTS[0].id;
    for (const s of SHOTS) {
      if (t >= s.timeSec - 0.8) current = s.id;
    }
    if (current !== activeShotId) setActiveShotId(current);
  };

  const sizeLabel = meta ? `${(meta.sizeBytes / (1024 * 1024)).toFixed(1)} MB` : '1080×1920';
  const durationLabel = meta ? `${Math.round(meta.durationSec)} ثانية` : '25 ثانية';

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#142235] text-[#F5F1E8] selection:bg-[#A64B3A]/35 selection:text-[#F5F1E8]"
    >
      {/* Clean 3-Zone Editorial Top Bar */}
      <header className="border-b border-[#F5F1E8]/12 bg-[#142235]/95">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#video"
            className="font-arabic-display font-bold text-lg text-[#F5F1E8] whitespace-nowrap shrink-0"
          >
            من بيتين
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#F5F1E8]/68">
            <a href="#video" className="hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0">
              الفيديو
            </a>
            <a href="#scenes" className="hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0">
              المشاهد
            </a>
            <a href="#assets" className="hover:text-[#F5F1E8] transition-colors whitespace-nowrap shrink-0">
              الغلاف والإجابة
            </a>
          </nav>

          <button
            type="button"
            onClick={() => void triggerDownload('video', DOWNLOAD_VIDEO_URL, 'minbaytayn-najda.mp4')}
            disabled={downloadingKey === 'video'}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A64B3A] hover:bg-[#b75644] disabled:opacity-60 text-[#F5F1E8] font-arabic-display font-bold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {downloadingKey === 'video' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            تحميل MP4
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 md:py-14 space-y-16">
        {/* Section 1: Hero Video & Poem */}
        <section id="video" className="grid grid-cols-1 md:grid-cols-[minmax(0,380px)_1fr] gap-10 md:gap-16 items-center">
          <div className="mx-auto w-full max-w-[380px]">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-[#0F1B2B] border border-[#F5F1E8]/15 shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
              <video
                ref={videoRef}
                poster={COVER_URL}
                controls
                playsInline
                preload="metadata"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={handleTimeUpdate}
                onError={() => setVideoErr('تعذّر تشغيل الفيديو مباشرة داخل المتصفّح')}
                className="w-full h-full object-cover bg-[#09121F]"
              >
                <source src={VIDEO_URL} type="video/mp4" />
                <source src={FALLBACK_VIDEO_URL} type="video/mp4" />
              </video>

              {!isPlaying && !videoErr && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="تشغيل الفيديو"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#A64B3A] text-[#F5F1E8] flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:bg-[#b75644] transition-colors cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current mr-0.5" />
                </button>
              )}
            </div>

            {videoErr && (
              <p className="mt-4 text-center text-xs text-[#F5F1E8]/75">
                {videoErr} — يمكنك تحميل ملف MP4 مباشرة من الزر المجاور.
              </p>
            )}
          </div>

          <div className="space-y-8 text-center md:text-right">
            <div className="space-y-3">
              <div className="flex items-center justify-center md:justify-start gap-2 text-xs text-[#F5F1E8]/68 tabular-nums">
                <span>لغز شعري</span>
                <span aria-hidden="true">·</span>
                <span>9:16 عمودي</span>
                <span aria-hidden="true">·</span>
                <span>{durationLabel}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">{sizeLabel}</span>
              </div>
              <h1 className="font-arabic-display text-3xl sm:text-5xl font-extrabold text-[#F5F1E8] leading-tight">
                من بيتين
              </h1>
            </div>

            {/* Clean Warm Ivory Editorial Poem Surface */}
            <div className="bg-[#F5F1E8] border border-[#F5F1E8]/15 rounded-2xl p-6 sm:p-8 space-y-4">
              {POEM_LINES.map((line, i) => (
                <p
                  key={i}
                  className={`font-arabic-display text-lg sm:text-2xl leading-[1.75] ${
                    i === 2 ? 'pt-2 border-t border-[#142235]/10' : ''
                  } text-[#142235] font-bold`}
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#A64B3A] hover:bg-[#b75644] text-[#F5F1E8] font-arabic-display font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                {isPlaying ? 'إيقاف مؤقت' : 'تشغيل الفيديو'}
              </button>

              <button
                type="button"
                onClick={() => void triggerDownload('video', DOWNLOAD_VIDEO_URL, 'minbaytayn-najda.mp4')}
                disabled={downloadingKey === 'video'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#F5F1E8]/22 text-[#F5F1E8] hover:bg-[#F5F1E8]/8 disabled:opacity-60 font-arabic-display font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {downloadingKey === 'video' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#F5F1E8]" />
                ) : (
                  <Download className="w-4 h-4 text-[#F5F1E8]/80" />
                )}
                تحميل الفيديو
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: Delivered Cover & Answer Reveal Card */}
        <section id="assets" className="space-y-8 pt-10 border-t border-[#F5F1E8]/12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-arabic-display text-2xl font-bold text-[#F5F1E8]">
              الغلاف وصورة الإجابة
            </h2>
            <span className="text-sm text-[#F5F1E8]/62">
              تصميم موحّد بمقاس 1080×1920 جاهز للنشر
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Cover Card */}
            <div className="bg-[#1A2B42] border border-[#F5F1E8]/12 rounded-2xl p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-arabic-display text-lg font-bold text-[#F5F1E8]">
                    غلاف الفيديو
                  </h3>
                  <p className="text-xs text-[#F5F1E8]/62 mt-1">
                    بدون كشف الإجابة · 1080×1920
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void triggerDownload('cover', DOWNLOAD_COVER_URL, 'minbaytayn-cover.jpg')}
                  disabled={downloadingKey === 'cover'}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#F5F1E8]/24 text-[#F5F1E8] hover:bg-[#F5F1E8]/10 text-xs font-arabic-display font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {downloadingKey === 'cover' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  تحميل الغلاف
                </button>
              </div>
              <div className="aspect-[9/16] max-h-[540px] mx-auto w-full max-w-[304px] overflow-hidden rounded-xl bg-[#0F1B2B] border border-[#F5F1E8]/12">
                <img
                  src={COVER_URL}
                  alt="غلاف فيديو من بيتين"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Answer Reveal Card (protected from accidental spoiler!) */}
            <div className="bg-[#1A2B42] border border-[#F5F1E8]/12 rounded-2xl p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-arabic-display text-lg font-bold text-[#F5F1E8]">
                    صورة الإجابة
                  </h3>
                  <p className="text-xs text-[#F5F1E8]/62 mt-1">
                    توضح الحلّ ودلالة الجوف · 1080×1920
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealAnswer((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#243954] hover:bg-[#2c4666] text-[#F5F1E8] text-xs font-arabic-display font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {revealAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {revealAnswer ? 'إخفاء' : 'إظهار'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void triggerDownload('answer', DOWNLOAD_ANSWER_URL, 'minbaytayn-answer.jpg')}
                    disabled={downloadingKey === 'answer'}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#F5F1E8]/24 text-[#F5F1E8] hover:bg-[#F5F1E8]/10 text-xs font-arabic-display font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {downloadingKey === 'answer' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    تحميل
                  </button>
                </div>
              </div>

              <div className="relative aspect-[9/16] max-h-[540px] mx-auto w-full max-w-[304px] overflow-hidden rounded-xl bg-[#0F1B2B] border border-[#F5F1E8]/12">
                <img
                  src={ANSWER_URL}
                  alt="صورة حل اللغز: نجدة"
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-all duration-300 ${
                    revealAnswer ? 'blur-0 scale-100' : 'blur-2xl scale-105 brightness-75'
                  }`}
                />
                {!revealAnswer && (
                  <button
                    type="button"
                    onClick={() => setRevealAnswer(true)}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#142235]/45 hover:bg-[#142235]/35 transition-colors cursor-pointer"
                  >
                    <Eye className="w-8 h-8 text-[#F5F1E8]" />
                    <span className="font-arabic-display font-bold text-sm text-[#F5F1E8]">
                      اضغط لإظهار الإجابة
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: 6-Scene Storyboard Strip */}
        <section id="scenes" className="space-y-6 pt-10 border-t border-[#F5F1E8]/12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-arabic-display text-2xl font-bold text-[#F5F1E8]">
              مشاهد الفيديو (6 لوحات)
            </h2>
            <span className="text-sm text-[#F5F1E8]/62">
              اضغط على أي مشهد للانتقال إلى لحظته في الفيديو
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {SHOTS.map((shot) => {
              const isActive = shot.id === activeShotId;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => jumpToShot(shot)}
                  className={`group text-right rounded-xl overflow-hidden border transition-colors cursor-pointer bg-[#1A2B42] ${
                    isActive
                      ? 'border-[#A64B3A]'
                      : 'border-[#F5F1E8]/12 hover:border-[#F5F1E8]/35'
                  }`}
                >
                  <div className="aspect-[9/16] w-full overflow-hidden bg-[#0F1B2B]">
                    <img
                      src={shot.thumb}
                      alt={shot.label}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>
                  <div className="px-3 py-2 text-xs font-arabic-body text-[#F5F1E8] truncate">
                    {shot.label}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
