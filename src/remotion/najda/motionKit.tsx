import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { MG_COLORS, MG_EASE, MG_FONT, MG_GRID, MG_HEIGHT, MG_WIDTH, prog } from './tokens.ts';

const MG_FONT_ASSETS = [
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-regular.otf', weight: '400' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-medium.otf', weight: '500' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-bold.otf', weight: '700' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-extrabold.otf', weight: '800' },
  { family: 'Noto Sans Arabic', file: 'vendor/fonts/NotoSansArabic-Regular.ttf', weight: '400' },
  { family: 'Noto Sans Arabic', file: 'vendor/fonts/NotoSansArabic-Bold.ttf', weight: '700' },
  { family: 'DejaVu Sans Mono', file: 'vendor/fonts/DejaVuSansMono.ttf', weight: '400' },
];

export function useMgFonts(): void {
  const [handle] = useState(() => delayRender('Load Swiss-Editorial Arabic & Mono fonts'));
  useEffect(() => {
    let active = true;
    Promise.all(
      MG_FONT_ASSETS.map(async ({ family, file, weight }) => {
        const ff = new FontFace(family, `url("${staticFile(file)}")`, { weight, style: 'normal' });
        const loaded = await ff.load();
        document.fonts.add(loaded);
      }),
    )
      .then(() => document.fonts.ready)
      .catch((err) => console.error('Font warning:', err))
      .finally(() => {
        if (active) continueRender(handle);
      });
    return () => {
      active = false;
    };
  }, [handle]);
}

/**
 * Architectural Swiss Grid Texture (Surface Level 1)
 * Procedural subtle coordinate hairlines that establish editorial rigor without clutter.
 */
export const EditorialGrid: React.FC<{
  mode: 'dark' | 'light';
  revealProgress?: number;
}> = ({ mode, revealProgress = 1 }) => {
  const stroke = mode === 'dark' ? 'rgba(244, 239, 230, 0.065)' : 'rgba(14, 27, 43, 0.075)';
  const accent = mode === 'dark' ? 'rgba(217, 155, 56, 0.24)' : 'rgba(200, 67, 47, 0.22)';
  const cols = [72, 312, 540, 768, 1008];
  const rows = [112, 480, 960, 1440, 1696];

  return (
    <svg
      width={MG_WIDTH}
      height={MG_HEIGHT}
      viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {cols.map((x, i) => (
        <line
          key={`c-${i}`}
          x1={x}
          y1={0}
          x2={x}
          y2={MG_HEIGHT * Math.min(1, revealProgress * 1.15 - i * 0.04)}
          stroke={i === 0 || i === cols.length - 1 ? accent : stroke}
          strokeWidth={1}
        />
      ))}
      {rows.map((y, i) => (
        <line
          key={`r-${i}`}
          x1={MG_WIDTH * (1 - Math.min(1, revealProgress * 1.15 - i * 0.05))}
          y1={y}
          x2={MG_WIDTH}
          y2={y}
          stroke={i === 0 || i === rows.length - 1 ? accent : stroke}
          strokeWidth={1}
        />
      ))}
    </svg>
  );
};

