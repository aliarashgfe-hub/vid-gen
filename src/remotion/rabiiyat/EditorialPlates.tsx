import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { RABIIYAT_PALETTE, type ShotSpec } from './theme.ts';

interface EditorialPlatesProps {
  shot: ShotSpec;
  shotProgress: number;
}

const PLATE_FILES = {
  basalt_arch: 'assets/rabiiyat/basalt_arch.jpg',
  calligraphy_relief: 'assets/rabiiyat/calligraphy_relief.jpg',
  broken_balance: 'assets/rabiiyat/broken_balance.jpg',
} as const;

/**
 * Rapid-cut iArt fine-art plates using sharp asymmetric slit masks, hard offset
 * crops, and editorial hairline registration marks — zero slow Ken Burns zooms!
 */
export const EditorialPlates: React.FC<EditorialPlatesProps> = ({ shot, shotProgress }) => {
  if (!shot.plate) return null;

  const src = staticFile(PLATE_FILES[shot.plate]);
  const snap = interpolate(shotProgress, [0, 0.16], [0, 1], { extrapolateRight: 'clamp' });

  // Each art plate has a distinctly engineered architectural reveal & crop
  if (shot.plate === 'calligraphy_relief') {
    const clipX = (1 - snap) * 100;
    const shiftY = interpolate(shotProgress, [0, 1], [-18, 22]);
    return (
      <AbsoluteFill style={{ backgroundColor: RABIIYAT_PALETTE.matteBlack }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${clipX.toFixed(2)}% 0 0)`,
            overflow: 'hidden',
          }}
        >
          <Img
            src={src}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(1.12) translateY(${shiftY}px)`,
              filter: 'contrast(1.08) brightness(0.76)',
            }}
          />
        </div>
        {/* Editorial matte charcoal scrim band so Arabic title commands instant contrast */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(10,10,12,0.58) 0%, rgba(10,10,12,0.28) 42%, rgba(10,10,12,0.78) 100%)',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (shot.plate === 'basalt_arch') {
    // Hard architectural split reveal opening vertically from the glowing center slit
    const slitOpen = interpolate(shotProgress, [0, 0.22], [10, 50], { extrapolateRight: 'clamp' });
    const leftPct = Math.max(0, 50 - slitOpen);
    const rightPct = Math.max(0, 50 - slitOpen);
    return (
      <AbsoluteFill style={{ backgroundColor: RABIIYAT_PALETTE.matteBlack }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${rightPct.toFixed(2)}% 0 ${leftPct.toFixed(2)}%)`,
            overflow: 'hidden',
          }}
        >
          <Img
            src={src}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${interpolate(shotProgress, [0, 1], [1.08, 1.02]).toFixed(4)})`,
              filter: 'contrast(1.14) brightness(0.84)',
            }}
          />
        </div>
        {/* Warm hairline framing echoes the glowing slit */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 120,
            bottom: 120,
            width: 1,
            transform: 'translateX(-50%)',
            background:
              'linear-gradient(180deg, transparent, rgba(200,169,107,0.55), transparent)',
            opacity: 0.75,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(10,10,12,0.45) 0%, transparent 40%, rgba(10,10,12,0.8) 100%)',
          }}
        />
      </AbsoluteFill>
    );
  }

  // broken_balance — macro editorial plate with hard asymmetric top/bottom registration
  const revealY = interpolate(shotProgress, [0, 0.14], [12, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: RABIIYAT_PALETTE.matteBlack }}>
      <Img
        src={src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(1.06) translateY(${revealY}px)`,
          filter: 'contrast(1.12) brightness(0.92)',
        }}
      />
      {/* Crisp hairline pointer framing the unmistakable unclosed ring gap */}
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <g stroke={RABIIYAT_PALETTE.softGold} strokeWidth="1.5" opacity="0.62">
          <line x1="470" y1="365" x2="610" y2="365" />
          <line x1="540" y1="310" x2="540" y2="395" />
          <circle cx="540" cy="490" r="8" fill="none" />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(10,10,12,0.34) 0%, transparent 38%, rgba(10,10,12,0.86) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
