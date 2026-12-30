import { useRef, useState } from 'react';
import { Download, Loader2, Pause, Play } from 'lucide-react';

const VIDEO_URL = '/api/video/stream';
const FALLBACK_VIDEO_URL = '/renders/rabiiyat-vox-v1/output.mp4';
const DOWNLOAD_URL = '/api/video/download';
const POSTER_SRC = '/renders/rabiiyat-vox-v1/frames/kf-01.jpg';

const SHOTS = [
  { id: '1a', label: '01 · الافتتاح', timeSec: 0.9, thumb: '/renders/rabiiyat-vox-v1/frames/kf-01.jpg' },
  { id: '1b', label: '02 · الختم', timeSec: 3.1, thumb: '/renders/rabiiyat-vox-v1/frames/kf-02.jpg' },
  { id: '2a', label: '03 · حشا الأيام', timeSec: 5.8, thumb: '/renders/rabiiyat-vox-v1/frames/kf-03.jpg' },
  { id: '2b', label: '04 · الميزان', timeSec: 9.2, thumb: '/renders/rabiiyat-vox-v1/frames/kf-04.jpg' },
  { id: '3a', label: '05 · مَن غاب', timeSec: 12.6, thumb: '/renders/rabiiyat-vox-v1/frames/kf-05.jpg' },
  { id: '3b', label: '06 · الدهر أحول', timeSec: 15.8, thumb: '/renders/rabiiyat-vox-v1/frames/kf-06.jpg' },
  { id: '4a', label: '07 · الأنفاس', timeSec: 19.2, thumb: '/renders/rabiiyat-vox-v1/frames/kf-07.jpg' },
  { id: '4b', label: '08 · الرهينة', timeSec: 22.8, thumb: '/renders/rabiiyat-vox-v1/frames/kf-08.jpg' },
  { id: '5a', label: '09 · العقدة', timeSec: 26.5, thumb: '/renders/rabiiyat-vox-v1/frames/kf-09.jpg' },
  { id: '5b', label: '10 · والعهد أطول', timeSec: 31.0, thumb: '/renders/rabiiyat-vox-v1/frames/kf-10.jpg' },
  { id: '6a', label: '11 · ما هي؟', timeSec: 35.0, thumb: '/renders/rabiiyat-vox-v1/frames/kf-11.jpg' },
  { id: '6b', label: '12 · القصيدة', timeSec: 38.2, thumb: '/renders/rabiiyat-vox-v1/frames/kf-12.jpg' },
] as const;

