import React from 'react';
import { CalmReveal, QuietSurface, SubtleMark, ThinRule } from './primitives.tsx';
import { MB_CANVAS, MB_COLORS, MB_EASE, MB_FONT, calmProg } from './tokens.ts';

/**
 * 1. Opening Scene — Deep Navy serenity with generous negative space (~80%).
 *    One quiet top hairline, kicker, series title «من بيتين», single terracotta rule.
 */
export const OpeningScene: React.FC<{
  timeSec: number;
  kickerLabel: string;
  seriesName: string;
}> = ({ timeSec, kickerLabel, seriesName }) => (
  <QuietSurface tone="navy">
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 1,
        height: 296 * calmProg(timeSec, 0.08, 0.9, MB_EASE.calm),
        backgroundColor: MB_COLORS.ivoryHairline,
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
          color: MB_COLORS.ivorySoft,
          marginBottom: 40,
        }}
      >
        {kickerLabel}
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
        {seriesName}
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

/**
 * 2. Verse 1 Scene — Warm Ivory paper canvas.
 *    Right-aligned classical hemistichs beside one optically aligned terracotta margin rail.
 *    Whole phrases reveal calmly synced to narration and remain 100% static while reading.
 */
export const Verse1Scene: React.FC<{
  timeSec: number; // local seconds
  line1At: number; // local seconds
  line2At: number; // local seconds
  line1: string;
  line2: string;
  seriesName: string;
}> = ({ timeSec, line1At, line2At, line1, line2, seriesName }) => {
  const railGrow = calmProg(timeSec, 0.12, 0.85, MB_EASE.calm);

  return (
    <QuietSurface tone="ivory">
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

      <div
        style={{
          position: 'absolute',
          bottom: 212,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          height: 1,
          backgroundColor: MB_COLORS.navyHairline,
          opacity: calmProg(timeSec, 0.25, 0.7),
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: MB_CANVAS.safeTop + 8,
          right: MB_CANVAS.padX,
          direction: 'rtl',
        }}
      >
        <CalmReveal
          timeSec={timeSec}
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
          timeSec={timeSec}
          at={line1At}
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
          {line1}
        </CalmReveal>

        <CalmReveal
          timeSec={timeSec}
          at={line2At}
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
          {line2}
        </CalmReveal>
      </div>

      <SubtleMark tone="ivory" text={seriesName} opacity={0.6} />
    </QuietSurface>
  );
};

/**
 * 3. Verse 2 Scene — Deep Navy canvas (rhythmic contrast & distinct composition!).
 *    Balanced left-offset horizontal hairline anchor above the right-aligned second verse
 *    with generous negative space below for unhurried contemplation.
 */
export const Verse2Scene: React.FC<{
  timeSec: number; // local seconds
  line1At: number; // local seconds
  line2At: number; // local seconds
  line1: string;
  line2: string;
  seriesName: string;
}> = ({ timeSec, line1At, line2At, line1, line2, seriesName }) => (
  <QuietSurface tone="navy">
    <div
      style={{
        position: 'absolute',
        top: MB_CANVAS.safeTop + 8,
        right: MB_CANVAS.padX,
        direction: 'rtl',
      }}
    >
      <CalmReveal
        timeSec={timeSec}
        at={0.18}
        dur={0.5}
        distance={8}
        style={{
          fontFamily: MB_FONT.supporting,
          fontSize: 28,
          fontWeight: 400,
          color: MB_COLORS.ivoryMuted,
        }}
      >
        البيت الثّاني
      </CalmReveal>
    </div>

    {/* Delicate horizontal accent resting peacefully above the second verse */}
    <div
      style={{
        position: 'absolute',
        top: 760,
        right: MB_CANVAS.padX,
        left: MB_CANVAS.padX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        direction: 'rtl',
      }}
    >
      <ThinRule
        timeSec={timeSec}
        at={0.14}
        dur={0.78}
        width={136}
        height={3}
        color={MB_COLORS.terracotta}
        origin="right"
        style={{ marginBottom: 60 }}
      />

      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 64,
          textAlign: 'right',
        }}
      >
        <CalmReveal
          timeSec={timeSec}
          at={line1At}
          dur={0.65}
          distance={14}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 66,
            fontWeight: 700,
            lineHeight: 1.75,
            color: MB_COLORS.ivory,
          }}
        >
          {line1}
        </CalmReveal>

        <CalmReveal
          timeSec={timeSec}
          at={line2At}
          dur={0.65}
          distance={14}
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 66,
            fontWeight: 700,
            lineHeight: 1.75,
            color: MB_COLORS.ivorySoft,
          }}
        >
          {line2}
        </CalmReveal>
      </div>
    </div>

    {/* Subtle horizontal baseline rule echoing Verse 1 continuity */}
    <div
      style={{
        position: 'absolute',
        bottom: 212,
        left: MB_CANVAS.padX,
        right: MB_CANVAS.padX,
        height: 1,
        backgroundColor: MB_COLORS.ivoryHairline,
        opacity: calmProg(timeSec, 0.25, 0.7),
      }}
    />

    <SubtleMark tone="navy" text={seriesName} opacity={0.5} />
  </QuietSurface>
);

