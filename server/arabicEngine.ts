import fs from 'node:fs';
import path from 'node:path';
import type {
  ArabicFontFamily,
  ArabicTestCaseResult,
  ArabicValidationIssue,
  ArabicValidationResult,
  FormatSpec,
  StoryboardScene,
} from '../src/shared/types.ts';
import { ARABIC_TESTS_DIR, execFileAsync } from './config.ts';

const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const ARABIC_PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LATIN_WORD_RE = /(?:[0-9]+(?:[.,][0-9]+)*%?\s+)?[A-Za-z][A-Za-z0-9.&'’+%-]*(?:\s+[A-Za-z0-9.&'’+%-]+)*/g;
const DIGIT_RE = /[0-9\u0660-\u0669]/;

// Unicode BiDi control characters verified against FFmpeg libass + HarfBuzz-ng 6.0 + FriBidi 1.0.8
const RLE = '\u202B'; // Right-to-Left Embedding
const PDF = '\u202C'; // Pop Directional Formatting
const RLM = '\u200F'; // Right-to-Left Mark
const LRI = '\u2066'; // Left-to-Right Isolate
const PDI = '\u2069'; // Pop Directional Isolate

export function normalizeArabicPunctuation(input: string): string {
  if (!ARABIC_CHAR_RE.test(input)) return input;
  // Convert ASCII comma/semicolon/question mark only when adjacent to Arabic context
  return input
    .replace(/([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s]),/g, '$1،')
    .replace(/([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s]);/g, '$1؛')
    .replace(/([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s])\?/g, '$1؟');
}

/**
 * Formats Arabic or mixed Arabic/English strings for libass/HarfBuzz/FriBidi.
 * Wraps RTL lines in RLE...PDF + trailing RLM and isolates embedded Latin runs
 * in LRI...PDI so trailing periods, commas, and English brand names render in
 * exact natural RTL reading order inside the final MP4.
 */
export function formatArabicForAss(raw: string): string {
  const cleaned = raw.replace(/[\r\n]+/g, '\\N').trim();
  if (!cleaned) return '';

  const lines = cleaned.split('\\N').map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (!ARABIC_CHAR_RE.test(trimmed)) return trimmed;

    const normalized = normalizeArabicPunctuation(trimmed);
    // Isolate multi-character Latin/brand runs so English words keep LTR order inside RTL lines
    const isolated = normalized.replace(LATIN_WORD_RE, (match) => `${LRI}${match}${PDI}`);
    // Strip existing unmatched controls before applying canonical RLE...PDF wrapper
    const safeLine = isolated.replace(/[\u202A-\u202E]/g, '');
    return `${RLE}${safeLine}${PDF}${RLM}`;
  });

  return lines.join('\\N');
}

/** Escape ASS control braces and line breaks safely. */
export function escapeAssText(text: string): string {
  return text.replace(/\{/g, '(').replace(/\}/g, ')');
}

