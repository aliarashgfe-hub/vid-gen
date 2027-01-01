import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  CalmReveal,
  QuietSurface,
  SubtleMark,
  ThinRule,
  useProtoFonts,
} from './primitives.tsx';
import {
  MB_CANVAS,
  MB_COLORS,
  MB_EASE,
  MB_FONT,
  MB_POEM,
  MB_TIMING,
  calmProg,
} from './tokens.ts';

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * PROTOTYPE 1 — OPENING (0.00s → 3.00s)
 * Canvas: Deep Navy (#142235) · Primary Focal Element: «من بيتين» + one rule
 * Composition: Pure serene symmetry with ~80% negative space.
 * Motion: Single centered title fade/settle (0.62s) + hairline draw (0.72s).
 * Hold: Completely static from 1.25s → 3.00s so the viewer exhales immediately.
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const ProtoOpening: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  return (
    <QuietSurface tone="navy">
      {/* One quiet vertical hairline whisper above the title */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 1,
          height: 296 * calmProg(timeSec, 0.08, 0.9, MB_EASE.calm),
          backgroundColor: 'rgba(245, 241, 232, 0.24)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          paddingInline: MB_CANVAS.padX,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          direction: 'rtl',
          textAlign: 'center',
        }}
      >
        <CalmReveal
          timeSec={timeSec}
          at={0.18}
          dur={0.62}
          distance={10}
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 30,
            fontWeight: 400,
            color: 'rgba(245, 241, 232, 0.78)',
            marginBottom: 40,
          }}
        >
          لغزٌ شعري
        </CalmReveal>

        <CalmReveal
          timeSec={timeSec}
          at={0.34}
          dur={0.65}
          distance={16}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 132,
            fontWeight: 700,
            lineHeight: 1.45,
            color: MB_COLORS.ivory,
            paddingBlock: 8,
          }}
        >
          من بيتين
        </CalmReveal>

        <div style={{ marginTop: 44 }}>
          <ThinRule
            timeSec={timeSec}
            at={0.62}
            dur={0.72}
            width={160}
            height={3}
            color={MB_COLORS.terracotta}
            origin="center"
          />
        </div>
      </div>
    </QuietSurface>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * PROTOTYPE 2 — POETRY (3.00s → 10.60s, local 0.00 → 7.60s)
 * Canvas: Warm Ivory (#F5F1E8) — maximum reading calm & editorial warmth.
 * Composition: Refined right-aligned classical poem block offset gently above
 * center with ONE slender terracotta margin accent on the right reading edge.
 * Motion: Whole hemistich 1 reveals calmly (0.35s) → holds completely still.
 *         Whole hemistich 2 reveals calmly (2.95s) → BOTH remain 100% static
 *         for 4.0+ seconds of effortless, unhurried reading!
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const ProtoPoetry: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = Math.max(0, timeSec);
  const railGrow = calmProg(local, 0.12, 0.85, MB_EASE.calm);

  return (
    <QuietSurface tone="ivory">
      {/* One quiet vertical reading-margin hairline (never crosses text, zero motion after 1.0s) */}
      <div
        style={{
          position: 'absolute',
          top: 738,
          right: MB_CANVAS.padX,
          width: 3,
          height: 312 * railGrow,
          backgroundColor: MB_COLORS.terracotta,
        }}
      />

      {/* Quiet secondary faint horizontal baseline far below the poem for architectural balance */}
      <div
        style={{
          position: 'absolute',
          bottom: 212,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          height: 1,
          backgroundColor: MB_COLORS.navyHairline,
          opacity: calmProg(local, 0.25, 0.7),
        }}
      />

      {/* Small serene context label — strictly quiet, far above poem */}
      <div
        style={{
          position: 'absolute',
          top: MB_CANVAS.safeTop + 8,
          right: MB_CANVAS.padX,
          direction: 'rtl',
        }}
      >
        <CalmReveal
          timeSec={local}
          at={0.18}
          dur={0.5}
          distance={8}
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 28,
            fontWeight: 400,
            color: MB_COLORS.navyMuted,
          }}
        >
          البيت الأوّل
        </CalmReveal>
      </div>

      {/* Main Poetry Block — complete hemistichs, generous line spacing, ZERO word-by-word jumping */}
      <div
        style={{
          position: 'absolute',
          top: 716,
          right: MB_CANVAS.padX + 48,
          left: MB_CANVAS.padX,
          direction: 'rtl',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          gap: 64,
        }}
      >
        <CalmReveal
          timeSec={local}
          at={0.35}
          dur={0.65}
          distance={14}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 66,
            fontWeight: 700,
            lineHeight: 1.75,
            color: MB_COLORS.navy,
          }}
        >
          {MB_POEM.verse1a}
        </CalmReveal>

        <CalmReveal
          timeSec={local}
          at={2.85}
          dur={0.65}
          distance={14}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 66,
            fontWeight: 700,
            lineHeight: 1.75,
            color: MB_COLORS.navy,
          }}
        >
          {MB_POEM.verse1b}
        </CalmReveal>
      </div>

      <SubtleMark tone="ivory" opacity={0.62} />
    </QuietSurface>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * PROTOTYPE 3 — AUDIENCE INTERACTION (10.60s → 15.60s, local 0.00 → 5.00s)
 * Canvas: Deep Navy (#142235) — calm contemplative closure.
 * Visual Metaphor: Single thin open editorial circle (an incomplete ring
 * inviting completion — pure mystery, zero bouncing, zero exclamation noise).
 * Text: Quietly balanced «ما هي؟» + «اكتب إجابتك في التعليقات». ZERO spoiler.
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const ProtoInteraction: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = Math.max(0, timeSec);
  // Single calm SVG arc draw (strokeDashoffset), then completely still!
  const arcProg = calmProg(local, 0.12, 0.92, MB_EASE.calm);
  const radius = 152;
  const circumference = 2 * Math.PI * radius;

  return (
    <QuietSurface tone="navy">
      {/* Centered Quiet Open-Ring Emblem */}
      <svg
        width={MB_CANVAS.width}
        height={MB_CANVAS.height}
        viewBox={`0 0 ${MB_CANVAS.width} ${MB_CANVAS.height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform="translate(540, 740)">
          {/* Subtle static inner guide circle */}
          <circle
            r={radius}
            fill="none"
            stroke={MB_COLORS.ivoryHairline}
            strokeWidth={1.5}
          />
          {/* One refined open arc in muted terracotta (stops at ~280° — invites viewer to close the riddle) */}
          <circle
            r={radius}
            fill="none"
            stroke={MB_COLORS.terracotta}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - arcProg * 0.74)}
            transform="rotate(-90)"
          />
        </g>
      </svg>

      {/* Arabic Question Mark cleanly centered inside the open circle */}
      <div
        style={{
          position: 'absolute',
          top: 588,
          left: 0,
          right: 0,
          height: 304,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          direction: 'rtl',
        }}
      >
        <CalmReveal
          timeSec={local}
          at={0.45}
          dur={0.55}
          distance={10}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 132,
            fontWeight: 500,
            lineHeight: 1,
            color: MB_COLORS.ivory,
            paddingTop: 12,
          }}
        >
          ؟
        </CalmReveal>
      </div>

      {/* Understated Question & Invitation */}
      <div
        style={{
          position: 'absolute',
          top: 996,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          direction: 'rtl',
        }}
      >
        <CalmReveal
          timeSec={local}
          at={0.65}
          dur={0.62}
          distance={12}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 96,
            fontWeight: 700,
            lineHeight: 1.45,
            color: MB_COLORS.ivory,
          }}
        >
          ما هي؟
        </CalmReveal>

        <div style={{ marginTop: 40, marginBottom: 40 }}>
          <ThinRule
            timeSec={local}
            at={0.95}
            dur={0.6}
            width={112}
            height={2}
            color={MB_COLORS.terracotta}
            origin="center"
          />
        </div>

        <CalmReveal
          timeSec={local}
          at={1.15}
          dur={0.58}
          distance={10}
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 38,
            fontWeight: 400,
            lineHeight: 1.6,
            color: MB_COLORS.ivoryMuted,
          }}
        >
          اكتب إجابتك في التعليقات
        </CalmReveal>
      </div>

      <SubtleMark tone="navy" opacity={0.48} />
    </QuietSurface>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * STANDALONE FULL-STILL WRAPPERS (for clean 1080×1920 + 360×640 evaluation)
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const ProtoOpeningStill: React.FC = () => {
  useProtoFonts();
  return <ProtoOpening timeSec={2.4} />;
};

export const ProtoPoetryStill: React.FC = () => {
  useProtoFonts();
  return <ProtoPoetry timeSec={5.8} />;
};

export const ProtoInteractionStill: React.FC = () => {
  useProtoFonts();
  return <ProtoInteraction timeSec={3.6} />;
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * TYPOGRAPHY SPECIMEN SHEET (verifying real diacritics & glyph shaping)
 * Compares The Year of the Camel (Regular vs Bold) across ALL 4 exact verses!
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const ProtoTypeSpecimen: React.FC = () => {
  useProtoFonts();
  const verses = [MB_POEM.verse1a, MB_POEM.verse1b, MB_POEM.verse2a, MB_POEM.verse2b];

  return (
    <QuietSurface tone="ivory">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          paddingInline: 80,
          paddingBlock: 96,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          direction: 'rtl',
          textAlign: 'right',
        }}
      >
        {/* Header */}
        <div>
          <div style={{ fontFamily: MB_FONT.supporting, fontSize: 28, fontWeight: 700, color: MB_COLORS.terracotta }}>
            فحص الخط والتشكيل — من بيتين
          </div>
          <div style={{ fontFamily: MB_FONT.supporting, fontSize: 24, color: MB_COLORS.navyMuted, marginTop: 8 }}>
            The Year of the Camel · عرض كامل لجميع الأبيات والتشكيل
          </div>
          <div style={{ width: '100%', height: 1, backgroundColor: MB_COLORS.navyHairline, marginTop: 28 }} />
        </div>

        {/* Weight 700 · Poetry Size 66px / 1.75 */}
        <div>
          <div style={{ fontFamily: MB_FONT.supporting, fontSize: 24, color: MB_COLORS.navyMuted, marginBottom: 24 }}>
            الوزن 700 (Bold) — مقاس 66px · تباعد 1.75
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {verses.map((line, i) => (
              <div
                key={`b-${i}`}
                style={{
                  fontFamily: MB_FONT.display,
                  fontSize: 66,
                  fontWeight: 700,
                  lineHeight: 1.75,
                  color: MB_COLORS.navy,
                  backgroundColor: 'rgba(20, 34, 53, 0.03)',
                  paddingInline: 16,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Weight 500 · Medium 60px / 1.75 */}
        <div>
          <div style={{ fontFamily: MB_FONT.supporting, fontSize: 24, color: MB_COLORS.navyMuted, marginBottom: 24 }}>
            الوزن 500 (Medium) — مقاس 60px · تباعد 1.75
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {verses.map((line, i) => (
              <div
                key={`m-${i}`}
                style={{
                  fontFamily: MB_FONT.display,
                  fontSize: 60,
                  fontWeight: 500,
                  lineHeight: 1.75,
                  color: MB_COLORS.navy,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Diacritics close-up bar (check exact problematic words: ومطلوبةٌ، هادئاً، الحظّ، لغزٌ) */}
        <div
          style={{
            borderTop: `1px solid ${MB_COLORS.navyHairline}`,
            paddingTop: 28,
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: MB_FONT.supporting, fontSize: 22, color: MB_COLORS.navyMuted }}>
            اختبار التشكيل:
          </span>
          {['ومطلوبةٌ', 'هادئاً', 'الحظّ', 'جوفها', 'من بيتين'].map((w) => (
            <span
              key={w}
              style={{
                fontFamily: MB_FONT.display,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 1.8,
                color: MB_COLORS.terracotta,
              }}
            >
              {w}
            </span>
          ))}
        </div>
      </div>
    </QuietSurface>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * PROTOTYPE MOTION REEL (15.6s = 468 frames @ 30fps)
 * Plays all 3 scenes back-to-back with calm 750ms editorial cross-dissolves!
 *   - 0.00 → 3.20s  Opening
 *   - 2.65 → 10.60s Poetry (Verse 1 complete hemistichs + 4s calm static hold)
 *   - 9.95 → 15.60s Audience Interaction
 * ──────────────────────────────────────────────────────────────────────────────
 */
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const ProtoReel: React.FC = () => {
  useProtoFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const p2Opacity = calmProg(t, 2.55, MB_TIMING.transitionDur, MB_EASE.transition);
  const p3Opacity = calmProg(t, 9.85, MB_TIMING.transitionDur, MB_EASE.transition);

  return (
    <AbsoluteFill style={{ backgroundColor: MB_COLORS.navy }}>
      {t < 3.45 && <ProtoOpening timeSec={t} />}

      {t >= 2.5 && t < 10.75 && (
        <AbsoluteFill style={{ opacity: p2Opacity }}>
          <ProtoPoetry timeSec={t - 2.65} />
        </AbsoluteFill>
      )}

      {t >= 9.8 && (
        <AbsoluteFill style={{ opacity: p3Opacity }}>
          <ProtoInteraction timeSec={t - 10.0} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
