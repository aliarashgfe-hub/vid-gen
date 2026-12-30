import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EditorialPlates } from './EditorialPlates.tsx';
import { KineticTypography } from './KineticTypography.tsx';
import { WebGLKnotEngine } from './WebGLKnotEngine.tsx';
import {
  RABIIYAT_PALETTE,
  RABIIYAT_SHOTS,
  type ShotSpec,
} from './theme.ts';

const FONT_ASSETS = [
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-regular.otf', weight: '400' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-medium.otf', weight: '500' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-bold.otf', weight: '700' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-extrabold.otf', weight: '800' },
  { family: 'Noto Kufi Arabic', file: 'vendor/fonts/NotoKufiArabic-Regular.ttf', weight: '400' },
  { family: 'Noto Kufi Arabic', file: 'vendor/fonts/NotoKufiArabic-Bold.ttf', weight: '700' },
];

function getShotAt(timeSec: number): { shot: ShotSpec; progress: number; localSec: number } {
  for (let i = 0; i < RABIIYAT_SHOTS.length; i++) {
    const s = RABIIYAT_SHOTS[i];
    if (timeSec >= s.startSec && timeSec < s.endSec) {
      const localSec = timeSec - s.startSec;
      return { shot: s, progress: localSec / Math.max(0.01, s.endSec - s.startSec), localSec };
    }
  }
  const last = RABIIYAT_SHOTS[RABIIYAT_SHOTS.length - 1];
  return { shot: last, progress: 1, localSec: timeSec - last.startSec };
}

/**
 * Master Remotion 4 + Three.js WebGL + GSAP Composition for «ربيعيات | ربيع العراقي»
 * 1080×1920 (9:16), 40.0s (supports both 60fps master & 30fps preview/container render).
 */
export const RabiiyatFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fontHandle] = useState(() => delayRender('Load Rabiiyat Arabic fonts'));

  useEffect(() => {
    Promise.all(
      FONT_ASSETS.map(async ({ family, file, weight }) => {
        const ff = new FontFace(family, `url("${staticFile(file)}")`, { weight });
        await ff.load();
        document.fonts.add(ff);
      }),
    )
      .then(() => continueRender(fontHandle))
      .catch((err) => {
        console.error('Font load warning:', err);
        continueRender(fontHandle);
      });
  }, [fontHandle]);

  const timeSec = frame / fps;
  const { shot, progress, localSec } = getShotAt(timeSec);

  // Sharp, non-cliché transition mechanics on cut entry (first 0.14s = 8 frames @ 60fps)
  const whipOffsetX =
    shot.transitionIn === 'whip_r'
      ? interpolate(localSec, [0, 0.14], [190, 0], { extrapolateRight: 'clamp' })
      : shot.transitionIn === 'whip_l'
        ? interpolate(localSec, [0, 0.14], [-190, 0], { extrapolateRight: 'clamp' })
        : 0;

  const isGlitchFrame = shot.transitionIn === 'glitch' && localSec < 0.09;
  const glitchSlice = isGlitchFrame ? (frame % 2 === 0 ? 18 : -14) : 0;

  const ivoryFlashOpacity =
    shot.transitionIn === 'flash_ivory' && localSec < 0.065
      ? interpolate(localSec, [0, 0.065], [0.42, 0], { extrapolateRight: 'clamp' })
      : 0;

  const slitClip =
    shot.transitionIn === 'slit_h' && localSec < 0.12
      ? `inset(${((1 - localSec / 0.12) * 32).toFixed(1)}% 0)`
      : shot.transitionIn === 'slit_v' && localSec < 0.12
        ? `inset(0 ${((1 - localSec / 0.12) * 30).toFixed(1)}%)`
        : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: RABIIYAT_PALETTE.matteBlack,
        overflow: 'hidden',
      }}
    >
      {/* Real Gemini Arabic voiceover + procedural editorial sound design */}
      <Audio src={staticFile('audio/rabiiyat/master_rabiiyat.wav')} />

      {/* Main dynamic visual container (Three.js WebGL + iArt plates) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${(whipOffsetX + glitchSlice).toFixed(1)}px, 0, 0)`,
          clipPath: slitClip,
        }}
      >
        <div style={{ opacity: shot.showWebGL ? 1 : 0, position: 'absolute', inset: 0 }}>
          <WebGLKnotEngine timeSec={timeSec} activeShot={shot} shotProgress={progress} />
        </div>

        {/* Fine-art iArt plates sliced over designated rapid cuts */}
        {shot.plate && <EditorialPlates shot={shot} shotProgress={progress} />}

        {/* Dual-axis optical double vision during "والدهر أحول" */}
        {shot.mode === 'l1_double' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderLeft: `2px solid ${RABIIYAT_PALETTE.softGold}`,
              background:
                'linear-gradient(90deg, rgba(200,169,107,0.08) 0%, transparent 40%, rgba(223,209,184,0.08) 100%)',
              transform: `translateX(${interpolate(progress, [0, 1], [-120, 120])}px)`,
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Asymmetric editorial split divider */}
        {shot.mode === 'l1_split' && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '58%',
              width: 2,
              background: RABIIYAT_PALETTE.softGold,
              opacity: 0.72,
            }}
          />
        )}
      </AbsoluteFill>

      {/* Subtle warm parchment micro-flash on hard cuts (3–4 frames max, never fade-to-black) */}
      {ivoryFlashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: RABIIYAT_PALETTE.warmBeige,
            opacity: ivoryFlashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Subtle editorial micro-glitch scanline pulse (only 5 frames on 3 pivots) */}
      {isGlitchFrame && (
        <AbsoluteFill
          style={{
            background:
              'repeating-linear-gradient(180deg, transparent 0px, transparent 10px, rgba(250,248,244,0.09) 11px, transparent 12px)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Crisp minimal TikTok-safe editorial registration HUD */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            inset: 38,
            border: `1px solid ${RABIIYAT_PALETTE.hairline}`,
          }}
        />
        {/* Quiet top editorial header */}
        <div
          style={{
            position: 'absolute',
            top: 64,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: "'Noto Kufi Arabic', sans-serif",
            fontSize: 22,
            fontWeight: 600,
            color: 'rgba(223,209,184,0.72)',
            direction: 'rtl',
          }}
        >
          <span>رَبِيعِيَّات | رَبِيعٌ العِرَاقِيُّ</span>
          <span style={{ fontFamily: 'monospace', direction: 'ltr', opacity: 0.65 }}>
            {shot.id} · {timeSec.toFixed(1)}s
          </span>
        </div>

        {/* Hairline bottom progress rail (editorial film pacing cue) */}
        <div
          style={{
            position: 'absolute',
            bottom: 62,
            left: 64,
            right: 64,
            height: 2,
            backgroundColor: 'rgba(223,209,184,0.16)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((timeSec / 40) * 100).toFixed(2)}%`,
              backgroundColor: RABIIYAT_PALETTE.softGold,
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Sharp kinetic Arabic editorial copy */}
      <KineticTypography timeSec={timeSec} />
    </AbsoluteFill>
  );
};