const POEM_LINES = [
  'لَهَا فِي حَشَا الأَيَّامِ غُرْمٌ مُؤَجَّلُ',
  'يُطَالِبُهُ مَنْ غَابَ، وَالدَّهْرُ أَحْوَلُ',
  'تَلُوذُ بِهَا الأَنْفَاسُ وَهْيَ رَهِينَةٌ',
  'عَلَى ذِمَّةٍ لَمْ تُقْضَ، وَالعَهْدُ أَطْوَلُ',
] as const;

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeShotId, setActiveShotId] = useState<string>('1a');
  const [isDownloading, setIsDownloading] = useState(false);
  const [videoErr, setVideoErr] = useState<string | null>(null);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setVideoErr(null);
      void v.play().catch((err) => {
        setVideoErr(err instanceof Error ? err.message : 'تعذّر التشغيل');
      });
    } else {
      v.pause();
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch(DOWNLOAD_URL);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rabiiyat-vox.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch {
      window.location.href = DOWNLOAD_URL;
    } finally {
      setIsDownloading(false);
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
      if (t >= s.timeSec - 0.6) current = s.id;
    }
    if (current !== activeShotId) setActiveShotId(current);
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#111214] text-[#F1E7D2] selection:bg-[#D4B062]/30 selection:text-[#FAF3E3]"
    >
      <header className="border-b border-[#F1E7D2]/10 bg-[#111214]/95">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-[#9E2B25] inline-block" />
            <span className="font-arabic-display font-bold text-base text-[#FAF3E3]">
              رَبِيعِيَّات · رَبِيع العِرَاقِي
            </span>
          </div>
          <span className="text-xs font-mono-tabular text-[#D4B062]" dir="ltr">
            9:16 · 0:40 · 10.8 MB
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 md:py-12 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-[minmax(0,390px)_1fr] gap-8 md:gap-12 items-center">
          {/* Vertical 9:16 Video Player (native controls always unobstructed) */}
          <div className="mx-auto w-full max-w-[390px]">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#17181B] border border-[#D4B062]/30 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <video
                ref={videoRef}
                poster={POSTER_SRC}
                controls
                playsInline
                preload="metadata"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={handleTimeUpdate}
                onError={() => setVideoErr('تعذّر تحميل الفيديو في المشغّل')}
                className="w-full h-full object-contain bg-[#17181B]"
              >
                <source src={VIDEO_URL} type="video/mp4" />
                <source src={FALLBACK_VIDEO_URL} type="video/mp4" />
              </video>

              {!isPlaying && !videoErr && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="تشغيل الفيديو"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#9E2B25] text-[#FAF3E3] border-2 border-[#FAF3E3] flex items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.6)] hover:bg-[#b5342d] transition-colors cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current mr-0.5" />
                </button>
              )}
            </div>

            {videoErr && (
              <p className="mt-3 text-center text-xs text-[#D4B062]">
                {videoErr} — اضغط زر «تحميل MP4» بالأسفل لتشغيله على جهازك.
              </p>
            )}
          </div>

          <div className="space-y-7 text-center md:text-right">
            <div className="space-y-3">
              <div className="inline-block px-3 py-1 bg-[#9E2B25] text-[#FAF3E3] text-xs font-arabic-display font-bold">
                رَبِيعِيَّات
              </div>
              <h1 className="font-arabic-display text-3xl sm:text-4xl font-extrabold text-[#FAF3E3] leading-tight">
                لُغْزٌ مِنْ بَيْتَيْن
              </h1>
            </div>

            <div className="border-r-2 border-[#D4B062] pr-5 py-1 space-y-2.5">
              {POEM_LINES.map((line, i) => (
                <p
                  key={i}
                  className={`font-arabic-display text-lg sm:text-xl leading-relaxed ${
                    i === 3 ? 'text-[#D4B062] font-bold' : 'text-[#F1E7D2]'
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#9E2B25] hover:bg-[#b2322b] text-[#FAF3E3] font-arabic-display font-bold text-sm transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                {isPlaying ? 'إيقاف مؤقت' : 'تشغيل الفيديو'}
              </button>

              <button
                type="button"
                onClick={() => void handleDownload()}
                disabled={isDownloading}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#D4B062]/60 text-[#FAF3E3] hover:bg-[#D4B062]/15 disabled:opacity-60 font-arabic-display font-bold text-sm transition-colors cursor-pointer"
              >
                {isDownloading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#D4B062]" />
                ) : (
                  <Download className="w-4 h-4 text-[#D4B062]" />
                )}
                {isDownloading ? 'جاري التحميل...' : 'تحميل MP4'}
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-4 pt-6 border-t border-[#F1E7D2]/10">
          <div className="flex items-center justify-between">
            <h2 className="font-arabic-display font-bold text-base text-[#FAF3E3]">
              لقطات الفيديو (12 لوحة)
            </h2>
            <span className="text-xs text-[#F1E7D2]/60">اضغط على أي لقطة للانتقال إليها</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {SHOTS.map((shot) => {
              const isActive = shot.id === activeShotId;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => jumpToShot(shot)}
                  className={`group text-right rounded-lg overflow-hidden border transition-all cursor-pointer bg-[#17181B] ${
                    isActive
                      ? 'border-[#D4B062] ring-1 ring-[#D4B062]/60'
                      : 'border-[#F1E7D2]/12 hover:border-[#D4B062]/50'
                  }`}
                >
                  <div className="aspect-[9/16] w-full overflow-hidden">
                    <img
                      src={shot.thumb}
                      alt={shot.label}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>
                  <div className="px-2 py-1.5 text-[11px] font-arabic-body text-[#F1E7D2]/90 truncate">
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
