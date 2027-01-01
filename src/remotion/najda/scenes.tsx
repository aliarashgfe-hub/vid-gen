import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { DrawRule, EditorialGrid, KineticWord } from './motionKit.tsx';
import {
  MG_COLORS,
  MG_EASE,
  MG_FONT,
  MG_GRID,
  MG_HEIGHT,
  MG_POEM,
  MG_TIMELINE,
  MG_WIDTH,
  MG_WORD_CUES,
  prog,
} from './tokens.ts';

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * SCENE 01 · HOOK (0.00s → 2.40s) — Deep Lapis Swiss Editorial Poster
 * Visual Metaphor: Precision compass reticle & twin parallel architectural bars
 * locking together to frame «بيتين» (two poetic couplets).
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const Scene01Hook: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = timeSec - MG_TIMELINE.s1Hook.start;
  const gridIn = prog(local, 0, 0.75, MG_EASE.enter);
  const ringDraw = prog(local, 0.05, 0.95, MG_EASE.enter);
  const rotSlow = local * 18;
  const bar1 = prog(local, 0.25, 0.65, MG_EASE.wipe);
  const bar2 = prog(local, 0.42, 0.65, MG_EASE.wipe);
  const diamondScale = prog(local, 0.9, 0.45, MG_EASE.snap);

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.ink, overflow: 'hidden' }}>
      <EditorialGrid mode="dark" revealProgress={gridIn} />

      {/* Large geometric compass reticle cropped asymmetrically on the lower-left */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <g transform={`translate(240, 1280) rotate(${rotSlow.toFixed(2)})`}>
          <circle
            r={440}
            fill="none"
            stroke={MG_COLORS.paperHairline}
            strokeWidth={2}
            strokeDasharray={2765}
            strokeDashoffset={2765 * (1 - ringDraw)}
          />
          <circle
            r={330}
            fill="none"
            stroke={MG_COLORS.brass}
            strokeOpacity={0.55}
            strokeWidth={2}
            strokeDasharray="16 24"
            opacity={ringDraw}
          />
          {/* Compass crosshairs */}
          <line x1={-490} y1={0} x2={490} y2={0} stroke={MG_COLORS.paperHairline} strokeWidth={1.5} />
          <line x1={0} y1={-490} x2={0} y2={490} stroke={MG_COLORS.paperHairline} strokeWidth={1.5} />
        </g>

        <g transform={`translate(240, 1280) rotate(${(-rotSlow * 1.4).toFixed(2)})`}>
          <rect
            x={-160}
            y={-160}
            width={320}
            height={320}
            fill="none"
            stroke={MG_COLORS.brass}
            strokeWidth={3}
            opacity={prog(local, 0.35, 0.5)}
            transform={`rotate(45) scale(${(0.5 + diamondScale * 0.5).toFixed(4)})`}
          />
        </g>

        {/* Twin architectural couplet bars representing "بيتين" */}
        <rect
          x={72}
          y={1020}
          width={936 * bar1}
          height={18}
          fill={MG_COLORS.brass}
        />
        <rect
          x={72 + 936 * (1 - bar2)}
          y={1064}
          width={936 * bar2}
          height={18}
          fill={MG_COLORS.vermilion}
        />
      </svg>

      {/* Bold Asymmetric Giant Display Typography (upper-right anchor) */}
      <div
        style={{
          position: 'absolute',
          top: 296,
          right: MG_GRID.padX,
          left: MG_GRID.padX,
          direction: 'rtl',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: MG_FONT.body,
            fontSize: 26,
            fontWeight: 700,
            color: MG_COLORS.brass,
            opacity: prog(local, 0.1, 0.35),
            direction: 'rtl',
            marginBottom: 12,
          }}
        >
          تحدّي الذكاء · بيتان من الشعر
        </div>

        <KineticWord timeSec={timeSec} at={0.14} dur={0.5} mode="maskDown" size={208} color={MG_COLORS.paper}>
          لغز
        </KineticWord>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 28, marginTop: 4 }}>
          <KineticWord timeSec={timeSec} at={0.34} dur={0.48} mode="slideRight" size={118} color={MG_COLORS.brass}>
            من
          </KineticWord>
          <KineticWord timeSec={timeSec} at={0.52} dur={0.52} mode="maskUp" size={148} color={MG_COLORS.paper}>
            بيتين
          </KineticWord>
        </div>

        <DrawRule timeSec={timeSec} at={0.78} dur={0.55} width={480} thickness={4} color={MG_COLORS.vermilion} origin="right" />

        <div
          style={{
            marginTop: 12,
            fontFamily: MG_FONT.body,
            fontSize: 34,
            color: MG_COLORS.paperMuted,
            opacity: prog(local, 0.92, 0.45),
            transform: `translateY(${((1 - prog(local, 0.92, 0.45)) * 18).toFixed(1)}px)`,
          }}
        >
          تأمّل الحروف… قبل أن تحكم
        </div>
      </div>

      {/* Graphic index numeral anchor at bottom-right */}
      <div
        style={{
          position: 'absolute',
          bottom: 184,
          right: MG_GRID.padX,
          fontFamily: MG_FONT.display,
          fontSize: 44,
          fontWeight: 700,
          color: MG_COLORS.brass,
          opacity: prog(local, 0.9, 0.4),
          direction: 'rtl',
        }}
      >
        ٠١ — السُّؤال
      </div>
    </AbsoluteFill>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * SCENE 02 · VERSE 1a (2.40s → 6.80s) — Crisp Archival Ivory (#F4EFE6)
 * Narration: "ومطلوبةٌ (2.60) · عند (3.55) · ضيق (4.45) · الفتى (5.50)"
 * Visual Metaphor: Two massive Carbon Ink architectural monoliths physically
 * CONVERGE inward on "ضيق", literally squeezing the corridor around the word!
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const Scene02Tight: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = timeSec - MG_TIMELINE.s2Tight.start;
  const gridIn = prog(local, 0, 0.6);

  // Two opposing monolith walls squeeze tightly inward EXACTLY when narrator says "ضيق" (4.45s)!
  const squeezeIn = prog(timeSec, 4.15, 0.95, MG_EASE.wipe);
  const breath = Math.sin(local * 2.8) * 6;
  const wallWidth = interpolate(squeezeIn, [0, 1], [68, 252]) + (squeezeIn > 0.8 ? breath : 0);

  // Central tension pulse bar between the squeezing walls
  const pulseOp = prog(timeSec, 4.45, 0.35);
  const pulseScale = 1 + Math.sin(Math.max(0, timeSec - 4.45) * 9) * 0.08;

  // Final word "الفتى" releases bottom pressure with a sharp horizontal brass beam
  const beamW = prog(timeSec, 5.45, 0.55, MG_EASE.enter);

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.paper, overflow: 'hidden' }}>
      <EditorialGrid mode="light" revealProgress={gridIn} />

      {/* Massive opposing architectural monolith walls squeezing "ضيق" */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Left wall */}
        <rect x={0} y={760} width={wallWidth} height={600} fill={MG_COLORS.ink} />
        <line
          x1={wallWidth + 16}
          y1={760}
          x2={wallWidth + 16}
          y2={1360}
          stroke={MG_COLORS.vermilion}
          strokeWidth={4}
          opacity={pulseOp}
        />

        {/* Right wall */}
        <rect x={MG_WIDTH - wallWidth} y={760} width={wallWidth} height={600} fill={MG_COLORS.ink} />
        <line
          x1={MG_WIDTH - wallWidth - 16}
          y1={760}
          x2={MG_WIDTH - wallWidth - 16}
          y2={1360}
          stroke={MG_COLORS.vermilion}
          strokeWidth={4}
          opacity={pulseOp}
        />

        {/* Vertical compression ruler ticks inside top wall band */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const offset = i * 44;
          return (
            <React.Fragment key={i}>
              <line
                x1={wallWidth - offset - 18}
                y1={780}
                x2={wallWidth - offset - 18}
                y2={830}
                stroke={MG_COLORS.brass}
                strokeWidth={2}
                opacity={0.45}
              />
              <line
                x1={MG_WIDTH - wallWidth + offset + 18}
                y1={780}
                x2={MG_WIDTH - wallWidth + offset + 18}
                y2={830}
                stroke={MG_COLORS.brass}
                strokeWidth={2}
                opacity={0.45}
              />
            </React.Fragment>
          );
        })}

        {/* Small inward directional chevrons showing force of constriction */}
        <g opacity={pulseOp * 0.9} transform={`translate(${wallWidth + 46}, 1060)`}>
          <path d="M-12,-18 L8,0 L-12,18" fill="none" stroke={MG_COLORS.vermilion} strokeWidth={4} />
        </g>
        <g opacity={pulseOp * 0.9} transform={`translate(${MG_WIDTH - wallWidth - 46}, 1060)`}>
          <path d="M12,-18 L-8,0 L12,18" fill="none" stroke={MG_COLORS.vermilion} strokeWidth={4} />
        </g>

        {/* Subtle beacon core squeezed in the gap */}
        <circle
          cx={540}
          cy={1248}
          r={14 * pulseScale}
          fill={MG_COLORS.vermilion}
          opacity={pulseOp}
        />

        {/* Release horizontal beam under "الفتى" */}
        <rect
          x={MG_GRID.padX}
          y={1566}
          width={(MG_WIDTH - MG_GRID.padX * 2) * beamW}
          height={6}
          fill={MG_COLORS.brass}
        />
      </svg>

      {/* Top-right monumental opening word: "ومطلوبةٌ" */}
      <div
        style={{
          position: 'absolute',
          top: 232,
          right: MG_GRID.padX,
          left: MG_GRID.padX,
          direction: 'rtl',
          textAlign: 'right',
        }}
      >
        <KineticWord
          timeSec={timeSec}
          at={MG_WORD_CUES.v1[0].at}
          dur={0.48}
          mode="maskUp"
          size={152}
          color={MG_COLORS.vermilion}
        >
          {MG_WORD_CUES.v1[0].text}
        </KineticWord>
        <div style={{ marginTop: 18 }}>
          <DrawRule
            timeSec={timeSec}
            at={MG_WORD_CUES.v1[0].at + 0.2}
            dur={0.5}
            width={620}
            thickness={4}
            color={MG_COLORS.ink}
            origin="right"
          />
        </div>
        <div style={{ marginTop: 32, textAlign: 'left', paddingLeft: 16 }}>
          <KineticWord
            timeSec={timeSec}
            at={MG_WORD_CUES.v1[1].at}
            dur={0.42}
            mode="slideRight"
            size={96}
            color={MG_COLORS.ink}
            weight={700}
          >
            {MG_WORD_CUES.v1[1].text}
          </KineticWord>
        </div>
      </div>

      {/* Central squeezed hero word: "ضيق" literally trapped between the closing ink walls! */}
      <div
        style={{
          position: 'absolute',
          top: 940,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          direction: 'rtl',
        }}
      >
        <KineticWord
          timeSec={timeSec}
          at={MG_WORD_CUES.v1[2].at}
          dur={0.46}
          mode="snap"
          size={168}
          color={MG_COLORS.ink}
          style={{
            transformOrigin: 'center center',
          }}
        >
          {MG_WORD_CUES.v1[2].text}
        </KineticWord>
      </div>

      {/* Bottom asymmetric anchor: "الفتى" */}
      <div
        style={{
          position: 'absolute',
          top: 1416,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          direction: 'rtl',
        }}
      >
        <KineticWord
          timeSec={timeSec}
          at={MG_WORD_CUES.v1[3].at}
          dur={0.46}
          mode="maskUp"
          size={124}
          color={MG_COLORS.ink}
        >
          {MG_WORD_CUES.v1[3].text}
        </KineticWord>
        <span
          style={{
            fontFamily: MG_FONT.body,
            fontSize: 24,
            fontWeight: 700,
            color: MG_COLORS.inkMuted,
            opacity: prog(timeSec, 5.65, 0.4),
            direction: 'rtl',
          }}
        >
          الشطر الأوّل
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * SCENE 03 · VERSE 1b (6.80s → 11.20s) — Deep Lapis (#0E1B2B)
 * Narration: "ينادي (7.00) · بها (7.82) · من (8.32) · أضاع (8.95) · السبيل (9.75)"
 * Visual Metaphor: Expanding concentric sonar call rings + dynamic branching
 * labyrinth path that loses its way (X marks on false forks), then locks onto
 * the true Brass Meridian line on "السبيل".
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const Scene03Call: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = timeSec - MG_TIMELINE.s3Call.start;
  const gridIn = prog(local, 0, 0.55);

  const mainPathDraw = prog(timeSec, 8.2, 1.35, MG_EASE.wipe);
  const wrongFork1 = prog(timeSec, 8.85, 0.7, MG_EASE.enter);
  const wrongFork2 = prog(timeSec, 9.05, 0.7, MG_EASE.enter);
  const trueLineDraw = prog(timeSec, 9.68, 0.75, MG_EASE.enter);

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.ink, overflow: 'hidden' }}>
      <EditorialGrid mode="dark" revealProgress={gridIn} />

      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Expanding sonar acoustic rings radiating from bottom-right transmitter on "ينادي" */}
        {[0, 1, 2, 3, 4].map((i) => {
          const cycle = ((Math.max(0, timeSec - 6.95) + i * 0.55) % 2.75) / 2.75;
          const r = 40 + cycle * 660;
          const op = (1 - cycle) * 0.65 * prog(timeSec, 6.95, 0.35);
          return (
            <circle
              key={i}
              cx={820}
              cy={1380}
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? MG_COLORS.brass : MG_COLORS.paper}
              strokeWidth={i % 2 === 0 ? 3 : 1.5}
              opacity={op}
            />
          );
        })}

        {/* Transmitter beacon core */}
        <circle cx={820} cy={1380} r={18} fill={MG_COLORS.vermilion} />
        <circle cx={820} cy={1380} r={8} fill={MG_COLORS.paper} />

        {/* Dynamic winding lost path drawing across lower-left quadrant */}
        <path
          d="M 820 1380 C 680 1350, 560 1200, 460 1220 C 360 1240, 290 1080, 190 1080"
          fill="none"
          stroke={MG_COLORS.paper}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={980}
          strokeDashoffset={980 * (1 - mainPathDraw)}
        />

        {/* Two lost branching forks ending with vermilion X marks on "أضاع" */}
        <path
          d="M 460 1220 C 420 1350, 290 1440, 150 1480"
          fill="none"
          stroke={MG_COLORS.paperMuted}
          strokeWidth={3}
          strokeDasharray="12 14"
          opacity={wrongFork1}
        />
        <g transform="translate(150, 1480)" opacity={prog(timeSec, 9.2, 0.25)}>
          <line x1={-16} y1={-16} x2={16} y2={16} stroke={MG_COLORS.vermilion} strokeWidth={5} />
          <line x1={16} y1={-16} x2={-16} y2={16} stroke={MG_COLORS.vermilion} strokeWidth={5} />
        </g>

        <path
          d="M 325 1135 C 240 1010, 180 940, 120 860"
          fill="none"
          stroke={MG_COLORS.paperMuted}
          strokeWidth={3}
          strokeDasharray="12 14"
          opacity={wrongFork2}
        />
        <g transform="translate(120, 860)" opacity={prog(timeSec, 9.4, 0.25)}>
          <line x1={-14} y1={-14} x2={14} y2={14} stroke={MG_COLORS.vermilion} strokeWidth={5} />
          <line x1={14} y1={-14} x2={-14} y2={14} stroke={MG_COLORS.vermilion} strokeWidth={5} />
        </g>

        {/* True vertical Brass Meridian Line piercing upward cleanly on "السبيل" */}
        <line
          x1={190}
          y1={1080}
          x2={190}
          y2={1080 - 820 * trueLineDraw}
          stroke={MG_COLORS.brass}
          strokeWidth={6}
        />
        <circle
          cx={190}
          cy={1080 - 820 * trueLineDraw}
          r={12}
          fill={MG_COLORS.brass}
          opacity={prog(timeSec, 9.75, 0.25)}
        />
      </svg>

      {/* Right-Aligned Stacked Kinetic Editorial Block */}
      <div
        style={{
          position: 'absolute',
          top: 224,
          right: MG_GRID.padX,
          left: 260,
          direction: 'rtl',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 10,
        }}
      >
        <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v2[0].at} dur={0.44} mode="snap" size={146} color={MG_COLORS.brass}>
          {MG_WORD_CUES.v2[0].text}
        </KineticWord>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v2[1].at} dur={0.38} mode="maskUp" size={96} color={MG_COLORS.paper}>
            {MG_WORD_CUES.v2[1].text}
          </KineticWord>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v2[2].at} dur={0.38} mode="slideRight" size={96} color={MG_COLORS.paperMuted}>
            {MG_WORD_CUES.v2[2].text}
          </KineticWord>
        </div>

        <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v2[3].at} dur={0.46} mode="maskDown" size={132} color={MG_COLORS.vermilion}>
          {MG_WORD_CUES.v2[3].text}
        </KineticWord>

        <DrawRule timeSec={timeSec} at={9.62} dur={0.48} width={520} thickness={4} color={MG_COLORS.brass} origin="right" />

        <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v2[4].at} dur={0.5} mode="maskUp" size={156} color={MG_COLORS.paper}>
          {MG_WORD_CUES.v2[4].text}
        </KineticWord>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * SCENE 04 · VERSE 2a (11.20s → 15.60s) — Warm Ivory (#F4EFE6)
 * Narration: "وفي (11.40) · جوفها (11.92) · قد (12.95) · ثوى (13.35) · هادئاً (14.05)"
 * Visual Metaphor: Four concentric architectural shells PART OPEN to reveal
 * a protected serene core ("جوفها"), a brass dot settles calmly inside ("ثوى"),
 * and ALL motion decelerates into profound stillness on "هادئاً"!
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const Scene04Core: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = timeSec - MG_TIMELINE.s4Core.start;
  const gridIn = prog(local, 0, 0.55);

  // Nested shells open outward cleanly as narrator says "جوفها" (11.92s)
  const openShells = prog(timeSec, 11.82, 1.05, MG_EASE.enter);
  // Inner core dot descends calmly and rests inside center on "ثوى" (13.35s)
  const coreSettle = prog(timeSec, 13.15, 0.9, MG_EASE.enter);
  const calmBreath = Math.sin(Math.max(0, timeSec - 14.0) * 1.9) * 8;

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.paper, overflow: 'hidden' }}>
      <EditorialGrid mode="light" revealProgress={gridIn} />

      {/* Center Nested Architectural Aperture Shells */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <g transform="translate(540, 1020)">
          {/* Outer rotating diamond frame */}
          <rect
            x={-(340 + openShells * 60)}
            y={-(340 + openShells * 60)}
            width={(340 + openShells * 60) * 2}
            height={(340 + openShells * 60) * 2}
            fill="none"
            stroke={MG_COLORS.inkHairline}
            strokeWidth={3}
            transform={`rotate(${(1 - openShells) * 45})`}
          />

          {/* Four architectural corner brackets peeling smoothly outward */}
          {[
            { sx: -1, sy: -1 },
            { sx: 1, sy: -1 },
            { sx: -1, sy: 1 },
            { sx: 1, sy: 1 },
          ].map((c, idx) => {
            const dist = 165 + openShells * 120;
            return (
              <g key={idx} transform={`translate(${c.sx * dist}, ${c.sy * dist})`}>
                <path
                  d={`M ${-c.sx * 64} 0 L 0 0 L 0 ${-c.sy * 64}`}
                  fill="none"
                  stroke={MG_COLORS.ink}
                  strokeWidth={14}
                  strokeLinecap="square"
                />
              </g>
            );
          })}

          {/* Inner circular sanctuary ring */}
          <circle
            r={165 + openShells * 42}
            fill={MG_COLORS.ink}
            opacity={0.96}
          />
          <circle
            r={126 + openShells * 24 + (timeSec > 14.0 ? calmBreath * 0.6 : 0)}
            fill="none"
            stroke={MG_COLORS.brass}
            strokeWidth={3}
            opacity={0.85}
          />
          <circle
            r={76 + (timeSec > 14.0 ? calmBreath : 0)}
            fill="none"
            stroke={MG_COLORS.paperHairline}
            strokeWidth={2}
          />

          {/* Hidden glowing core descending calmly into rest on "ثوى" */}
          <g transform={`translate(0, ${(1 - coreSettle) * -190})`} opacity={prog(timeSec, 12.9, 0.35)}>
            <circle r={34} fill={MG_COLORS.vermilion} />
            <circle r={12} fill={MG_COLORS.paper} />
          </g>
        </g>
      </svg>

      {/* Top Centered Minimalist Title Block */}
      <div
        style={{
          position: 'absolute',
          top: 216,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          textAlign: 'center',
          direction: 'rtl',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v3[0].at} dur={0.38} mode="maskUp" size={88} color={MG_COLORS.inkMuted} weight={600}>
            {MG_WORD_CUES.v3[0].text}
          </KineticWord>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v3[1].at} dur={0.48} mode="snap" size={142} color={MG_COLORS.ink}>
            {MG_WORD_CUES.v3[1].text}
          </KineticWord>
        </div>
        <DrawRule timeSec={timeSec} at={12.35} dur={0.5} width={280} thickness={4} color={MG_COLORS.vermilion} origin="center" />
      </div>

      {/* Bottom Serene Stillness Word Lockup */}
      <div
        style={{
          position: 'absolute',
          top: 1456,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          direction: 'rtl',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v3[2].at} dur={0.36} mode="maskUp" size={84} color={MG_COLORS.inkMuted} weight={600}>
            {MG_WORD_CUES.v3[2].text}
          </KineticWord>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v3[3].at} dur={0.46} mode="maskDown" size={118} color={MG_COLORS.ink}>
            {MG_WORD_CUES.v3[3].text}
          </KineticWord>
        </div>
        <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v3[4].at} dur={0.62} mode="maskUp" size={136} color={MG_COLORS.vermilion}>
          {MG_WORD_CUES.v3[4].text}
        </KineticWord>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * SCENE 05 · VERSE 2b (15.60s → 19.30s) — Deep Carbon/Lapis + High-Contrast Brass
 * Narration: "أبو (15.80) · الحظّ (16.32) · ينتظر (17.12) · المستحيل (17.92)"
 * Visual Metaphor: Procedural Swiss-Precision 60-tick Chronometer & Orbital Rings
 * ticking deliberately while oversized bold Arabic poster typography locks across!
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const Scene05Wait: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = timeSec - MG_TIMELINE.s5Wait.start;
  const gridIn = prog(local, 0, 0.45);
  // Crisp discrete mechanical second-hand ticks synchronized to waiting!
  const stepIndex = Math.floor(Math.max(0, local) * 2.5);
  const subStep = (Math.max(0, local) * 2.5) % 1;
  const handAngle = (stepIndex + prog(subStep, 0, 0.25, MG_EASE.snap)) * 12;

  const orbitDraw = prog(timeSec, 17.5, 0.9, MG_EASE.wipe);
  const dialIn = prog(local, 0.05, 0.7, MG_EASE.enter);

  return (
    <AbsoluteFill style={{ backgroundColor: '#111824', overflow: 'hidden' }}>
      <EditorialGrid mode="dark" revealProgress={gridIn} />

      {/* Giant Precision Swiss Chronometer Dial cropped boldly on lower edge */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <g transform="translate(540, 1460)" opacity={dialIn}>
          {/* 60 procedural precision ticks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
            const isMajor = i % 5 === 0;
            const r1 = isMajor ? 390 : 412;
            const r2 = 434;
            return (
              <line
                key={i}
                x1={Math.cos(angle) * r1}
                y1={Math.sin(angle) * r1}
                x2={Math.cos(angle) * r2}
                y2={Math.sin(angle) * r2}
                stroke={isMajor ? MG_COLORS.brass : MG_COLORS.paperHairline}
                strokeWidth={isMajor ? 5 : 2}
              />
            );
          })}

          {/* Outer dial ring */}
          <circle r={460} fill="none" stroke={MG_COLORS.paperHairline} strokeWidth={2} />

          {/* Tilted elliptical orbital paths drawing in on "المستحيل" */}
          <ellipse
            rx={480}
            ry={148}
            fill="none"
            stroke={MG_COLORS.vermilion}
            strokeWidth={4}
            transform="rotate(-22)"
            strokeDasharray={2200}
            strokeDashoffset={2200 * (1 - orbitDraw)}
          />
          <ellipse
            rx={420}
            ry={118}
            fill="none"
            stroke={MG_COLORS.brass}
            strokeWidth={2.5}
            transform="rotate(18)"
            strokeDasharray={1900}
            strokeDashoffset={1900 * (1 - orbitDraw)}
          />

          {/* Ticking mechanical clock hand */}
          <g transform={`rotate(${handAngle.toFixed(2)})`}>
            <line x1={0} y1={48} x2={0} y2={-350} stroke={MG_COLORS.vermilion} strokeWidth={8} strokeLinecap="square" />
            <circle cx={0} cy={-350} r={10} fill={MG_COLORS.paper} />
          </g>
          <circle r={22} fill={MG_COLORS.brass} />
          <circle r={8} fill="#111824" />
        </g>

        {/* Bold solid vermilion accent strip framing the bottom headline */}
        <rect
          x={MG_GRID.padX}
          y={796}
          width={(MG_WIDTH - MG_GRID.padX * 2) * prog(timeSec, 17.85, 0.52, MG_EASE.wipe)}
          height={146}
          fill={MG_COLORS.vermilion}
        />
      </svg>

      {/* Oversized Swiss Poster Typographic Stack */}
      <div
        style={{
          position: 'absolute',
          top: 236,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          direction: 'rtl',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v4[0].at} dur={0.4} mode="maskDown" size={148} color={MG_COLORS.paper}>
            {MG_WORD_CUES.v4[0].text}
          </KineticWord>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v4[1].at} dur={0.46} mode="snap" size={162} color={MG_COLORS.brass}>
            {MG_WORD_CUES.v4[1].text}
          </KineticWord>
        </div>

        <DrawRule timeSec={timeSec} at={16.5} dur={0.46} width={936} thickness={3} color={MG_COLORS.paperHairline} origin="right" />

        <div style={{ textAlign: 'left', paddingLeft: 8, marginTop: 18 }}>
          <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v4[2].at} dur={0.42} mode="slideRight" size={118} color={MG_COLORS.paper}>
            {MG_WORD_CUES.v4[2].text}
          </KineticWord>
        </div>
      </div>

      {/* Monumental highlighted climax word locked inside the Vermilion Poster Strip */}
      <div
        style={{
          position: 'absolute',
          top: 796,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          height: 146,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          direction: 'rtl',
        }}
      >
        <KineticWord timeSec={timeSec} at={MG_WORD_CUES.v4[3].at} dur={0.5} mode="maskUp" size={118} color={MG_COLORS.paper}>
          {MG_WORD_CUES.v4[3].text}
        </KineticWord>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ──────────────────────────────────────────────────────────────────────────────
 * SCENE 06 · CONCLUSION / CHALLENGE (19.30s → 23.60s) — Deep Lapis (#0E1B2B)
 * Visual Metaphor: Crisp Swiss Broadsheet Reconstruction of all 4 exact verses
 * + Animated stroke-drawn mystery question mark & zero spoiler invitation!
 * ──────────────────────────────────────────────────────────────────────────────
 */
export const Scene06Finale: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const local = timeSec - MG_TIMELINE.s6Finale.start;
  const gridIn = prog(local, 0, 0.5);
  const qDraw = prog(local, 0.65, 0.85, MG_EASE.wipe);

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.ink, overflow: 'hidden' }}>
      <EditorialGrid mode="dark" revealProgress={gridIn} />

      {/* Animated geometric Question Mark vector emblem drawn via strokeDashoffset */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <g transform="translate(220, 1340)">
          <circle
            r={118}
            fill="none"
            stroke={MG_COLORS.brass}
            strokeWidth={3}
            strokeDasharray={742}
            strokeDashoffset={742 * (1 - qDraw)}
          />
          <path
            d="M -32 -32 C -32 -70, 36 -72, 36 -30 C 36 0, 0 8, 0 38"
            fill="none"
            stroke={MG_COLORS.paper}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={240}
            strokeDashoffset={240 * (1 - prog(local, 0.85, 0.65, MG_EASE.enter))}
          />
          <circle
            cx={0}
            cy={66}
            r={9}
            fill={MG_COLORS.vermilion}
            opacity={prog(local, 1.35, 0.28)}
          />
        </g>
      </svg>

      {/* Full Poem Swiss Editorial Broadsheet Table (upper half) */}
      <div
        style={{
          position: 'absolute',
          top: 232,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          direction: 'rtl',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
            opacity: prog(local, 0.05, 0.35),
          }}
        >
          <span style={{ fontFamily: MG_FONT.display, fontSize: 28, fontWeight: 700, color: MG_COLORS.brass }}>
            النَّصّ الكامِل
          </span>
          <span style={{ fontFamily: MG_FONT.body, fontSize: 22, color: MG_COLORS.paperMuted, direction: 'rtl' }}>
            أربعة أشطر
          </span>
        </div>

        <DrawRule timeSec={timeSec} at={19.38} dur={0.5} width={936} thickness={3} color={MG_COLORS.brass} origin="right" />

        {MG_POEM.map((line, i) => {
          const lineAt = 19.48 + i * 0.14;
          return (
            <div key={i}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBlock: 32,
                  gap: 24,
                }}
              >
                <span
                  style={{
                    fontFamily: MG_FONT.mono,
                    fontSize: 22,
                    color: i === 3 ? MG_COLORS.vermilion : MG_COLORS.brass,
                    opacity: prog(timeSec, lineAt, 0.3),
                    width: 48,
                    flexShrink: 0,
                    direction: 'ltr',
                  }}
                >
                  0{i + 1}
                </span>
                <div style={{ flex: 1, textAlign: 'right' }}>
                  <KineticWord
                    timeSec={timeSec}
                    at={lineAt}
                    dur={0.44}
                    mode="maskUp"
                    size={54}
                    color={i === 3 ? MG_COLORS.brass : MG_COLORS.paper}
                  >
                    {line}
                  </KineticWord>
                </div>
              </div>
              <DrawRule
                timeSec={timeSec}
                at={lineAt + 0.12}
                dur={0.45}
                width={936}
                thickness={1}
                color={MG_COLORS.paperHairline}
                origin="right"
              />
            </div>
          );
        })}
      </div>

      {/* Asymmetric Challenge Prompt beside drawn Question Mark — ZERO SPOILER */}
      <div
        style={{
          position: 'absolute',
          top: 1210,
          right: MG_GRID.padX,
          left: 380,
          direction: 'rtl',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 18,
        }}
      >
        <KineticWord timeSec={timeSec} at={20.15} dur={0.48} mode="snap" size={142} color={MG_COLORS.paper}>
          ما هِي؟
        </KineticWord>
        <DrawRule timeSec={timeSec} at={20.5} dur={0.48} width={380} thickness={5} color={MG_COLORS.vermilion} origin="right" />
        <div
          style={{
            fontFamily: MG_FONT.body,
            fontSize: 38,
            fontWeight: 700,
            color: MG_COLORS.brass,
            opacity: prog(timeSec, 20.7, 0.45),
            transform: `translateY(${((1 - prog(timeSec, 20.7, 0.45)) * 20).toFixed(1)}px)`,
          }}
        >
          اكتب إجابتك في التعليقات
        </div>
        <div
          style={{
            fontFamily: MG_FONT.body,
            fontSize: 26,
            color: MG_COLORS.paperMuted,
            opacity: prog(timeSec, 20.95, 0.45),
          }}
        >
          الإجابة في صورة الحلّ المنفصلة
        </div>
      </div>
    </AbsoluteFill>
  );
};
