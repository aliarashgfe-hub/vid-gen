import React, { useMemo } from 'react';
import { VOX_RAB_HEIGHT, VOX_RAB_WIDTH, createSeededRng } from './theme.ts';

interface PaperConfettiProps {
  timeSec: number;
  palette: string[];
  seed: number;
  count?: number;
  intensity?: number;
}

interface Scrap {
  x: number;
  y: number;
  size: number;
  rot: number;
  spin: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  colorIdx: number;
  kind: 'tri' | 'rect' | 'diamond';
}

/**
 * Procedural drifting cut-paper confetti & geometric scraps (mirrors vox-director scripts/motion.py Confetti).
 */
export const PaperConfetti: React.FC<PaperConfettiProps> = ({
  timeSec,
  palette,
  seed,
  count = 20,
  intensity = 1,
}) => {
  const scraps = useMemo<Scrap[]>(() => {
    const rng = createSeededRng(seed);
    const out: Scrap[] = [];
    for (let i = 0; i < count; i++) {
      out.push({
        x: rng() * VOX_RAB_WIDTH,
        y: rng() * VOX_RAB_HEIGHT,
        size: 12 + rng() * 18,
        rot: rng() * 360,
        spin: (rng() - 0.5) * 38,
        vy: 18 + rng() * 34,
        swayAmp: 12 + rng() * 24,
        swayFreq: 0.7 + rng() * 0.9,
        phase: rng() * Math.PI * 2,
        colorIdx: Math.floor(rng() * Math.max(1, palette.length)),
        kind: i % 3 === 0 ? 'tri' : i % 3 === 1 ? 'diamond' : 'rect',
      });
    }
    return out;
  }, [count, palette.length, seed]);

  return (
    <svg
      width={VOX_RAB_WIDTH}
      height={VOX_RAB_HEIGHT}
      viewBox={`0 0 ${VOX_RAB_WIDTH} ${VOX_RAB_HEIGHT}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: 0.85 * intensity,
      }}
    >
      <defs>
        <filter id="paperScrapShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="2" dy="4" stdDeviation="2.2" floodColor="#000000" floodOpacity="0.28" />
        </filter>
      </defs>
      {scraps.map((s, idx) => {
        const yRaw = (s.y + timeSec * s.vy * intensity) % (VOX_RAB_HEIGHT + 80);
        const y = yRaw - 40;
        const x = s.x + Math.sin(timeSec * s.swayFreq + s.phase) * s.swayAmp;
        const deg = s.rot + timeSec * s.spin * intensity;
        const fill = palette[s.colorIdx % palette.length];
        const half = s.size / 2;
        // Avoid cluttering the very center text zone
        const inCenter = x > 220 && x < 860 && y > 620 && y < 1260;
        const op = inCenter ? 0.22 : 0.78;
        return (
          <g
            key={idx}
            transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${deg.toFixed(1)})`}
            opacity={op}
            filter="url(#paperScrapShadow)"
          >
            {s.kind === 'tri' && (
              <polygon points={`0,${-half} ${half},${half} ${-half},${half}`} fill={fill} />
            )}
            {s.kind === 'diamond' && (
              <polygon points={`0,${-half} ${half * 0.72},0 0,${half} ${-half * 0.72},0`} fill={fill} />
            )}
            {s.kind === 'rect' && (
              <rect x={-half * 0.9} y={-half * 0.36} width={s.size * 0.9} height={s.size * 0.36} fill={fill} />
            )}
          </g>
        );
      })}
    </svg>
  );
};

/** Procedural rotating halftone starburst rays (mirrors motion.py starburst()) */
export const PaperStarburst: React.FC<{
  timeSec: number;
  color: string;
  rays?: number;
}> = ({ timeSec, color, rays = 24 }) => {
  const cx = VOX_RAB_WIDTH / 2;
  const cy = VOX_RAB_HEIGHT * 0.48;
  const R = 1280;
  const rotDeg = timeSec * 11;

  const paths = useMemo(() => {
    const arr: string[] = [];
    for (let i = 0; i < rays; i++) {
      const a0 = ((i * 360) / rays) * (Math.PI / 180);
      const a1 = (((i + 0.42) * 360) / rays) * (Math.PI / 180);
      const x1 = cx + Math.cos(a0) * R;
      const y1 = cy + Math.sin(a0) * R;
      const x2 = cx + Math.cos(a1) * R;
      const y2 = cy + Math.sin(a1) * R;
      arr.push(`M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} Z`);
    }
    return arr;
  }, [cx, cy, rays]);

  return (
    <svg
      width={VOX_RAB_WIDTH}
      height={VOX_RAB_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
      }}
    >
      <g transform={`rotate(${rotDeg.toFixed(2)} ${cx} ${cy})`}>
        {paths.map((d, i) => (
          <path key={i} d={d} fill={color} />
        ))}
      </g>
    </svg>
  );
};

/** Subtle pulsing Ben-Day halftone + tactile scanned print grain overlay */
export const PrintFinishOverlay: React.FC<{ timeSec: number; beatId: number }> = ({
  timeSec,
  beatId,
}) => {
  const pulse = 0.045 + 0.025 * Math.sin(timeSec * Math.PI * 1.86); // 112 BPM subtle breath
  const grainOffsetX = Math.floor((timeSec * 12) % 3) * 19;
  const grainOffsetY = Math.floor((timeSec * 12) % 4) * 23;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage: `radial-gradient(rgba(10, 10, 12, 0.55) 1.6px, transparent 1.7px)`,
          backgroundSize: '18px 18px',
          opacity: beatId === 5 ? pulse * 0.6 : pulse,
          maskImage:
            'radial-gradient(circle at 50% 48%, transparent 32%, rgba(0,0,0,0.95) 100%)',
          WebkitMaskImage:
            'radial-gradient(circle at 50% 48%, transparent 32%, rgba(0,0,0,0.95) 100%)',
        }}
      />
      <svg
        width={VOX_RAB_WIDTH}
        height={VOX_RAB_HEIGHT}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.065,
          mixBlendMode: 'overlay',
        }}
      >
        <filter id="printNoise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={2}
            seed={11}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect
          x={-grainOffsetX}
          y={-grainOffsetY}
          width={VOX_RAB_WIDTH + 90}
          height={VOX_RAB_HEIGHT + 90}
          filter="url(#printNoise)"
        />
      </svg>
    </>
  );
};
