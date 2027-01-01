import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from 'remotion';
import { CL_ASSETS, CL_COLORS, CL_EASE, CL_FONT, clProg } from './tokens.ts';

const FONT_ASSETS = [
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-regular.otf', weight: '400' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-medium.otf', weight: '500' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-bold.otf', weight: '700' },
  { family: 'Noto Sans Arabic', file: 'vendor/fonts/NotoSansArabic-Regular.ttf', weight: '400' },
  { family: 'Noto Sans Arabic', file: 'vendor/fonts/NotoSansArabic-Bold.ttf', weight: '700' },
];

export function useCollageFonts(): void {
  const [handle] = useState(() => delayRender('Load minbaytayn collage fonts'));
  useEffect(() => {
    let active = true;
    Promise.all(
      FONT_ASSETS.map(async ({ family, file, weight }) => {
        const ff = new FontFace(family, `url("${staticFile(file)}")`, { weight, style: 'normal' });
        const loaded = await ff.load();
        document.fonts.add(loaded);
      }),
    )
      .then(() => document.fonts.ready)
      .catch((err) => console.error('Collage font load warning:', err))
      .finally(() => {
        if (active) continueRender(handle);
      });
    return () => {
      active = false;
    };
  }, [handle]);
}

/** Deterministic jagged torn-paper edge clip-path presets */
export const TORN_POLYGONS = {
  // Diagonal bold torn navy corner (top)
  topDiag:
    'polygon(0% 0%, 100% 0%, 100% 62%, 94% 66%, 89% 61%, 82% 68%, 74% 63%, 68% 71%, 59% 66%, 52% 75%, 44% 70%, 36% 79%, 29% 73%, 21% 83%, 13% 77%, 6% 86%, 0% 80%)',
  // Diagonal bold torn corner (bottom)
  bottomDiag:
    'polygon(0% 24%, 7% 19%, 15% 27%, 22% 18%, 31% 25%, 39% 16%, 47% 23%, 56% 14%, 64% 21%, 73% 12%, 81% 19%, 90% 10%, 96% 16%, 100% 11%, 100% 100%, 0% 100%)',
  // Vertical ragged left edge strip (reference frame 0:05)
  leftVertical:
    'polygon(0% 0%, 84% 0%, 88% 6%, 81% 14%, 87% 22%, 82% 31%, 88% 39%, 83% 48%, 89% 57%, 81% 66%, 86% 74%, 82% 83%, 88% 92%, 83% 100%, 0% 100%)',
  // Vertical ragged right edge strip
  rightVertical:
    'polygon(14% 0%, 100% 0%, 100% 100%, 12% 100%, 19% 91%, 11% 82%, 18% 73%, 13% 64%, 20% 55%, 12% 46%, 18% 37%, 11% 28%, 17% 19%, 12% 10%)',
  // Torn horizontal banner / tape ribbon behind Arabic headline
  ribbon:
    'polygon(2% 4%, 14% 0%, 28% 5%, 44% 1%, 62% 5%, 79% 0%, 96% 4%, 100% 16%, 98% 38%, 100% 62%, 98% 85%, 97% 96%, 83% 100%, 66% 95%, 49% 99%, 31% 95%, 15% 100%, 3% 95%, 0% 80%, 2% 55%, 0% 26%)',
  // Torn square/frame card
  scrap:
    'polygon(3% 2%, 22% 0%, 48% 3%, 76% 0%, 97% 2%, 100% 24%, 98% 52%, 100% 80%, 97% 98%, 74% 96%, 45% 100%, 18% 97%, 2% 99%, 0% 74%, 2% 44%, 0% 18%)',
  // Right-side diagonal jagged frame
  topFrame:
    'polygon(0% 0%, 100% 0%, 100% 100%, 92% 96%, 85% 99%, 75% 95%, 66% 99%, 55% 94%, 45% 99%, 35% 95%, 25% 99%, 15% 94%, 7% 98%, 0% 94%)',
  // Ragged diamond/shard for energetic opening corners
  cornerTL:
    'polygon(0% 0%, 88% 0%, 81% 11%, 74% 8%, 67% 21%, 59% 17%, 51% 31%, 43% 27%, 35% 43%, 27% 39%, 20% 56%, 12% 51%, 5% 69%, 0% 64%)',
  cornerBR:
    'polygon(100% 100%, 12% 100%, 18% 89%, 26% 92%, 34% 78%, 42% 83%, 50% 68%, 58% 72%, 67% 57%, 75% 62%, 82% 45%, 90% 50%, 96% 32%, 100% 37%)',
} as const;

