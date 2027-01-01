import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EditorialGrid, EditorialTexture, useMgFonts } from './motionKit.tsx';
import { MG_COLORS, MG_FONT, MG_GRID, MG_HEIGHT, MG_POEM, MG_WIDTH } from './tokens.ts';

/**
 * Matching Swiss-Editorial 2D Vector Video Cover (غلاف الفيديو — Zero Spoiler!)
 * Completely unified with NajdaFilm's geometric identity.
 */
export const NajdaCover: React.FC = () => {
  useMgFonts();

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.ink, overflow: 'hidden' }}>
      <EditorialGrid mode="dark" revealProgress={1} />

      {/* Precision Geometric Couplet & Compass Emblem */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <g transform="translate(290, 1290)">
          <circle r={420} fill="none" stroke={MG_COLORS.paperHairline} strokeWidth={2} />
          <circle r={320} fill="none" stroke={MG_COLORS.brass} strokeWidth={2} strokeDasharray="16 20" opacity={0.7} />
          <circle r={210} fill="none" stroke={MG_COLORS.paperHairline} strokeWidth={1.5} />
          <rect
            x={-110}
            y={-110}
            width={220}
            height={220}
            fill="none"
            stroke={MG_COLORS.vermilion}
            strokeWidth={4}
            transform="rotate(45)"
          />
          <circle r={24} fill={MG_COLORS.brass} />
          <line x1={-460} y1={0} x2={460} y2={0} stroke={MG_COLORS.paperHairline} strokeWidth={1.5} />
          <line x1={0} y1={-460} x2={0} y2={460} stroke={MG_COLORS.paperHairline} strokeWidth={1.5} />
        </g>

        {/* Twin architectural couplet bars representing "بيتين" */}
        <rect x={72} y={960} width={936} height={18} fill={MG_COLORS.brass} />
        <rect x={72} y={1000} width={640} height={18} fill={MG_COLORS.vermilion} />
      </svg>

      {/* Running Editorial Header */}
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
            color: MG_COLORS.paper,
          }}
        >
          <span style={{ width: 10, height: 10, backgroundColor: MG_COLORS.brass, display: 'inline-block' }} />
          <span>لُغْزٌ شِعْرِيّ</span>
        </div>
        <div style={{ fontFamily: MG_FONT.body, fontSize: 22, color: MG_COLORS.paperMuted, direction: 'rtl' }}>
          ربيعيات · ٠٢
        </div>
      </div>

      {/* Monumental Display Lockup */}
      <div
        style={{
          position: 'absolute',
          top: 236,
          right: MG_GRID.padX,
          left: MG_GRID.padX,
          direction: 'rtl',
          textAlign: 'right',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: MG_FONT.body,
            fontSize: 26,
            fontWeight: 700,
            color: MG_COLORS.brass,
            direction: 'rtl',
            marginBottom: 16,
          }}
        >
          من روائع الألغاز الشعرية
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: MG_FONT.display,
            fontSize: 196,
            fontWeight: 800,
            lineHeight: 1.15,
            color: MG_COLORS.paper,
          }}
        >
          لغز
        </h1>
        <h2
          style={{
            margin: '8px 0 0',
            fontFamily: MG_FONT.display,
            fontSize: 132,
            fontWeight: 800,
            lineHeight: 1.2,
            color: MG_COLORS.brass,
          }}
        >
          من بيتين
        </h2>

        <div
          style={{
            marginTop: 28,
            fontFamily: MG_FONT.display,
            fontSize: 44,
            fontWeight: 700,
            color: MG_COLORS.paper,
          }}
        >
          «{MG_POEM[0]}…»
        </div>

        <p
          style={{
            margin: '8px 0 0',
            fontFamily: MG_FONT.body,
            fontSize: 32,
            color: MG_COLORS.paperMuted,
            maxWidth: 780,
            lineHeight: 1.55,
          }}
        >
          مَن الذي يسكن جوفها بهدوءٍ ينتظر المستحيل؟
        </p>
      </div>

      {/* Bottom Invitation */}
      <div
        style={{
          position: 'absolute',
          right: MG_GRID.padX,
          bottom: 120,
          direction: 'rtl',
          textAlign: 'right',
        }}
      >
        <div style={{ width: 120, height: 4, backgroundColor: MG_COLORS.vermilion, marginBottom: 16 }} />
        <div
          style={{
            fontFamily: MG_FONT.body,
            fontSize: 30,
            fontWeight: 700,
            color: MG_COLORS.paper,
          }}
        >
          اكتب إجابتك في التعليقات
        </div>
      </div>

      <EditorialTexture opacity={0.03} />
    </AbsoluteFill>
  );
};