/**
 * 4. Reflection Pause Scene — Warm Ivory silent breathing room (zero extra text!).
 *    One single delicate circle motif representing «الجوف» quietly opening and holding still.
 */
export const ReflectionScene: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const outer = calmProg(timeSec, 0.15, 1.0, MB_EASE.calm);
  const inner = calmProg(timeSec, 0.45, 0.9, MB_EASE.calm);
  const rOuter = 112 + outer * 44;

  return (
    <QuietSurface tone="ivory">
      <svg
        width={MB_CANVAS.width}
        height={MB_CANVAS.height}
        viewBox={`0 0 ${MB_CANVAS.width} ${MB_CANVAS.height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform="translate(540, 960)">
          <circle
            r={rOuter}
            fill="none"
            stroke={MB_COLORS.navyHairline}
            strokeWidth={1.5}
            opacity={outer}
          />
          <circle
            r={12}
            fill={MB_COLORS.terracotta}
            opacity={inner}
          />
        </g>
      </svg>
    </QuietSurface>
  );
};

/**
 * 5. Audience Interaction Scene — Deep Navy contemplative closure.
 *    Approved open terracotta arc (266°, NO redundant center dot!) + optically centered «؟».
 */
export const InteractionScene: React.FC<{
  timeSec: number;
  question: string;
  cta: string;
  seriesName: string;
}> = ({ timeSec, question, cta, seriesName }) => {
  const arcProg = calmProg(timeSec, 0.12, 0.92, MB_EASE.calm);
  const radius = 152;
  const circumference = 2 * Math.PI * radius;

  return (
    <QuietSurface tone="navy">
      <svg
        width={MB_CANVAS.width}
        height={MB_CANVAS.height}
        viewBox={`0 0 ${MB_CANVAS.width} ${MB_CANVAS.height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <g transform="translate(540, 740)">
          <circle r={radius} fill="none" stroke={MB_COLORS.ivoryHairline} strokeWidth={1.5} />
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
          timeSec={timeSec}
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
          timeSec={timeSec}
          at={0.62}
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
          {question}
        </CalmReveal>

        <div style={{ marginTop: 40, marginBottom: 40 }}>
          <ThinRule
            timeSec={timeSec}
            at={0.92}
            dur={0.6}
            width={112}
            height={2}
            color={MB_COLORS.terracotta}
            origin="center"
          />
        </div>

        <CalmReveal
          timeSec={timeSec}
          at={1.1}
          dur={0.58}
          distance={10}
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 38,
            fontWeight: 400,
            lineHeight: 1.6,
            color: MB_COLORS.ivorySoft,
          }}
        >
          {cta}
        </CalmReveal>
      </div>

      <SubtleMark tone="navy" text={seriesName} opacity={0.48} />
    </QuietSurface>
  );
};

/**
 * 6. Closing Scene — Pure serene book-jacket back cover fade to rest.
 */
export const ClosingScene: React.FC<{
  timeSec: number;
  seriesName: string;
}> = ({ timeSec, seriesName }) => {
  const fadeOut = 1 - calmProg(timeSec, 1.35, 0.65, MB_EASE.transition);

  return (
    <QuietSurface tone="navy">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          direction: 'rtl',
          opacity: fadeOut,
        }}
      >
        <div
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 64,
            fontWeight: 700,
            color: MB_COLORS.ivory,
            lineHeight: 1.5,
          }}
        >
          {seriesName}
        </div>
        <div
          style={{
            width: 88,
            height: 2,
            backgroundColor: MB_COLORS.terracotta,
            marginTop: 28,
          }}
        />
      </div>
    </QuietSurface>
  );
};
