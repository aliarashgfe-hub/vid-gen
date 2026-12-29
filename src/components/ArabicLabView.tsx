import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Play, ShieldCheck } from 'lucide-react';
import type { ArabicTestCaseResult, ArabicValidationResult, SystemHealth } from '../shared/types.ts';

interface ArabicLabViewProps {
  health: SystemHealth | null;
}

export function ArabicLabView({ health }: ArabicLabViewProps) {
  const [sampleText, setSampleText] = useState(
    'قهوة دار دجلة المختصة · Dar Dijlah Coffee — هل جرّبت التحميص البغدادي بـ 100% Arabica؟',
  );
  const [validation, setValidation] = useState<ArabicValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const [suiteLoading, setSuiteLoading] = useState(false);
  const [suiteError, setSuiteError] = useState<string | null>(null);
  const [suiteResults, setSuiteResults] = useState<{
    passed: boolean;
    total: number;
    passedCount: number;
    shaperEngine: string;
    results: ArabicTestCaseResult[];
  } | null>(null);

  const runValidate = async () => {
    setIsValidating(true);
    try {
      const res = await fetch('/api/arabic/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sampleText }),
      });
      const data = (await res.json()) as ArabicValidationResult;
      setValidation(data);
    } finally {
      setIsValidating(false);
    }
  };

  const runSuite = async () => {
    setSuiteLoading(true);
    setSuiteError(null);
    try {
      const res = await fetch('/api/arabic/test-suite', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Test suite failed');
      setSuiteResults(data);
    } catch (err) {
      setSuiteError(err instanceof Error ? err.message : 'Test suite failed');
    } finally {
      setSuiteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Real engine capabilities summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-4">
          <div className="text-xs text-[#9BA1AB]">HarfBuzz Shaping</div>
          <div className="text-sm font-semibold text-[#F4F1EA] mt-1">
            {health?.harfbuzzEnabled ? 'Linked (libharfbuzz)' : 'Unavailable'}
          </div>
        </div>
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-4">
          <div className="text-xs text-[#9BA1AB]">BiDi Algorithm</div>
          <div className="text-sm font-semibold text-[#F4F1EA] mt-1">
            {health?.fribidiEnabled ? 'Enabled (FriBidi)' : 'Unavailable'}
          </div>
        </div>
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-4">
          <div className="text-xs text-[#9BA1AB]">ASS Subtitle Renderer</div>
          <div className="text-sm font-semibold text-[#F4F1EA] mt-1">
            {health?.libassEnabled ? 'Enabled (libass)' : 'Unavailable'}
          </div>
        </div>
        <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-4">
          <div className="text-xs text-[#9BA1AB]">Arabic System Fonts</div>
          <div className="text-sm font-semibold text-[#F4F1EA] mt-1 font-mono-tabular">
            {health?.arabicFonts.length ?? 0} installed
          </div>
        </div>
      </div>

      {/* Live validator */}
      <div className="border border-white/[0.08] bg-[#12151A] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#F4F1EA]">Arabic RTL &amp; BiDi Validator</h3>
            <p className="text-xs text-[#9BA1AB] mt-0.5">
              Verifies logical Unicode order, mixed Arabic/English isolation (LRI/PDI), Arabic punctuation, and safe animation rules before MP4 burn-in.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void runValidate()}
            disabled={isValidating}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.05] transition-colors whitespace-nowrap"
          >
            {isValidating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            Validate Copy
          </button>
        </div>

        <textarea
          dir="rtl"
          rows={2}
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          className="w-full px-4 py-3 text-base font-arabic-display bg-[#0B0D10] border border-white/[0.1] rounded-lg text-[#F4F1EA] focus:outline-none focus:border-[#E6B86A]"
        />

        {validation && (
          <div className="space-y-3 pt-2 border-t border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className={validation.passed ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
                {validation.passed ? 'Passed Validation' : 'Issues Found'}
              </span>
              <span className="text-[#9BA1AB]">·</span>
              <span className="text-[#D8D3C9] font-mono-tabular">{validation.wordCount} words</span>
              <span className="text-[#9BA1AB]">·</span>
              <span className="text-[#D8D3C9]">
                Mixed BiDi: {validation.isMixedBidi ? 'Yes (LRI/PDI applied)' : 'No'}
              </span>
              <span className="text-[#9BA1AB]">·</span>
              <span className="text-[#D8D3C9]">
                Animation: {validation.safeAnimationMode === 'word_or_line_only' ? 'Word / Line Only' : 'Any'}
              </span>
            </div>

            <div className="space-y-2">
              {validation.issues.map((issue) => (
                <div
                  key={issue.code}
                  className="flex items-start gap-3 text-xs p-3 rounded-lg bg-[#0B0D10] border border-white/[0.06]"
                >
                  {issue.severity === 'error' ? (
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#E6B86A] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="text-[#F4F1EA] font-medium">{issue.message}</div>
                    <div className="text-[#9BA1AB]">{issue.suggestion}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Real FFmpeg / HarfBuzz / libass Automated Render Test Suite */}
      <div className="border border-white/[0.08] bg-[#12151A] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 border-b border-white/[0.08]">
          <div>
            <h3 className="text-base font-semibold text-[#F4F1EA]">Automated MP4 Typography Render Tests</h3>
            <p className="text-xs text-[#9BA1AB] mt-0.5">
              Renders 5 challenging Arabic test sentences through FFmpeg + libass + HarfBuzz-ng to verify connected glyphs, punctuation order, and mixed English runs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void runSuite()}
            disabled={suiteLoading}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E6B86A] text-[#111214] hover:bg-[#efc680] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {suiteLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {suiteLoading ? 'Rendering Test Frames...' : 'Run Automated Suite'}
          </button>
        </div>

        {suiteError && (
          <div className="px-6 py-4 text-xs text-red-400 bg-red-950/20 border-b border-white/[0.08]">
            {suiteError}
          </div>
        )}

        {suiteResults ? (
          <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className={suiteResults.passed ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                {suiteResults.passedCount} / {suiteResults.total} Passed
              </span>
              <span className="text-[#9BA1AB]">·</span>
              <span className="text-[#9BA1AB] font-mono-tabular">{suiteResults.shaperEngine}</span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {suiteResults.results.map((item) => (
                <div
                  key={item.id}
                  className="border border-white/[0.08] bg-[#0B0D10] rounded-lg overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.06] text-xs">
                    <span className="font-medium text-[#F4F1EA]">{item.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[#9BA1AB] font-mono-tabular">{item.engineLog}</span>
                      <span className={item.passed ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
                        {item.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  </div>
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.label}
                      className="w-full h-auto block bg-[#111419]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="px-6 py-10 text-center text-xs text-[#9BA1AB]">
            Click <span className="text-[#F4F1EA]">Run Automated Suite</span> to render live PNG verification frames using the actual FFmpeg + HarfBuzz-ng + FriBidi pipeline.
          </div>
        )}
      </div>
    </div>
  );
}
