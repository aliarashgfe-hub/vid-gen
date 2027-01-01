import React from 'react';
import { NAJDA_EPISODE } from './episodes/najda.ts';
import { QuietSurface, useMinBaytaynFonts } from './primitives.tsx';
import type { MinBaytaynEpisode } from './schema.ts';
import { MB_CANVAS, MB_COLORS, MB_FONT } from './tokens.ts';

/**
 * Matching Minimal Arabic Editorial Video Cover (1080×1920, ZERO spoiler)
 */
export const MinBaytaynCover: React.FC<{ episode?: MinBaytaynEpisode }> = ({
  episode = NAJDA_EPISODE,
}) => {
  useMinBaytaynFonts();

  return (
    <QuietSurface tone="navy">
      {/* Subtle vertical top hairline echoing Scene 1 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 1,
          height: 220,
          backgroundColor: MB_COLORS.ivoryHairline,
        }}
      />

      {/* Single quiet terracotta vertical anchor right beside title */}
      <div
        style={{
          position: 'absolute',
          top: 660,
          right: MB_CANVAS.padX,
          width: 3,
          height: 368,
          backgroundColor: MB_COLORS.terracotta,
        }}
      />

      {/* Minimal top header */}
      <div
        style={{
          position: 'absolute',
          top: MB_CANVAS.safeTop - 24,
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
            color: MB_COLORS.ivorySoft,
          }}
        >
          {episode.kickerLabel}
        </span>
        <span
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 26,
            color: MB_COLORS.ivoryMuted,
          }}
        >
          {episode.episodeLabel}
        </span>
      </div>

      {/* Main Cover Lockup */}
      <div
        style={{
          position: 'absolute',
          top: 644,
          right: MB_CANVAS.padX + 48,
          left: MB_CANVAS.padX,
          direction: 'rtl',
          textAlign: 'right',
        }}
      >
        <div
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 138,
            fontWeight: 700,
            lineHeight: 1.35,
            color: MB_COLORS.ivory,
          }}
        >
          {episode.seriesName}
        </div>

        <div
          style={{
            fontFamily: MB_FONT.display,
            fontSize: 56,
            fontWeight: 500,
            lineHeight: 1.75,
            color: MB_COLORS.ivorySoft,
            marginTop: 32,
          }}
        >
          {episode.coverHook}
        </div>

        <div
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 32,
            fontWeight: 400,
            lineHeight: 1.65,
            color: MB_COLORS.ivoryMuted,
            marginTop: 28,
          }}
        >
          {episode.coverPrompt}
        </div>
      </div>

      {/* Quiet bottom invitation */}
      <div
        style={{
          position: 'absolute',
          bottom: 168,
          left: MB_CANVAS.padX,
          right: MB_CANVAS.padX,
          direction: 'rtl',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 96,
            height: 2,
            backgroundColor: MB_COLORS.terracotta,
            margin: '0 auto 28px',
          }}
        />
        <span
          style={{
            fontFamily: MB_FONT.supporting,
            fontSize: 30,
            color: MB_COLORS.ivorySoft,
          }}
        >
          {episode.interactionCta}
        </span>
      </div>
    </QuietSurface>
  );
};
