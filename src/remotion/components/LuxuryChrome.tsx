import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LUXE_THEME, createSeededRng } from '../theme.ts';

interface StaticCaptionProps {
  verse: string;
  chapter?: string;
}

/**
 * Shared architectural bronze border frame + 100% STATIC Arabic verse caption bar.
 * Zero motion on any text element — crisp, instant legibility at full opacity.
 */
export const LuxuryChrome: React.FC<StaticCaptionProps> = ({ verse, chapter }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Soft cinematic edge vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 72% at 50% 44%, transparent 38%, rgba(3,4,6,0.72) 100%)',
        }}
      />

      {/* Hairline museum bronze architectural border */}
      <div
        style={{
          position: 'absolute',
          inset: 44,
          border: '1px solid rgba(223, 193, 134, 0.22)',
        }}
      />

      {/* Delicate corner L-brackets */}
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <g stroke={LUXE_THEME.gold} strokeWidth="2.5" fill="none" opacity="0.72">
          <path d="M 44,98 L 44,44 L 98,44" />
          <path d="M 982,44 L 1036,44 L 1036,98" />
          <path d="M 44,1822 L 44,1876 L 98,1876" />
          <path d="M 982,1876 L 1036,1876 L 1036,1822" />
        </g>
      </svg>

      {/* Optional ultra-quiet static chapter index */}
      {chapter && (
        <div
          style={{
            position: 'absolute',
            top: 86,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 26,
            fontWeight: 500,
            color: 'rgba(223, 193, 134, 0.72)',
            letterSpacing: '0.18em',
            direction: 'ltr',
          }}
        >
          {chapter}
        </div>
      )}

      {/* Rock-solid 100% STATIC Arabic verse caption bar */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          bottom: 148,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div
          style={{
            width: 112,
            height: 1.5,
            background:
              'linear-gradient(90deg, transparent, rgba(223,193,134,0.85), transparent)',
          }}
        />
        <p
          style={{
            margin: 0,
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1.44,
            color: LUXE_THEME.ivory,
            direction: 'rtl',
            textAlign: 'center',
            textShadow: '0 4px 24px rgba(0,0,0,0.85)',
          }}
        >
          {verse}
        </p>
      </div>
    </AbsoluteFill>
  );
};

interface GoldDustProps {
  frame: number;
  count?: number;
  seed?: number;
  riseSpeed?: number;
  opacity?: number;
}

/** Deterministic floating champagne gold dust motes driven cleanly by Remotion frame */
export const GoldDustField: React.FC<GoldDustProps> = ({
  frame,
  count = 44,
  seed = 707,
  riseSpeed = 0.65,
  opacity = 0.6,
}) => {
  const rng = createSeededRng(seed);
  const motes = Array.from({ length: count }, () => ({
    x: rng() * 1080,
    y: rng() * 1920,
    r: 1.2 + rng() * 3.1,
    sp: 0.4 + rng() * 1.15,
    ph: rng() * Math.PI * 2,
    al: 0.25 + rng() * 0.75,
  }));

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      {motes.map((m, i) => {
        const cx = (m.x + Math.sin(frame * 0.018 + m.ph) * 28 + 1080) % 1080;
        const cy = ((m.y - frame * riseSpeed * m.sp) % 1920 + 1920) % 1920;
        const tw = 0.45 + 0.55 * Math.sin(frame * 0.06 + m.ph * 2);
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={m.r}
            fill={LUXE_THEME.champagne}
            opacity={m.al * tw * opacity}
          />
        );
      })}
    </svg>
  );
};
