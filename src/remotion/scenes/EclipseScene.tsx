import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { GoldDustField, LuxuryChrome } from '../components/LuxuryChrome.tsx';
import { LUXE_THEME } from '../theme.ts';

/**
 * Scene 04 (13.15 -> 16.65s | 105 frames)
 * Cinema Climax: Monumental Solar Eclipse rising above sculpted obsidian &
 * brushed-bronze desert dunes with diamond-ring flare and sweeping horizon light.
 */
export const EclipseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 105], [0, 1], { extrapolateRight: 'clamp' });

  const flareAng = interpolate(progress, [0, 1], [-18, 42]);
  const eclipseLift = interpolate(progress, [0, 1], [34, -22]);
  const coronaScale = interpolate(progress, [0, 1], [0.94, 1.12]);
  const duneShift = interpolate(progress, [0, 1], [-22, 22]);

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #06070B 0%, #111012 45%, #1E170F 72%, #050608 100%)',
      }}
    >
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <radialGradient id="eclipseCorona" cx="50%" cy="50%" r="50%">
            <stop offset="44%" stopColor="#FFF5D8" stopOpacity="0.96" />
            <stop offset="52%" stopColor="#DFC186" stopOpacity="0.62" />
            <stop offset="72%" stopColor="#8C6830" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="diamondFlare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="28%" stopColor="#FFEAC2" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#DFC186" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="duneMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#352B1E" />
            <stop offset="100%" stopColor="#0E0D0C" />
          </linearGradient>
          <linearGradient id="anamorphicStreak" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FFF5D8" stopOpacity="0" />
            <stop offset="32%" stopColor="#FFEAC2" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#FFEAC2" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFF5D8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Radiating celestial corona behind the obsidian moon disc */}
        <g transform={`translate(540, ${790 + eclipseLift})`}>
          <circle
            r={470 * coronaScale}
            fill="url(#eclipseCorona)"
          />
          {/* Subtle fine orbital brass meridian arc */}
          <circle
            r="355"
            fill="none"
            stroke={LUXE_THEME.gold}
            strokeWidth="1.2"
            strokeDasharray="4 14"
            opacity="0.34"
          />
          {/* Solid obsidian eclipsing sphere */}
          <circle r="246" fill="#050608" />
          {/* Luminous champagne rim crescent */}
          <circle
            r="248"
            fill="none"
            stroke={LUXE_THEME.champagne}
            strokeWidth="3.5"
            opacity="0.88"
          />
          {/* Orbiting diamond-ring solar flare */}
          <g transform={`rotate(${flareAng.toFixed(2)})`}>
            <circle cx="0" cy="-248" r="118" fill="url(#diamondFlare)" />
            <ellipse cx="0" cy="-248" rx="340" ry="3.2" fill="url(#anamorphicStreak)" />
            <ellipse cx="0" cy="-248" rx="210" ry="9" fill="url(#anamorphicStreak)" opacity="0.38" />
          </g>
        </g>

        {/* Distant layered desert dune silhouettes with parallax */}
        <path
          d={`M ${-80 + duneShift * 0.4},1180 Q 260,1045 580,1150 T ${1160 + duneShift * 0.4},1120 L 1160,1920 L -80,1920 Z`}
          fill="url(#duneMid)"
        />
        <path
          d={`M ${-100 - duneShift * 0.8},1255 Q 320,1170 700,1265 T ${1180 - duneShift * 0.8},1215 L 1180,1920 L -100,1920 Z`}
          fill="#0B0C10"
        />
        {/* Rim-lit golden ridge edge */}
        <path
          d={`M ${-100 - duneShift * 0.8},1255 Q 320,1170 700,1265 T ${1180 - duneShift * 0.8},1215`}
          fill="none"
          stroke={LUXE_THEME.gold}
          strokeWidth="2.2"
          opacity="0.52"
        />
        <path
          d="M -40,1360 Q 480,1290 1120,1380 L 1120,1920 L -40,1920 Z"
          fill="#050608"
        />
      </svg>

      <GoldDustField frame={frame} count={52} seed={404} riseSpeed={0.85} opacity={0.72} />

      <LuxuryChrome chapter="IV" verse="أَبُو الحَظِّ يَنْتَظِرُ المُسْتَحِيلْ" />
    </AbsoluteFill>
  );
};