export type PaperTone = 'ivory' | 'navy' | 'terracotta';

const PAPER_SRC: Record<PaperTone, string> = {
  ivory: CL_ASSETS.paperIvory,
  navy: CL_ASSETS.paperNavy,
  terracotta: CL_ASSETS.paperTerracotta,
};

/** Full-bleed tactile crumpled paper canvas */
export const PaperCanvas: React.FC<{
  tone: PaperTone;
  scale?: number;
  rotate?: number;
  children?: React.ReactNode;
}> = ({ tone, scale = 1.03, rotate = 0, children }) => (
  <AbsoluteFill
    style={{
      overflow: 'hidden',
      backgroundColor:
        tone === 'navy'
          ? CL_COLORS.navy
          : tone === 'terracotta'
            ? CL_COLORS.terracotta
            : CL_COLORS.ivory,
    }}
  >
    <Img
      src={staticFile(PAPER_SRC[tone])}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        pointerEvents: 'none',
      }}
    />
    {children}
  </AbsoluteFill>
);

/** Positioned torn-edge crumpled paper block with realistic physical drop shadow */
export const TornPaperBlock: React.FC<{
  tone: PaperTone;
  polygon: string;
  style?: React.CSSProperties;
  shadow?: string;
  children?: React.ReactNode;
}> = ({
  tone,
  polygon,
  style,
  shadow = 'drop-shadow(0 8px 10px rgba(8, 14, 24, 0.28))',
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      filter: shadow,
      ...style,
    }}
  >
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        clipPath: polygon,
        WebkitClipPath: polygon,
        overflow: 'hidden',
        backgroundColor:
          tone === 'navy'
            ? CL_COLORS.navy
            : tone === 'terracotta'
              ? CL_COLORS.terracotta
              : CL_COLORS.ivory,
      }}
    >
      <Img
        src={staticFile(PAPER_SRC[tone])}
        style={{
          position: 'absolute',
          inset: -24,
          width: 'calc(100% + 48px)',
          height: 'calc(100% + 48px)',
          objectFit: 'cover',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  </div>
);

/**
 * Torn Classical Arabic Poetry Scrap (replaces Latin newspaper scraps in reference!)
 * Renders authentic faint Arabic editorial verses on a crumpled ivory torn slip.
 */
export const ArabicManuscriptScrap: React.FC<{
  lines: string[];
  style?: React.CSSProperties;
  rotate?: number;
}> = ({ lines, style, rotate = -8 }) => (
  <div
    style={{
      position: 'absolute',
      transform: `rotate(${rotate}deg)`,
      filter: 'drop-shadow(0 10px 20px rgba(8, 14, 24, 0.25))',
      ...style,
    }}
  >
    <div
      style={{
        position: 'relative',
        padding: '28px 32px',
        clipPath: TORN_POLYGONS.scrap,
        WebkitClipPath: TORN_POLYGONS.scrap,
        backgroundColor: CL_COLORS.ivoryBright,
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile(CL_ASSETS.paperIvory)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.72,
        }}
      />
      <div
        style={{
          position: 'relative',
          direction: 'rtl',
          fontFamily: CL_FONT.display,
          fontSize: 28,
          fontWeight: 700,
          lineHeight: 1.45,
          color: 'rgba(20, 34, 53, 0.24)',
          whiteSpace: 'nowrap',
        }}
      >
        {lines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * Rotating 3D-Projected Geometric Wireframe Sphere
 * Direct editorial tribute to the orange wireframe globe in the reference video!
 */
export const WireframeSphere: React.FC<{
  size: number;
  timeSec: number;
  color?: string;
  strokeWidth?: number;
  speed?: number;
  style?: React.CSSProperties;
}> = ({
  size,
  timeSec,
  color = CL_COLORS.terracotta,
  strokeWidth = 3.2,
  speed = 0.65,
  style,
}) => {
  const r = size * 0.42;
  const cx = size / 2;
  const cy = size / 2;
  const rotY = timeSec * speed;
  const rotX = Math.sin(timeSec * 0.45) * 0.28 + 0.35;

  // Render 6 rotated meridian ellipses + 3 latitude ellipses
  const meridians = [0, 30, 60, 90, 120, 150];
  const lats = [-0.55, 0, 0.55];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ position: 'absolute', overflow: 'visible', pointerEvents: 'none', ...style }}
    >
      <g
        transform={`rotate(${((rotX * 180) / Math.PI) * 0.55} ${cx} ${cy})`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      >
        <circle cx={cx} cy={cy} r={r} opacity={0.92} />
        {meridians.map((deg) => {
          const rad = (deg * Math.PI) / 180 + rotY;
          const rx = Math.max(2, Math.abs(Math.cos(rad)) * r);
          return <ellipse key={deg} cx={cx} cy={cy} rx={rx} ry={r} opacity={0.78} />;
        })}
        {lats.map((lat) => {
          const yOff = lat * r;
          const rx = Math.sqrt(Math.max(0.05, 1 - lat * lat)) * r;
          return (
            <ellipse
              key={lat}
              cx={cx}
              cy={cy + yOff}
              rx={rx}
              ry={rx * 0.24}
              opacity={0.72}
            />
          );
        })}
      </g>
    </svg>
  );
};

/**
 * Kinetic B&W Halftone Cutout Sticker with deep contact shadow & lively motion
 */
export const StickerCutout: React.FC<{
  src: string;
  width: number;
  style?: React.CSSProperties;
  shadowColor?: string;
}> = ({
  src,
  width,
  style,
  shadowColor = 'rgba(8, 14, 24, 0.44)',
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: 'absolute',
      width,
      height: 'auto',
      filter: `drop-shadow(0 22px 30px ${shadowColor})`,
      pointerEvents: 'none',
      ...style,
    }}
  />
);

