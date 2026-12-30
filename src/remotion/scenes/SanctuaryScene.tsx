import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { GoldDustField, LuxuryChrome } from '../components/LuxuryChrome.tsx';
import { LUXE_THEME } from '../theme.ts';

/**
 * Scene 03 (8.95 -> 13.15s | 126 frames)
 * Serene sunlit sanctuary courtyard: an overhead 12-point Islamic Shamsa
 * geometric rosette skylight pouring volumetric light rays onto a glass-still
 * dark mirror pool with slowly expanding golden water ripples.
 */
export const SanctuaryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 126], [0, 1], { extrapolateRight: 'clamp' });

  const shamsaRot = interpolate(progress, [0, 1], [0, 22]);
  const zoom = interpolate(progress, [0, 1], [0.96, 1.04]);

  // 12-point star rosette petals
  const starPts = Array.from({ length: 12 }, (_, i) => i * 30);

  // 5 slow elliptical water ripples on the dark mirror pool
  const ripples = Array.from({ length: 5 }, (_, i) => {
    const cycle = ((frame + i * 28) % 140) / 140;
    return {
      rx: 48 + cycle * 420,
      ry: 14 + cycle * 112,
      op: Math.sin(cycle * Math.PI) * 0.58,
    };
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #17140F 0%, #0D0F14 48%, #040609 100%)',
      }}
    >
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <radialGradient id="skylightGlow" cx="50%" cy="32%" r="48%">
            <stop offset="0%" stopColor="#FFF2D0" stopOpacity="0.88" />
            <stop offset="28%" stopColor="#DFC186" stopOpacity="0.34" />
            <stop offset="68%" stopColor="#7C5E30" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="poolBeam" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#F4E4C1" stopOpacity="0" />
            <stop offset="20%" stopColor="#F4E4C1" stopOpacity="0.16" />
            <stop offset="48%" stopColor="#DFC186" stopOpacity="0.18" />
            <stop offset="82%" stopColor="#DFC186" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="poolShimmer" cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor="#FFF0CE" stopOpacity="0.46" />
            <stop offset="38%" stopColor="#DFC186" stopOpacity="0.22" />
            <stop offset="76%" stopColor="#6E542B" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#040609" stopOpacity="0" />
          </radialGradient>
          <filter id="softBeam" x="-20%" y="-10%" width="140%" height="120%">
            <feGaussianBlur stdDeviation="32" />
          </filter>
          <filter id="softWater" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* Overhead sunlit aura */}
        <circle cx="540" cy="560" r="560" fill="url(#skylightGlow)" />

        {/* Cascading soft volumetric cathedral shaft emerging smoothly from behind skylight */}
        <polygon
          points="360,390 720,390 1000,1520 80,1520"
          fill="url(#poolBeam)"
          filter="url(#softBeam)"
        />

        {/* 12-point Islamic Shamsa Geometric Rosette Skylight */}
        <g transform={`translate(540, 560) scale(${zoom.toFixed(4)}) rotate(${shamsaRot.toFixed(2)})`}>
          <circle r="300" fill="none" stroke={LUXE_THEME.gold} strokeWidth="2.5" opacity="0.55" />
          <circle r="276" fill="none" stroke={LUXE_THEME.champagne} strokeWidth="1" opacity="0.32" />
          {starPts.map((ang) => (
            <g key={ang} transform={`rotate(${ang})`}>
              <polygon
                points="0,-276 28,-160 0,-64 -28,-160"
                fill="none"
                stroke={LUXE_THEME.champagne}
                strokeWidth="2.2"
                opacity="0.72"
              />
              <line
                x1="0"
                y1="-276"
                x2="0"
                y2="-300"
                stroke={LUXE_THEME.gold}
                strokeWidth="2"
                opacity="0.6"
              />
            </g>
          ))}
          <circle r="86" fill="none" stroke={LUXE_THEME.champagne} strokeWidth="2" opacity="0.7" />
          <circle r="26" fill={LUXE_THEME.champagne} opacity="0.88" />
        </g>

        {/* Calm obsidian reflecting pool surface */}
        <rect x="0" y="1090" width="1080" height="830" fill="#05070B" opacity="0.84" />
        <line
          x1="0"
          y1="1090"
          x2="1080"
          y2="1090"
          stroke={LUXE_THEME.gold}
          strokeWidth="1.5"
          opacity="0.34"
        />

        {/* Soft organic golden shimmer column on mirror water */}
        <ellipse
          cx="540"
          cy="1275"
          rx="230"
          ry="205"
          fill="url(#poolShimmer)"
          filter="url(#softWater)"
        />

        {/* Subtle expanding golden water ripple ellipses */}
        {ripples.map((rp, i) => (
          <ellipse
            key={i}
            cx="540"
            cy="1260"
            rx={rp.rx}
            ry={rp.ry}
            fill="none"
            stroke={LUXE_THEME.champagne}
            strokeWidth="1.8"
            opacity={rp.op}
          />
        ))}
      </svg>

      <GoldDustField frame={frame} count={42} seed={303} riseSpeed={0.32} opacity={0.55} />

      <LuxuryChrome chapter="III" verse="وَفِي جَوْفِهَا قَدْ ثَوَى هَادِئاً" />
    </AbsoluteFill>
  );
};