/** Subtle persistent editorial running chrome (index + series mark + progress bar) */
export const EditorialChrome: React.FC<{
  mode: 'dark' | 'light';
  index: string;
  label: string;
  progressRatio: number;
}> = ({ mode, index, label, progressRatio }) => {
  const fg = mode === 'dark' ? MG_COLORS.paper : MG_COLORS.ink;
  const muted = mode === 'dark' ? MG_COLORS.paperMuted : MG_COLORS.inkMuted;
  const accent = mode === 'dark' ? MG_COLORS.brass : MG_COLORS.vermilion;
  const track = mode === 'dark' ? 'rgba(244,239,230,0.16)' : 'rgba(14,27,43,0.14)';

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          direction: 'rtl',
          pointerEvents: 'none',
          zIndex: 40,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: MG_FONT.display,
            fontSize: 22,
            fontWeight: 700,
            color: fg,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              backgroundColor: accent,
              display: 'inline-block',
            }}
          />
          <span>{label}</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: MG_FONT.body,
            fontSize: 20,
            color: muted,
          }}
        >
          <span>ربيعيات</span>
          <span style={{ color: accent }}>·</span>
          <span style={{ fontFamily: MG_FONT.mono, fontSize: 19, direction: 'ltr' }}>
            {index}/06
          </span>
        </div>
      </div>

      {/* Bottom razor timeline rail */}
      <div
        style={{
          position: 'absolute',
          left: MG_GRID.padX,
          right: MG_GRID.padX,
          bottom: 96,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          direction: 'ltr',
          zIndex: 40,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontFamily: MG_FONT.mono,
            fontSize: 16,
            color: muted,
            fontVariantNumeric: 'tabular-nums',
            width: 56,
          }}
        >
          {String(Math.floor(progressRatio * 23.6)).padStart(2, '0')}s
        </span>
        <div style={{ flex: 1, height: 3, backgroundColor: track, overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.max(0, Math.min(100, progressRatio * 100)).toFixed(2)}%`,
              height: '100%',
              backgroundColor: accent,
            }}
          />
        </div>
        <span
          style={{
            fontFamily: MG_FONT.mono,
            fontSize: 16,
            color: muted,
            fontVariantNumeric: 'tabular-nums',
            width: 42,
            textAlign: 'right',
          }}
        >
          24s
        </span>
      </div>
    </>
  );
};

/**
 * Kinetic Word Reveal (Arabic RTL-safe — NEVER splits letters inside a word!)
 * Supports clip-mask slide up, horizontal slide-in, or decisive scale snap.
 */
export const KineticWord: React.FC<{
  timeSec: number;
  at: number;
  dur?: number;
  mode?: 'maskUp' | 'maskDown' | 'slideRight' | 'snap';
  color?: string;
  size: number;
  weight?: number;
  font?: 'display' | 'body';
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  timeSec,
  at,
  dur = 0.44,
  mode = 'maskUp',
  color = MG_COLORS.paper,
  size,
  weight = 800,
  font = 'display',
  children,
  style,
}) => {
  const ease = mode === 'snap' ? MG_EASE.snap : MG_EASE.enter;
  const p = prog(timeSec, at, dur, ease);

  let transform = 'none';
  if (mode === 'maskUp') transform = `translateY(${((1 - p) * 112).toFixed(2)}%)`;
  if (mode === 'maskDown') transform = `translateY(${((p - 1) * 112).toFixed(2)}%)`;
  if (mode === 'slideRight') transform = `translateX(${((1 - p) * 90).toFixed(2)}px)`;
  if (mode === 'snap') transform = `scale(${(0.84 + p * 0.16).toFixed(4)}) translateY(${((1 - p) * 28).toFixed(2)}px)`;

  const rawOp = prog(timeSec, at, dur * 0.45, MG_EASE.enter);

  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        paddingBlock: Math.round(size * 0.28),
        paddingInline: Math.round(size * 0.08),
        marginBlock: -Math.round(size * 0.22),
        verticalAlign: 'bottom',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          fontFamily: font === 'display' ? MG_FONT.display : MG_FONT.body,
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.24,
          color,
          direction: 'rtl',
          transform,
          opacity: rawOp,
          ...style,
        }}
      >
        {children}
      </span>
    </span>
  );
};

/** Procedural SVG animated line / rule drawing smoothly from right-to-left or center */
export const DrawRule: React.FC<{
  timeSec: number;
  at: number;
  dur?: number;
  width: number;
  thickness?: number;
  color: string;
  origin?: 'right' | 'left' | 'center';
}> = ({ timeSec, at, dur = 0.48, width, thickness = 4, color, origin = 'right' }) => {
  const p = prog(timeSec, at, dur, MG_EASE.wipe);
  const transformOrigin =
    origin === 'right' ? 'right center' : origin === 'left' ? 'left center' : 'center center';
  return (
    <div
      style={{
        width,
        height: thickness,
        backgroundColor: color,
        transform: `scaleX(${p.toFixed(4)})`,
        transformOrigin,
      }}
    />
  );
};

/** Lightweight procedural CSS print grain (subtle matte editorial feel, zero SVG filter stall) */
export const EditorialTexture: React.FC<{ opacity?: number }> = ({ opacity = 0.035 }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      opacity,
      pointerEvents: 'none',
      zIndex: 35,
      backgroundImage:
        'radial-gradient(rgba(255, 255, 255, 0.7) 1px, transparent 1px), radial-gradient(rgba(14, 27, 43, 0.65) 1px, transparent 1px)',
      backgroundSize: '24px 24px',
      backgroundPosition: '0 0, 12px 12px',
    }}
  />
);
