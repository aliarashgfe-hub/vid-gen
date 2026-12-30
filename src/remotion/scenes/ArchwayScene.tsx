import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { GoldDustField, LuxuryChrome } from '../components/LuxuryChrome.tsx';
import { LUXE_THEME } from '../theme.ts';

/**
 * Scene 01 (0.00 -> 4.65s | 140 frames)
 * Monumental colonnade of 12 receding golden-lit Arabian stone arches.
 * Majestic forward camera dolly gliding toward a warm luminous sanctuary doorway.
 */
export const ArchwayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 140], [0, 1], { extrapolateRight: 'clamp' });
  const dollyZ = interpolate(progress, [0, 1], [0, 2.2]);
  const rayShift = interpolate(progress, [0, 1], [-80, 90]);
  const lightPulse = 0.72 + Math.sin(frame * 0.045) * 0.14;

  const arches = Array.from({ length: 12 }, (_, i) => i);

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 90% 62% at 50% 42%, #1C1914 0%, #0C0E13 55%, #050608 100%)',
      }}
    >
      {/* Distant luminous sanctuary core behind the colonnade */}
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <radialGradient id="sanctuaryDoorGlow" cx="50%" cy="44%" r="48%">
            <stop offset="0%" stopColor="#FFF0CE" stopOpacity={0.95 * lightPulse} />
            <stop offset="22%" stopColor="#DFC186" stopOpacity={0.55 * lightPulse} />
            <stop offset="56%" stopColor="#6B5028" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#050608" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="godRayGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F4E4C1" stopOpacity="0" />
            <stop offset="35%" stopColor="#DFC186" stopOpacity="0.11" />
            <stop offset="50%" stopColor="#F4E4C1" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#DFC186" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#F4E4C1" stopOpacity="0" />
          </linearGradient>
          <filter id="godRaySoft" x="-25%" y="-10%" width="150%" height="120%">
            <feGaussianBlur stdDeviation="28" />
          </filter>
          <linearGradient id="archTopFade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#050608" stopOpacity="0.96" />
            <stop offset="14%" stopColor="#050608" stopOpacity="0.72" />
            <stop offset="28%" stopColor="#050608" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="floorReflect" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DFC186" stopOpacity="0.28" />
            <stop offset="35%" stopColor="#6D532B" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="archStroke" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F4E4C1" />
            <stop offset="55%" stopColor="#B89457" />
            <stop offset="100%" stopColor="#4F3C1E" />
          </linearGradient>
        </defs>

        {/* Warm doorway backlight */}
        <ellipse cx="540" cy="870" rx="460" ry="520" fill="url(#sanctuaryDoorGlow)" />

        {/* Mirrored dark marble floor reflection */}
        <polygon points="0,1920 380,1070 700,1070 1080,1920" fill="url(#floorReflect)" />

        {/* Crisp floor perspective guide hairlines */}
        <g stroke={LUXE_THEME.gold} strokeWidth="1" opacity="0.16">
          <line x1="540" y1="870" x2="-120" y2="1920" />
          <line x1="540" y1="870" x2="1200" y2="1920" />
          <line x1="540" y1="870" x2="220" y2="1920" />
          <line x1="540" y1="870" x2="860" y2="1920" />
        </g>

        {/* 12 receding pointed Arabian stone arch portals moving forward smoothly */}
        {arches.map((idx) => {
          const depth = ((idx - dollyZ) % 12 + 12) % 12; // 0 = far, 12 = near camera
          const t = depth / 11;
          const scale = 0.16 + Math.pow(t, 1.85) * 1.44;
          const opacity =
            depth < 0.8 ? depth / 0.8 : depth > 10.6 ? Math.max(0, (12 - depth) / 1.4) : 1;
          const sw = 1.6 + t * 5.0;
          const colFill = t > 0.45 ? '#0B0D12' : '#141310';

          // Pointed ogee-inspired architectural arch path centered at (0,0)
          const w = 380;
          const hTop = -490;
          const hBot = 280;
          const archPath = `
            M ${-w},${hBot}
            L ${-w},${-110}
            C ${-w},${-285} ${-190},${-410} 0,${hTop}
            C ${190},${-410} ${w},${-285} ${w},${-110}
            L ${w},${hBot}
          `;

          return (
            <g
              key={idx}
              transform={`translate(540, 885) scale(${scale.toFixed(4)})`}
              opacity={opacity * (0.28 + t * 0.72)}
            >
              {/* Soft inner arch glow rim */}
              <path
                d={archPath}
                fill="none"
                stroke="#F4E4C1"
                strokeWidth={sw * 2.1}
                opacity={0.07 + t * 0.12}
              />
              {/* Main sculpted bronze arch edge */}
              <path
                d={archPath}
                fill="none"
                stroke="url(#archStroke)"
                strokeWidth={sw}
                strokeLinejoin="round"
              />
              {/* Secondary architectural inner molding */}
              <path
                d={archPath}
                transform="scale(0.92)"
                fill="none"
                stroke={colFill === '#0B0D12' ? '#6D542B' : '#4C3B1E'}
                strokeWidth={sw * 0.45}
                opacity={0.62}
              />
              {/* Subtle horizontal plinth line */}
              <line
                x1={-w - 30}
                y1={hBot}
                x2={w + 30}
                y2={hBot}
                stroke={LUXE_THEME.gold}
                strokeWidth={sw * 0.35}
                opacity={0.3}
              />
            </g>
          );
        })}

        {/* Soft volumetric amber god-ray */}
        <polygon
          points={`${150 + rayShift},0 ${510 + rayShift},0 ${960 + rayShift},1920 ${500 + rayShift},1920`}
          fill="url(#godRayGrad)"
          filter="url(#godRaySoft)"
        />

        {/* Velvet top vignette so Roman numeral I always floats in clean dark air */}
        <rect x="0" y="0" width="1080" height="440" fill="url(#archTopFade)" />
      </svg>

      <GoldDustField frame={frame} count={48} seed={101} riseSpeed={0.55} opacity={0.65} />

      <LuxuryChrome chapter="I" verse="وَمَطْلُوبَةٍ عِنْدَ ضِيقِ الفَتَى" />
    </AbsoluteFill>
  );
};
