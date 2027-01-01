import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile } from 'remotion';
import { MB_COLORS, MB_EASE, MB_FONT, MB_TIMING, calmProg } from './tokens.ts';

const MB_FONT_ASSETS = [
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-regular.otf', weight: '400' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-medium.otf', weight: '500' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-bold.otf', weight: '700' },
  { family: 'Noto Sans Arabic', file: 'vendor/fonts/NotoSansArabic-Regular.ttf', weight: '400' },
  { family: 'Noto Sans Arabic', file: 'vendor/fonts/NotoSansArabic-Bold.ttf', weight: '700' },
];

export function useMinBaytaynFonts(): void {
  const [handle] = useState(() => delayRender('Load minbaytayn Arabic editorial fonts'));
  useEffect(() => {
    let active = true;
    Promise.all(
      MB_FONT_ASSETS.map(async ({ family, file, weight }) => {
        const ff = new FontFace(family, `url("${staticFile(file)}")`, { weight, style: 'normal' });
        const loaded = await ff.load();
        document.fonts.add(loaded);
      }),
    )
      .then(() => document.fonts.ready)
      .catch((err) => console.error('Font load warning:', err))
      .finally(() => {
        if (active) continueRender(handle);
      });
    return () => {
      active = false;
    };
  }, [handle]);
}

/** Solid quiet canvas — zero noisy patterns, zero SVG filters */
export const QuietSurface: React.FC<{
  tone: 'navy' | 'ivory';
  children: React.ReactNode;
}> = ({ tone, children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: tone === 'navy' ? MB_COLORS.navy : MB_COLORS.ivory,
      overflow: 'hidden',
    }}
  >
    {children}
  </AbsoluteFill>
);

/**
 * Calm Whole-Phrase Reveal — Arabic RTL-safe.
 * NEVER splits words or letters, NEVER wraps poetry inside a tight overflow mask
 * so tall diacritics (e.g., ومطلوبةٌ tanween-damma) never clip.
 */
export const CalmReveal: React.FC<{
  timeSec: number;
  at: number;
  dur?: number;
  distance?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ timeSec, at, dur = MB_TIMING.revealDur, distance = 14, style, children }) => {
  const p = calmProg(timeSec, at, dur, MB_EASE.calm);
  const ty = (1 - p) * distance;
  return (
    <div
      style={{
        opacity: p,
        transform: ty > 0.05 ? `translateY(${ty.toFixed(2)}px)` : 'none',
        direction: 'rtl',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Delicate restrained hairline rule drawing calmly from right, center, or left */
export const ThinRule: React.FC<{
  timeSec: number;
  at: number;
  dur?: number;
  width: number;
  height?: number;
  color?: string;
  origin?: 'right' | 'center' | 'left';
  style?: React.CSSProperties;
}> = ({
  timeSec,
  at,
  dur = MB_TIMING.ruleDur,
  width,
  height = 2,
  color = MB_COLORS.terracotta,
  origin = 'right',
  style,
}) => {
  const p = calmProg(timeSec, at, dur, MB_EASE.calm);
  const transformOrigin =
    origin === 'center' ? 'center center' : origin === 'left' ? 'left center' : 'right center';
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: color,
        transform: `scaleX(${p.toFixed(4)})`,
        transformOrigin,
        ...style,
      }}
    />
  );
};

/** Subtle footer series mark */
export const SubtleMark: React.FC<{
  tone: 'navy' | 'ivory';
  text: string;
  opacity?: number;
}> = ({ tone, text, opacity = 0.56 }) => (
  <div
    style={{
      position: 'absolute',
      bottom: 112,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontFamily: MB_FONT.supporting,
      fontSize: 26,
      fontWeight: 400,
      color: tone === 'navy' ? MB_COLORS.ivoryMuted : MB_COLORS.navyMuted,
      opacity,
      direction: 'rtl',
    }}
  >
    {text}
  </div>
);
