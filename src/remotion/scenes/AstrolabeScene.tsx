import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { GoldDustField, LuxuryChrome } from '../components/LuxuryChrome.tsx';
import { LUXE_THEME, createSeededRng } from '../theme.ts';

/**
 * Scene 02 (4.65 -> 8.95s | 129 frames)
 * Museum-grade engraved brass Islamic Golden Age Astrolabe.
 * 5 counter-rotating concentric brass rings, degree graduations, ecliptic rete,
 * delicate star pointers, and deep obsidian starfield parallax.
 */
export const AstrolabeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 129], [0, 1], { extrapolateRight: 'clamp' });

  // Multi-speed counter-rotating astronomical watchmaking motion
  const outerRot = interpolate(progress, [0, 1], [0, 26]);
  const midRot = interpolate(progress, [0, 1], [15, -42]);
  const reteRot = interpolate(progress, [0, 1], [-22, 58]);
  const needleRot = interpolate(progress, [0, 1], [-75, 110]);
  const scaleIn = interpolate(progress, [0, 0.25, 1], [0.92, 1.0, 1.05]);

  // Deterministic deep starfield
  const rng = createSeededRng(4650);
  const stars = Array.from({ length: 76 }, () => ({
    x: rng() * 1080,
    y: rng() * 1920,
    r: 0.7 + rng() * 2.1,
    ph: rng() * Math.PI * 2,
  }));

  // 72 engraved degree graduation ticks
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const ang = (i * 5 * Math.PI) / 180;
    const isMajor = i % 6 === 0;
    const isCard = i % 18 === 0;
    const r1 = isCard ? 338 : isMajor ? 350 : 362;
    const r2 = 382;
    return {
      x1: Math.cos(ang) * r1,
      y1: Math.sin(ang) * r1,
      x2: Math.cos(ang) * r2,
      y2: Math.sin(ang) * r2,
      sw: isCard ? 4.2 : isMajor ? 2.6 : 1.2,
      op: isCard ? 0.95 : isMajor ? 0.72 : 0.36,
    };
  });

  // 12 ornate star pointer petals around the rete ring
  const pointers = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #151B28 0%, #0A0D14 58%, #040507 100%)',
      }}
    >
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <radialGradient id="astroGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DFC186" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#B89457" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="brassRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4E4C1" />
            <stop offset="45%" stopColor="#C9A566" />
            <stop offset="100%" stopColor="#6D5229" />
          </linearGradient>
        </defs>

        {/* Deep parallax starfield */}
        {stars.map((s, idx) => {
          const sx = (s.x - progress * 24 + 1080) % 1080;
          const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(frame * 0.05 + s.ph), 2);
          return (
            <circle
              key={idx}
              cx={sx}
              cy={s.y}
              r={s.r}
              fill={LUXE_THEME.champagne}
              opacity={tw * 0.55}
            />
          );
        })}

        {/* Ambient celestial halo */}
        <circle cx="540" cy="850" r="520" fill="url(#astroGlow)" />

        {/* Astrolabe Master Assembly */}
        <g transform={`translate(540, 850) scale(${scaleIn.toFixed(4)})`}>
          {/* Top suspension throne / ring */}
          <path
            d="M -68,-392 C -48,-468 48,-468 68,-392"
            fill="none"
            stroke="url(#brassRing)"
            strokeWidth="5"
          />
          <circle cx="0" cy="-472" r="24" fill="none" stroke="url(#brassRing)" strokeWidth="4" />

          {/* Outer engraved degree mater ring */}
          <g transform={`rotate(${outerRot.toFixed(2)})`}>
            <circle r="392" fill="none" stroke="url(#brassRing)" strokeWidth="5.5" />
            <circle r="382" fill="none" stroke={LUXE_THEME.gold} strokeWidth="1.2" opacity="0.5" />
            <circle r="334" fill="none" stroke={LUXE_THEME.gold} strokeWidth="1.8" opacity="0.65" />
            {ticks.map((tk, i) => (
              <line
                key={i}
                x1={tk.x1}
                y1={tk.y1}
                x2={tk.x2}
                y2={tk.y2}
                stroke={LUXE_THEME.champagne}
                strokeWidth={tk.sw}
                opacity={tk.op}
              />
            ))}
          </g>

          {/* Latitude altitude stereographic arcs (counter-rotating) */}
          <g transform={`rotate(${midRot.toFixed(2)})`} opacity="0.52">
            <circle r="290" fill="none" stroke={LUXE_THEME.bronze} strokeWidth="2.2" />
            <circle cx="0" cy="-48" r="228" fill="none" stroke={LUXE_THEME.gold} strokeWidth="1.4" />
            <circle cx="0" cy="-86" r="168" fill="none" stroke={LUXE_THEME.gold} strokeWidth="1.2" />
            <circle cx="0" cy="-118" r="108" fill="none" stroke={LUXE_THEME.gold} strokeWidth="1.1" />
            <line x1="-290" y1="0" x2="290" y2="0" stroke={LUXE_THEME.gold} strokeWidth="1" opacity="0.55" />
            <line x1="0" y1="-290" x2="0" y2="290" stroke={LUXE_THEME.gold} strokeWidth="1" opacity="0.55" />
          </g>

          {/* Ornate brass Ecliptic Rete ring & curved star pointers */}
          <g transform={`rotate(${reteRot.toFixed(2)})`}>
            <circle
              cx="0"
              cy="46"
              r="182"
              fill="none"
              stroke="url(#brassRing)"
              strokeWidth="4.5"
            />
            {pointers.map((ang) => (
              <g key={ang} transform={`rotate(${ang})`}>
                <path
                  d="M -6,-230 L 0,-292 L 6,-230 Z"
                  fill={LUXE_THEME.gold}
                  opacity="0.82"
                />
                <circle cx="0" cy="-214" r="4" fill={LUXE_THEME.champagne} />
              </g>
            ))}
          </g>

          {/* Precision celestial alidade sight needle */}
          <g transform={`rotate(${needleRot.toFixed(2)})`}>
            <line x1="0" y1="312" x2="0" y2="-332" stroke={LUXE_THEME.champagne} strokeWidth="3.2" />
            <polygon points="0,-358 10,-322 -10,-322" fill={LUXE_THEME.champagne} />
            <polygon points="0,336 8,304 -8,304" fill={LUXE_THEME.bronze} />
          </g>

          {/* Center jewel pivot */}
          <circle r="30" fill="#0B0E14" stroke="url(#brassRing)" strokeWidth="4" />
          <polygon points="0,-16 4.5,-4.5 16,0 4.5,4.5 0,16 -4.5,4.5 -16,0 -4.5,-4.5" fill={LUXE_THEME.champagne} />
        </g>
      </svg>

      <GoldDustField frame={frame} count={36} seed={202} riseSpeed={0.35} opacity={0.42} />

      <LuxuryChrome chapter="II" verse="يُنَادِي بِهَا مَنْ أَضَاعَ السَّبِيلْ" />
    </AbsoluteFill>
  );
};