/**
 * Torn-paper tape ribbon backing behind huge Arabic headlines (echoes reference video banners!)
 */
export const KineticRibbon: React.FC<{
  tone: PaperTone;
  rotate?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ tone, rotate = -1.2, style, children }) => (
  <div
    style={{
      position: 'relative',
      display: 'inline-block',
      transform: `rotate(${rotate}deg)`,
      filter: 'drop-shadow(0 14px 24px rgba(8, 14, 24, 0.30))',
      ...style,
    }}
  >
    <div
      style={{
        position: 'relative',
        padding: '20px 52px 26px',
        clipPath: TORN_POLYGONS.ribbon,
        WebkitClipPath: TORN_POLYGONS.ribbon,
        backgroundColor:
          tone === 'navy'
            ? CL_COLORS.navy
            : tone === 'terracotta'
              ? CL_COLORS.terracotta
              : CL_COLORS.ivoryBright,
        overflow: 'visible',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: TORN_POLYGONS.ribbon,
          WebkitClipPath: TORN_POLYGONS.ribbon,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(PAPER_SRC[tone])}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: tone === 'ivory' ? 0.65 : 0.9,
          }}
        />
      </div>
      <div style={{ position: 'relative', direction: 'rtl' }}>{children}</div>
    </div>
  </div>
);

/**
 * Animated Hand-Drawn Dashed Curved Arrow pointing across the collage
 */
