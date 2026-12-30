import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { GoldDustField } from '../components/LuxuryChrome.tsx';
import { LUXE_THEME } from '../theme.ts';

/**
 * Scene 05 (16.65 -> 19.60s | 88 frames)
 * Signature luxury cinema monograph end-card.
 * Subtle sweeping champagne glass sheen behind a hairline bronze frame;
 * complete 4-hemistich Arabic poem locked 100% STATIC in official خط عام الإبل.
 */
export const MonographFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const sheenX = interpolate(frame, [0, 88], [-760, 1280]);

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 85% 65% at 50% 48%, #161411 0%, #090B10 62%, #040507 100%)',
      }}
    >
      {/* Subtle diagonal champagne light sheen gliding behind the monograph plate */}
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <radialGradient id="monographAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DFC186" stopOpacity="0.14" />
            <stop offset="52%" stopColor="#DFC186" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#DFC186" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="monographSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DFC186" stopOpacity="0" />
            <stop offset="50%" stopColor="#F4E4C1" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#DFC186" stopOpacity="0" />
          </linearGradient>
          <filter id="sheenBlur" x="-40%" y="-20%" width="180%" height="140%">
            <feGaussianBlur stdDeviation="85" />
          </filter>
        </defs>
        <ellipse cx="540" cy="960" rx="560" ry="620" fill="url(#monographAura)" />
        <polygon
          points={`${sheenX - 240},0 ${sheenX + 520},0 ${sheenX + 220},1920 ${sheenX - 540},1920`}
          fill="url(#monographSheen)"
          filter="url(#sheenBlur)"
        />
        {/* Outer double hairline bronze frame */}
        <rect
          x="52"
          y="52"
          width="976"
          height="1816"
          fill="none"
          stroke={LUXE_THEME.gold}
          strokeWidth="1.5"
          opacity="0.32"
        />
        <rect
          x="74"
          y="74"
          width="932"
          height="1772"
          fill="none"
          stroke={LUXE_THEME.gold}
          strokeWidth="0.8"
          opacity="0.2"
        />
        {/* Subtle engraved crescent-star medallion at top */}
        <g transform="translate(540, 520)">
          <circle r="44" fill="none" stroke={LUXE_THEME.gold} strokeWidth="1.4" opacity="0.55" />
          <path
            d="M 10,-22 A 24 24 0 1 0 10,22 A 19 19 0 1 1 10,-22 Z"
            fill={LUXE_THEME.champagne}
            opacity="0.85"
          />
          <circle cx="14" cy="0" r="4" fill={LUXE_THEME.champagne} />
        </g>
      </svg>

      <GoldDustField frame={frame} count={34} seed={505} riseSpeed={0.32} opacity={0.48} />

      {/* 100% STATIC complete poem lockup — zero animation on any text! */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          right: 88,
          top: '51%',
          transform: 'translateY(-50%)',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.62,
            color: LUXE_THEME.ivory,
            direction: 'rtl',
          }}
        >
          وَمَطْلُوبَةٍ عِنْدَ ضِيقِ الفَتَى
        </p>
        <p
          style={{
            margin: 0,
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.62,
            color: LUXE_THEME.gold,
            direction: 'rtl',
          }}
        >
          يُنَادِي بِهَا مَنْ أَضَاعَ السَّبِيلْ
        </p>

        <div
          style={{
            width: 240,
            height: 1.5,
            background:
              'linear-gradient(90deg, transparent, rgba(223,193,134,0.85), transparent)',
            margin: '54px auto',
          }}
        />

        <p
          style={{
            margin: 0,
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.62,
            color: LUXE_THEME.ivory,
            direction: 'rtl',
          }}
        >
          وَفِي جَوْفِهَا قَدْ ثَوَى هَادِئاً
        </p>
        <p
          style={{
            margin: 0,
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.62,
            color: LUXE_THEME.gold,
            direction: 'rtl',
          }}
        >
          أَبُو الحَظِّ يَنْتَظِرُ المُسْتَحِيلْ
        </p>

        <div
          style={{
            marginTop: 92,
            fontFamily: LUXE_THEME.fontFamily,
            fontSize: 28,
            fontWeight: 400,
            color: 'rgba(246, 242, 233, 0.56)',
            letterSpacing: '0.02em',
          }}
        >
          خط عام الإبل · وزارة الثقافة
        </div>
      </div>
    </AbsoluteFill>
  );
};