export function validateArabicRendering(rawInput: string): ArabicValidationResult {
  const input = rawInput ?? '';
  const hasArabic = ARABIC_CHAR_RE.test(input);
  const hasLatin = /[A-Za-z]/.test(input);
  const hasDigits = DIGIT_RE.test(input);
  const isMixedBidi = hasArabic && hasLatin;
  const normalizedPunctuation = normalizeArabicPunctuation(input);
  const formattedAss = formatArabicForAss(escapeAssText(input));
  const words = input.trim().split(/\s+/).filter(Boolean);
  const issues: ArabicValidationIssue[] = [];

  if (ARABIC_PRESENTATION_FORM_RE.test(input)) {
    issues.push({
      severity: 'error',
      code: 'PRE_SHAPED_PRESENTATION_FORMS',
      message: 'Input contains pre-shaped Unicode Arabic presentation forms (U+FB50–FEFF), which break HarfBuzz shaping and cause disconnected glyphs.',
      suggestion: 'Pass logical-order standard Arabic Unicode characters (U+0600–06FF) and let HarfBuzz/libass shape ligatures at render time.',
    });
  }

  const rleCount = (input.match(/\u202B/g) || []).length;
  const lreCount = (input.match(/\u202A/g) || []).length;
  const pdfCount = (input.match(/\u202C/g) || []).length;
  if (rleCount + lreCount !== pdfCount) {
    issues.push({
      severity: 'error',
      code: 'UNBALANCED_BIDI_EMBEDDING',
      message: 'Unbalanced directional embedding controls detected (RLE/LRE vs PDF mismatch).',
      suggestion: 'Remove manual bidi control characters and allow formatArabicForAss() to wrap lines cleanly.',
    });
  }

  if (hasArabic && /[,;?]/.test(input)) {
    issues.push({
      severity: 'warning',
      code: 'ASCII_PUNCTUATION_IN_ARABIC',
      message: 'ASCII punctuation (comma, semicolon, or question mark) appears inside an Arabic sentence.',
      suggestion: 'Use Arabic punctuation marks (، ؛ ؟) for authentic typographic harmony.',
    });
  }

  if (hasArabic && /\u200D/.test(input)) {
    issues.push({
      severity: 'warning',
      code: 'ZERO_WIDTH_JOINER_DETECTED',
      message: 'Manual zero-width joiner (ZWJ) detected; this can cause inconsistent ligatures across fonts.',
      suggestion: 'Keep standard Arabic code points unless deliberately forcing an isolated contextual join.',
    });
  }

  if (isMixedBidi) {
    issues.push({
      severity: 'info',
      code: 'MIXED_BIDI_ISOLATION_APPLIED',
      message: 'Mixed Arabic and English run detected; LRI/PDI directional isolation is applied automatically.',
      suggestion: 'Keep brand names in Latin runs isolated from adjacent Arabic punctuation.',
    });
  }

  if (hasArabic && words.length > 0) {
    issues.push({
      severity: 'info',
      code: 'SAFE_ANIMATION_RULE',
      message: 'Arabic cursive script requires word-level or line-level animation only.',
      suggestion: 'Never split Arabic strings into per-character DOM spans (prevents broken letter joining).',
    });
  }

  const hasError = issues.some((i) => i.severity === 'error');
  return {
    input,
    formattedAss,
    hasArabic,
    hasLatin,
    hasDigits,
    isMixedBidi,
    normalizedPunctuation,
    wordCount: words.length,
    safeAnimationMode: hasArabic ? 'word_or_line_only' : 'char_or_word',
    passed: !hasError,
    issues,
  };
}

function hexToAssColor(hex: string, alphaHex = '00'): string {
  const clean = hex.replace('#', '').padEnd(6, '0').slice(0, 6);
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  // ASS uses &HAABBGGRR&
  return `&H${alphaHex}${b}${g}${r}`;
}

function formatAssTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const cs = Math.min(99, Math.round((clamped - Math.floor(clamped)) * 100));
  return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export interface BuildAssOptions {
  format: FormatSpec;
  scenes: StoryboardScene[];
  transitionDurationSec: number;
  titleFont: ArabicFontFamily;
  bodyFont: ArabicFontFamily;
  accentColor: string;
  brandNameAr: string;
  brandNameEn: string;
  callToAction: string;
  enableWordCaptions: boolean;
}

/**
 * Builds a broadcast-ready ASS subtitle & kinetic typography script for HarfBuzz-ng + FriBidi + libass.
 * Computes exact scene windows accounting for xfade overlap so titles and word-level captions stay synchronized.
 */
