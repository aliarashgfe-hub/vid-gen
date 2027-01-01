import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EditorialGrid, EditorialTexture, useMgFonts } from './motionKit.tsx';
import { MG_COLORS, MG_FONT, MG_GRID, MG_HEIGHT, MG_WIDTH } from './tokens.ts';

/**
 * Matching Swiss-Editorial 2D Vector Answer Reveal Card (صورة الإجابة)
 * Directly echoes Scene 04's nested architectural aperture metaphor:
 * «جَدّ» literally sits inside the opened belly of «ن [ جَدّ ] ة»!
 * Pure solid single-run Arabic display word «نَجدَة» (ZERO glyph split artifacts!).
 */
export const NajdaAnswer: React.FC = () => {
  useMgFonts();

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.paper, overflow: 'hidden' }}>
      <EditorialGrid mode="light" revealProgress={1} />

      {/* Background echoed architectural corner brackets (Scene 04 visual callback!) */}
      <svg
        width={MG_WIDTH}
        height={MG_HEIGHT}
        viewBox={`0 0 ${MG_WIDTH} ${MG_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <rect x={72} y={112} width={936} height={1696} fill="none" stroke={MG_COLORS.inkHairline} strokeWidth={2} />
        <rect x={72} y={112} width={936} height={24} fill={MG_COLORS.ink} />
        <rect x={72} y={1784} width={936} height={24} fill={MG_COLORS.vermilion} />
      </svg>

      {/* Top Running Header */}
      <div
        style={{
          position: 'absolute',
          top: 172,
          left: MG_GRID.padX + 40,
          right: MG_GRID.padX + 40,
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
            fontSize: 26,
            fontWeight: 700,
            color: MG_COLORS.vermilion,
          }}
        >
          <span style={{ width: 12, height: 12, backgroundColor: MG_COLORS.vermilion, display: 'inline-block' }} />
          <span>حَلُّ اللُّغْز</span>
        </div>
        <span style={{ fontFamily: MG_FONT.body, fontSize: 22, fontWeight: 700, color: MG_COLORS.inkMuted, direction: 'rtl' }}>
          بطاقة الإجابة
        </span>
      </div>

      {/* Main Answer Editorial Poster Composition */}
      <div
        style={{
          position: 'absolute',
          top: 296,
          left: MG_GRID.padX + 40,
          right: MG_GRID.padX + 40,
          bottom: 180,
          direction: 'rtl',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'center',
        }}
      >
        {/* Hero Answer Word — pure solid single-run glyph (100% intact shaping) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <span
            style={{
              fontFamily: MG_FONT.body,
              fontSize: 30,
              fontWeight: 700,
              color: MG_COLORS.inkMuted,
            }}
          >
            الإجابة الصحيحة هي
          </span>

          <div
            style={{
              fontFamily: MG_FONT.display,
              fontSize: 224,
              fontWeight: 800,
              lineHeight: 1.25,
              color: MG_COLORS.ink,
              marginTop: 4,
            }}
          >
            نجدة
          </div>

          <div style={{ width: 320, height: 6, backgroundColor: MG_COLORS.brass, marginTop: 8 }} />
        </div>

        {/* Nested Aperture Visual Diagram echoing Scene 04: ن — [ جَدّ ] — ة */}
        <div
          style={{
            width: '100%',
            backgroundColor: MG_COLORS.ink,
            padding: '56px 40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 32,
          }}
        >
          <span
            style={{
              fontFamily: MG_FONT.body,
              fontSize: 24,
              fontWeight: 700,
              color: MG_COLORS.brass,
              direction: 'rtl',
            }}
          >
            داخل الكلمة
          </span>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 28,
              direction: 'rtl',
            }}
          >
            <span
              style={{
                fontFamily: MG_FONT.body,
                fontSize: 72,
                fontWeight: 700,
                color: MG_COLORS.paperMuted,
                border: `2px solid ${MG_COLORS.paperHairline}`,
                padding: '12px 32px',
              }}
            >
              ن
            </span>

            <span style={{ fontFamily: MG_FONT.mono, fontSize: 34, color: MG_COLORS.brass }}>—</span>

            {/* Highlighted Inner Core Box */}
            <div
              style={{
                position: 'relative',
                padding: '20px 56px',
                backgroundColor: MG_COLORS.vermilion,
                border: `3px solid ${MG_COLORS.brass}`,
              }}
            >
              <span
                style={{
                  fontFamily: MG_FONT.display,
                  fontSize: 92,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: MG_COLORS.paper,
                }}
              >
                جَدّ
              </span>
            </div>

            <span style={{ fontFamily: MG_FONT.mono, fontSize: 34, color: MG_COLORS.brass }}>—</span>

            <span
              style={{
                fontFamily: MG_FONT.body,
                fontSize: 72,
                fontWeight: 700,
                color: MG_COLORS.paperMuted,
                border: `2px solid ${MG_COLORS.paperHairline}`,
                padding: '12px 32px',
              }}
            >
              ة
            </span>
          </div>

          <div
            style={{
              fontFamily: MG_FONT.display,
              fontSize: 44,
              fontWeight: 700,
              color: MG_COLORS.brass,
              lineHeight: 1.4,
            }}
          >
            في جوفِها: «الجَدّ» أبو الحَظّ
          </div>

          <p
            style={{
              margin: 0,
              fontFamily: MG_FONT.body,
              fontSize: 30,
              lineHeight: 1.65,
              color: MG_COLORS.paper,
              maxWidth: 720,
            }}
          >
            نُنادي بها عند الضيق وطلب العون، وفي جوف حروفها يسكن بهدوءٍ «الجَدّ» — أي البَخْت والحَظّ.
          </p>
        </div>

        {/* Poetic Quote Callback & Footer */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <p
            style={{
              margin: 0,
              fontFamily: MG_FONT.display,
              fontSize: 34,
              fontWeight: 700,
              color: MG_COLORS.ink,
              lineHeight: 1.5,
            }}
          >
            «وفي جوفها قد ثوى هادئاً · أبو الحظّ ينتظر المستحيل»
          </p>
          <span
            style={{
              fontFamily: MG_FONT.body,
              fontSize: 26,
              color: MG_COLORS.inkMuted,
            }}
          >
            هل عرفتَ الإجابة قبل أن تراها؟
          </span>
        </div>
      </div>

      <EditorialTexture opacity={0.03} />
    </AbsoluteFill>
  );
};
