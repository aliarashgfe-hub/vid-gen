import React from 'react';
import { NAJDA_EPISODE } from './episodes/najda.ts';
import { QuietSurface, useMinBaytaynFonts } from './primitives.tsx';
import type { MinBaytaynEpisode } from './schema.ts';
import { MB_CANVAS, MB_COLORS, MB_FONT } from './tokens.ts';

/**
 * Matching Minimal Arabic Editorial Answer Card (1080×1920)
 * Warm Ivory canvas + solid single-run display word (zero Arabic ligature split)
 * + calm Deep Navy reveal panel showing the hidden core word inside its letters.
 */
export const MinBaytaynAnswer: React.FC<{ episode?: MinBaytaynEpisode }> = ({
  episode = NAJDA_EPISODE,
}) => {
  useMinBaytaynFonts();
  const { answer } = episode;

  return (
    <QuietSurface tone="ivory">
      {/* Subtle top hairline & label */}
      <div
        style={{
          position: 'absolute',
          top: 136,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          direction: 'rtl',
        }}
      >
        <span
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 28,
            fontWeight: 700,
            color: MB_COLORS.terracotta,
          }}
        >
          حلّ اللغز
        </span>
        <span
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 26,
            color: MB_COLORS.navyMuted,
          }}
        >
          {episode.seriesName}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 204,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          height: 1,
          backgroundColor: MB_COLORS.navyHairline,
        }}
      />

      {/* Main Content Stack */}
      <div
        style={{
          position: 'absolute',
          top: 284,
          bottom: 184,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          direction: 'rtl',
          textAlign: 'center',
        }}
      >
        {/* Solid single-run hero answer word */}
        <div>
          <div
            style={{
              fontFamily: MB_FONT.supporting,
              fontSize: 30,
              color: MB_COLORS.navyMuted,
              marginBottom: 16,
            }}
          >
            الإجابة الصحيحة
          </div>
          <div
            style={{
              fontFamily: MB_FONT.display,
              fontSize: 208,
              fontWeight: 700,
              lineHeight: 1.32,
              color: MB_COLORS.navy,
            }}
          >
            {answer.displayWord}
          </div>
          <div
            style={{
              width: 140,
              height: 3,
              backgroundColor: MB_COLORS.terracotta,
              margin: '16px auto 0',
            }}
          />
        </div>

        {/* Quiet Deep Navy Aperture Breakdown: ن — [ جَدّ ] — ة */}
        <div
          style={{
            width: '100%',
            backgroundColor: MB_COLORS.navy,
            padding: '64px 48px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 40,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 32,
              direction: 'rtl',
            }}
          >
            <span
              style={{
                fontFamily: MB_FONT.supporting,
                fontSize: 64,
                fontWeight: 400,
                color: MB_COLORS.ivoryMuted,
                border: `1px solid ${MB_COLORS.ivoryHairline}`,
                padding: '12px 32px',
              }}
            >
              {answer.before}
            </span>

            <span style={{ color: MB_COLORS.ivoryHairline, fontSize: 32 }}>—</span>

            <div
              style={{
                backgroundColor: MB_COLORS.terracotta,
                padding: '16px 52px',
              }}
            >
              <span
                style={{
                  fontFamily: MB_FONT.display,
                  fontSize: 84,
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: MB_COLORS.ivory,
                }}
              >
                {answer.core}
              </span>
            </div>

            <span style={{ color: MB_COLORS.ivoryHairline, fontSize: 32 }}>—</span>

            <span
              style={{
                fontFamily: MB_FONT.supporting,
                fontSize: 64,
                fontWeight: 400,
                color: MB_COLORS.ivoryMuted,
                border: `1px solid ${MB_COLORS.ivoryHairline}`,
                padding: '12px 32px',
              }}
            >
              {answer.after}
            </span>
          </div>

          <div
            style={{
              fontFamily: MB_FONT.display,
              fontSize: 44,
              fontWeight: 700,
              color: MB_COLORS.ivory,
              lineHeight: 1.5,
            }}
          >
            {answer.headline}
          </div>

          <div
            style={{
              fontFamily: MB_FONT.supporting,
              fontSize: 30,
              lineHeight: 1.75,
              color: MB_COLORS.ivorySoft,
              maxWidth: 720,
            }}
          >
            {answer.explanation}
          </div>
        </div>

        {/* Quiet poetic callback */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              fontFamily: MB_FONT.display,
              fontSize: 36,
              fontWeight: 500,
              lineHeight: 1.65,
              color: MB_COLORS.navy,
            }}
          >
            «{episode.verses.verse2a} · {episode.verses.verse2b}»
          </div>
          <div
            style={{
              fontFamily: MB_FONT.supporting,
              fontSize: 26,
              color: MB_COLORS.navyMuted,
            }}
          >
            {answer.closingQuestion}
          </div>
        </div>
      </div>
    </QuietSurface>
  );
};