export const AnimatedDashArrow: React.FC<{
  d: string;
  timeSec: number;
  at: number;
  dur?: number;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  arrowTip?: { x: number; y: number; angle: number };
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({
  d,
  timeSec,
  at,
  dur = 0.55,
  color = CL_COLORS.ivory,
  strokeWidth = 6,
  dashed = true,
  arrowTip,
  width = 1080,
  height = 1920,
  style,
}) => {
  const p = clProg(timeSec, at, dur, CL_EASE.slam);
  const totalLen = 1400;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible', ...style }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '18 16' : `${totalLen}`}
        strokeDashoffset={dashed ? undefined : totalLen * (1 - p)}
        opacity={p > 0.01 ? 1 : 0}
        style={
          dashed
            ? {
                clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
              }
            : undefined
        }
      />
      {arrowTip && p > 0.72 && (
        <g
          transform={`translate(${arrowTip.x} ${arrowTip.y}) rotate(${arrowTip.angle}) scale(${clProg(
            timeSec,
            at + dur * 0.65,
            0.2,
          )})`}
        >
          <path
            d="M -20 -16 L 4 0 L -20 16"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};

/**
 * Giant Animated Arabic Word/Phrase Slam (INTACT Arabic shaping — never splits letters!)
 * Tall diacritics never clip because overflow is always visible.
 */
export const KineticLine: React.FC<{
  text: string;
  size: number;
  color: string;
  progress: number;
  font?: 'display' | 'ui';
  weight?: number;
  fromY?: number;
  fromX?: number;
  fromScale?: number;
  fromRotate?: number;
  lineHeight?: number;
  shadow?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  size,
  color,
  progress,
  font = 'display',
  weight = 700,
  fromY = 64,
  fromX = 0,
  fromScale = 0.86,
  fromRotate = 0,
  lineHeight = 1.28,
  shadow,
  style,
}) => {
  const clamped = Math.max(0, Math.min(1.18, progress));
  const op = Math.min(1, progress * 2.1);
  const tx = (1 - progress) * fromX;
  const ty = (1 - progress) * fromY;
  const sc = fromScale + (1 - fromScale) * clamped;
  const rot = (1 - progress) * fromRotate;

  return (
    <div
      style={{
        direction: 'rtl',
        fontFamily: font === 'display' ? CL_FONT.display : CL_FONT.ui,
        fontSize: size,
        fontWeight: weight,
        lineHeight,
        color,
        opacity: op,
        textShadow: shadow,
        whiteSpace: 'nowrap',
        transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Stamp-style small terracotta/brass sticker badge */
export const CollageStamp: React.FC<{
  label: string;
  bg?: string;
  color?: string;
  rotate?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({
  label,
  bg = CL_COLORS.terracotta,
  color = CL_COLORS.ivoryBright,
  rotate = -5,
  size = 34,
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '10px 30px 14px',
      backgroundColor: bg,
      color,
      fontFamily: CL_FONT.ui,
      fontSize: size,
      fontWeight: 700,
      direction: 'rtl',
      transform: `rotate(${rotate}deg)`,
      clipPath: TORN_POLYGONS.ribbon,
      WebkitClipPath: TORN_POLYGONS.ribbon,
      filter: 'drop-shadow(0 10px 18px rgba(8, 14, 24, 0.34))',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {label}
  </div>
);

/** Crisp animated radiating burst ticks / sound-wave rings */
export const SoundWaveArcs: React.FC<{
  x: number;
  y: number;
  timeSec: number;
  at: number;
  angleDeg?: number;
  color?: string;
}> = ({ x, y, timeSec, at, angleDeg = -32, color = CL_COLORS.terracotta }) => {
  const localT = Math.max(0, timeSec - at);
  if (localT <= 0) return null;
  return (
    <svg
      width={400}
      height={400}
      viewBox="-200 -200 400 400"
      style={{
        position: 'absolute',
        left: x - 200,
        top: y - 200,
        overflow: 'visible',
        pointerEvents: 'none',
      }}
    >
      <g transform={`rotate(${angleDeg})`}>
        {[0, 1, 2].map((i) => {
          const cyc = (localT * 1.45 + i * 0.33) % 1;
          const r = 46 + cyc * 240;
          const op = (1 - cyc) * (1 - cyc) * 0.95;
          return (
            <path
              key={i}
              d={`M ${r * Math.cos(-0.62)} ${r * Math.sin(-0.62)} A ${r} ${r} 0 0 1 ${
                r * Math.cos(0.62)
              } ${r * Math.sin(0.62)}`}
              fill="none"
              stroke={color}
              strokeWidth={10 * (1 - cyc * 0.45)}
              strokeLinecap="round"
              opacity={op}
            />
          );
        })}
      </g>
    </svg>
  );
};

/** Fast energetic torn-paper diagonal wipe transition overlay */
export const TornWipeOverlay: React.FC<{
  progress: number; // 0 = offscreen, 0.5 = full cover, 1 = exited
  tone?: PaperTone;
  direction?: 'left' | 'right' | 'up';
}> = ({ progress, tone = 'navy', direction = 'left' }) => {
  if (progress <= 0.001 || progress >= 0.999) return null;
  const dist =
    progress < 0.5
      ? (1 - progress * 2) * 115
      : -(progress - 0.5) * 2 * 115;
  const tx = direction === 'right' ? -dist : direction === 'left' ? dist : 0;
  const ty = direction === 'up' ? dist : 0;
  return (
    <div
      style={{
        position: 'absolute',
        inset: -120,
        transform: `translate(${tx}%, ${ty}%) rotate(${direction === 'up' ? 0 : -4}deg)`,
        pointerEvents: 'none',
        zIndex: 90,
      }}
    >
      <TornPaperBlock
        tone={tone}
        polygon={direction === 'up' ? TORN_POLYGONS.topDiag : TORN_POLYGONS.rightVertical}
        style={{ inset: 0, width: '112%', height: '112%', left: '-6%', top: '-6%' }}
        shadow="none"
      />
    </div>
  );
};