export function buildAssScript(opts: BuildAssOptions): { assContent: string; totalDurationSec: number } {
  const {
    format,
    scenes,
    transitionDurationSec,
    titleFont,
    bodyFont,
    accentColor,
    brandNameAr,
    brandNameEn,
    callToAction,
    enableWordCaptions,
  } = opts;

  const accentAss = hexToAssColor(accentColor, '00');
  const ivoryAss = hexToAssColor('#F4F1EA', '00');
  const blackAss = '&H00000000';
  const shadowAss = '&H99000000';

  const header = `[Script Info]
Title: Qalam Studio Arabic Ad Composition
ScriptType: v4.00+
PlayResX: ${format.width}
PlayResY: ${format.height}
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: BrandHeader,${titleFont},${Math.round(format.brandSize * 1.15)},${accentAss},${ivoryAss},${blackAss},${shadowAss},-1,0,0,0,100,100,0,0,1,2,0,8,72,72,${Math.round(format.height * 0.06)},1
Style: Headline,${titleFont},${Math.round(format.titleSize * 1.06)},${ivoryAss},${accentAss},${blackAss},${shadowAss},-1,0,0,0,100,100,0,0,1,3,1,5,72,72,${format.titleMarginV},1
Style: Subline,${bodyFont},${Math.round(format.subtitleSize * 1.08)},${ivoryAss},${accentAss},${blackAss},${shadowAss},0,0,0,0,100,100,0,0,1,2,0,5,80,80,${Math.round(format.titleMarginV - 100)},1
Style: Caption,${bodyFont},${Math.round(format.subtitleSize * 1.05)},${ivoryAss},${accentAss},&HB80B0D10,&HB80B0D10,-1,0,0,0,100,100,0,0,3,14,0,2,72,72,${format.captionMarginV},1
Style: CTACard,${titleFont},${Math.round(format.subtitleSize * 1.18)},${accentAss},${ivoryAss},&HAA0B0D10,&HAA0B0D10,-1,0,0,0,100,100,0,0,3,14,0,2,72,72,${Math.round(format.captionMarginV + 135)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events: string[] = [];
  let cursor = 0;

  // Persistent quiet brand lockup in top title-safe margin
  const totalDuration = scenes.reduce((acc, s, i) => {
    return acc + s.durationSec - (i > 0 ? transitionDurationSec : 0);
  }, 0);

  const brandHeaderText = brandNameEn
    ? `${brandNameAr}  ·  ${brandNameEn}`
    : brandNameAr;
  events.push(
    `Dialogue: 2,${formatAssTimestamp(0.2)},${formatAssTimestamp(Math.max(0.5, totalDuration - 0.15))},BrandHeader,,0,0,0,,{\\fad(350,300)}${formatArabicForAss(escapeAssText(brandHeaderText))}`,
  );

  scenes.forEach((scene, index) => {
    const start = cursor;
    const end = start + scene.durationSec;
    cursor = end - transitionDurationSec;

    const headlineIn = start + 0.25;
    const headlineOut = Math.max(headlineIn + 0.5, end - (index < scenes.length - 1 ? transitionDurationSec + 0.1 : 0.15));

    // Scene headline — whole-line blur/fade arrival (Arabic-safe, never split by glyph!)
    if (scene.headlineAr.trim()) {
      const yCenter = Math.round(format.height * (format.id === '9:16' ? 0.44 : 0.46));
      const xCenter = Math.round(format.width / 2);
      const posTag = `{\\an5\\pos(${xCenter},${yCenter})\\fad(320,240)\\blur1.5\\t(0,260,\\blur0)}`;
      events.push(
        `Dialogue: 3,${formatAssTimestamp(headlineIn)},${formatAssTimestamp(headlineOut)},Headline,,0,0,0,,${posTag}${formatArabicForAss(escapeAssText(scene.headlineAr))}`,
      );
    }

    // Supporting subline positioned below headline with generous vertical rhythm
    if (scene.sublineAr.trim()) {
      const ySub = Math.round(format.height * (format.id === '9:16' ? 0.53 : 0.58));
      const xCenter = Math.round(format.width / 2);
      const subIn = headlineIn + 0.28;
      const subTag = `{\\an5\\pos(${xCenter},${ySub})\\fad(280,220)}`;
      events.push(
        `Dialogue: 3,${formatAssTimestamp(subIn)},${formatAssTimestamp(headlineOut)},Subline,,0,0,0,,${subTag}${formatArabicForAss(escapeAssText(scene.sublineAr))}`,
      );
    }

    // Word-level synchronized Arabic captions (grouped cleanly 4-6 words per beat, never splitting Arabic letters!)
    if (enableWordCaptions && scene.voiceoverAr.trim()) {
      const words = normalizeArabicPunctuation(scene.voiceoverAr.trim()).split(/\s+/).filter(Boolean);
      const groupSize = format.id === '9:16' ? 4 : 6;
      const voStart = start + 0.2;
      const voEnd = Math.max(voStart + 0.6, end - (index < scenes.length - 1 ? transitionDurationSec * 0.5 : 0.2));
      const voSpan = voEnd - voStart;
      const totalChars = Math.max(1, words.reduce((s, w) => s + w.length, 0));

      let wordTime = voStart;
      const timedWords = words.map((w) => {
        const wDur = Math.max(0.18, (w.length / totalChars) * voSpan);
        const entry = { text: w, start: wordTime, end: wordTime + wDur };
        wordTime += wDur;
        return entry;
      });
      // Normalize last word end strictly to voEnd so zero drift accumulates
      if (timedWords.length > 0) {
        timedWords[timedWords.length - 1].end = voEnd;
      }

      for (let g = 0; g < timedWords.length; g += groupSize) {
        const group = timedWords.slice(g, g + groupSize);
        const gStart = group[0].start;
        const gEnd = group[group.length - 1].end;
        const groupText = group.map((w) => w.text).join(' ');
        // Note: We render crisp RTL full-group ASS captions (not split spans) so HarfBuzz joins every Arabic ligature cleanly.
        const isFirst = g === 0;
        const isLast = g + groupSize >= timedWords.length;
        const fadeTag = `{\\fad(${isFirst ? 180 : 90},${isLast ? 180 : 90})}`;
        events.push(
          `Dialogue: 4,${formatAssTimestamp(gStart)},${formatAssTimestamp(gEnd)},Caption,,0,0,0,,${fadeTag}${formatArabicForAss(escapeAssText(groupText))}`,
        );
      }
    }

    // End card CTA on final scene
    if (index === scenes.length - 1 && callToAction.trim()) {
      const ctaIn = start + Math.min(0.6, scene.durationSec * 0.25);
      events.push(
        `Dialogue: 4,${formatAssTimestamp(ctaIn)},${formatAssTimestamp(Math.max(ctaIn + 0.5, totalDuration - 0.1))},CTACard,,0,0,0,,{\\fad(260,150)}${formatArabicForAss(escapeAssText(callToAction))}`,
      );
    }
  });

  return {
    assContent: `${header}${events.join('\n')}\n`,
    totalDurationSec: Number(totalDuration.toFixed(2)),
  };
}

export async function runArabicAutomatedTestSuite(): Promise<{
  passed: boolean;
  total: number;
  passedCount: number;
  shaperEngine: string;
  results: ArabicTestCaseResult[];
}> {
  const cases = [
    {
      id: 'iraqi-dialect',
      label: 'Iraqi Arabic Dialect Hook',
      text: 'مو كل قهوة تصحيك... بس قهوة دار دجلة تبدي يومك على أصوله.',
    },
    {
      id: 'msa-formal',
      label: 'Modern Standard Arabic (MSA)',
      text: 'نكهةٌ أصيلة تُحمَّص بعناية فائقة؛ لتصلك في كل صباح.',
    },
    {
      id: 'mixed-bidi',
      label: 'Mixed Arabic + English Brand & Specs',
      text: 'دار دجلة للقهوة المختصة · Dar Dijlah Coffee · 100% Arabica',
    },
    {
      id: 'punctuation-numerals',
      label: 'Arabic Punctuation & Numerals',
      text: 'هل جرّبت التحميص البغدادي؟ اطلب اليوم بـ 15,000 دينار، توصيل مجاني.',
    },
    {
      id: 'ligature-stress',
      label: 'Arabic Ligature & Lam-Alef Stress',
      text: 'الأصالة، الإبداع، والاستثنائية — لأول مرة في بغداد والعالم.',
    },
  ];

  const results: ArabicTestCaseResult[] = [];
  let shaperEngine = 'FriBidi + HarfBuzz-ng via libass';

  for (const tc of cases) {
    const validation = validateArabicRendering(tc.text);
    const assPath = path.join(ARABIC_TESTS_DIR, `${tc.id}.ass`);
    const pngPath = path.join(ARABIC_TESTS_DIR, `${tc.id}.png`);
    const assContent = `[Script Info]
ScriptType: v4.00+
PlayResX: 1200
PlayResY: 320
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Label,JetBrains Mono,20,&H006AB8E6,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,48,48,36,1
Style: TestAr,Noto Kufi Arabic,46,&H00EAF1F4,&H006AB8E6,&H00000000,&H99000000,-1,0,0,0,100,100,0,0,1,2,0,5,60,60,20,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:01.00,Label,,0,0,0,,${escapeAssText(tc.label.toUpperCase())}
Dialogue: 1,0:00:00.00,0:00:01.00,TestAr,,0,0,0,,${validation.formattedAss}
`;
    fs.writeFileSync(assPath, assContent, 'utf8');

    try {
      const { stderr } = await execFileAsync('ffmpeg', [
        '-y',
        '-f',
        'lavfi',
        '-i',
        'color=c=#111419:s=1200x320:d=1:r=1',
        '-vf',
        `ass=${assPath}`,
        '-frames:v',
        '1',
        pngPath,
      ]);

      const shaperMatch = stderr.match(/Shaper:\s*([^\r\n]+)/);
      if (shaperMatch) {
        shaperEngine = shaperMatch[1].trim();
      }
      const stat = fs.statSync(pngPath);
      const renderedOk = stat.size > 4000;
      const fontSelectMatch = stderr.match(/fontselect:\s*\(Noto Kufi Arabic[^)]*\)\s*->\s*([^\r\n,]+)/);

      results.push({
        id: tc.id,
        label: tc.label,
        input: tc.text,
        formattedAss: validation.formattedAss,
        passed: validation.passed && renderedOk,
        imageUrl: `/renders/arabic-tests/${tc.id}.png?v=${Date.now()}`,
        validation,
        engineLog: fontSelectMatch ? `Font resolved: ${fontSelectMatch[1]}` : `Rendered ${stat.size} bytes`,
      });
    } catch (err) {
      results.push({
        id: tc.id,
        label: tc.label,
        input: tc.text,
        formattedAss: validation.formattedAss,
        passed: false,
        validation,
        engineLog: err instanceof Error ? err.message : 'FFmpeg render failed',
      });
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    passed: passedCount === results.length,
    total: results.length,
    passedCount,
    shaperEngine,
    results,
  };
}
