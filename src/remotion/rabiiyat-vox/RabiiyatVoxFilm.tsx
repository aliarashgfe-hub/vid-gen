import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CollageTypography } from './CollageTypography.tsx';
import { PaperConfetti, PaperStarburst, PrintFinishOverlay } from './PaperCollageVFX.tsx';
import {
  VOX_FONTS,
  VOX_RAB_DURATION_SEC,
  VOX_RAB_SHOTS,
  type VoxShotSpec,
  voxEase,
} from './theme.ts';

const FONT_ASSETS = [
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-regular.otf', weight: '400' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-medium.otf', weight: '500' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-bold.otf', weight: '700' },
  { family: 'The Year of the Camel', file: 'vendor/fonts/theyearofthecamel-extrabold.otf', weight: '800' },
  { family: 'Noto Kufi Arabic', file: 'vendor/fonts/NotoKufiArabic-Regular.ttf', weight: '400' },
  { family: 'Noto Kufi Arabic', file: 'vendor/fonts/NotoKufiArabic-Bold.ttf', weight: '700' },
];

function getShotAt(timeSec: number): {
  shot: VoxShotSpec;
  prevShot: VoxShotSpec | null;
  progress: number;
  localSec: number;
} {
  for (let i = 0; i < VOX_RAB_SHOTS.length; i++) {
    const s = VOX_RAB_SHOTS[i];
    if (timeSec >= s.startSec && timeSec < s.endSec) {
      const localSec = timeSec - s.startSec;
      const progress = Math.max(0, Math.min(1, localSec / Math.max(0.01, s.endSec - s.startSec)));
      return { shot: s, prevShot: i > 0 ? VOX_RAB_SHOTS[i - 1] : null, progress, localSec };
    }
  }
  const last = VOX_RAB_SHOTS[VOX_RAB_SHOTS.length - 1];
  return {
    shot: last,
    prevShot: VOX_RAB_SHOTS[VOX_RAB_SHOTS.length - 2],
    progress: 1,
    localSec: timeSec - last.startSec,
  };
}

/**
 * Vox-Director Local Motion-Collage Engine rendered natively via Remotion 4.
 * Implements all local-engine.md rules:
 * - 1.2× overscan canvas so pan/tilt/shake/whip transitions NEVER show black edges
 * - Anti-monotony flat-safe camera moves varied on every adjacent shot
 * - Impact shake on entry (exponential decay sine) + whip directional blur
 * - Multi-plane parallax: poster / starburst / confetti / torn-paper headline banner
 * - Crisp HarfBuzz Arabic RTL typography on paper cut-out banners + paper captions
 */
export const RabiiyatVoxFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fontHandle] = useState(() => delayRender('Load Rabiiyat Vox Arabic fonts'));

  useEffect(() => {
    Promise.all(
      FONT_ASSETS.map(async ({ family, file, weight }) => {
        const ff = new FontFace(family, `url("${staticFile(file)}")`, { weight });
        await ff.load();
        document.fonts.add(ff);
      }),
    )
      .then(() => continueRender(fontHandle))
      .catch(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeSec = frame / fps;
  const { shot, prevShot, progress, localSec } = getShotAt(timeSec);

  // Smooth anti-monotony camera transform (always stays inside overscan bounds!)
  const base = shot.baseScale ?? 1.08;
  let camScale = base;
  let camX = 0;
  let camY = 0;
  let camRot = 0;

  if (shot.cameraMove === 'push_in') {
    const e = voxEase('smooth', progress);
    camScale = base + e * 0.095;
  } else if (shot.cameraMove === 'pull_out') {
    const e = voxEase('smooth', progress);
    camScale = base + 0.11 - e * 0.095;
  } else if (shot.cameraMove === 'pan') {
    const e = voxEase('smooth', progress);
    camScale = base + 0.05;
    camX = (e - 0.5) * -52;
  } else if (shot.cameraMove === 'tilt') {
    const e = voxEase('smooth', progress);
    camScale = base + 0.06;
    camY = (e - 0.5) * -58;
  } else if (shot.cameraMove === 'parallax') {
    const e = voxEase('smooth', progress);
    camScale = base + 0.04 + Math.sin(e * Math.PI) * 0.03;
    camX = (e - 0.5) * 34;
    camY = Math.sin(e * Math.PI) * -18;
    camRot = (e - 0.5) * 1.4;
  } else {
    // static: tiny living paper breath only
    camScale = base - 0.04 + Math.sin(timeSec * 1.2) * 0.004;
  }

  // Exact motion.py exponential-decay sine impact shake on punchy entries
  let shakeX = 0;
  let shakeY = 0;
  if (shot.shakeOnEntry && localSec < 0.28) {
    const decay = Math.exp(-localSec * 14);
    shakeX = Math.sin(localSec * 58) * 14 * decay;
    shakeY = Math.cos(localSec * 44) * 9 * decay;
  }

  // Whip-pan transition between shots (mirrors motion.py 1.2× overscan directional blur!)
  const whipDur = 0.22;
  const inWhip =
    prevShot &&
    localSec < whipDur &&
    (shot.transitionIn === 'whip_l' ||
      shot.transitionIn === 'whip_r' ||
      shot.transitionIn === 'whip_u');
  const whipP = inWhip ? voxEase('out', localSec / whipDur) : 1;
  const whipTx =
    shot.transitionIn === 'whip_l'
      ? (1 - whipP) * 1080
      : shot.transitionIn === 'whip_r'
        ? (1 - whipP) * -1080
        : 0;
  const whipTy = shot.transitionIn === 'whip_u' ? (1 - whipP) * 1920 : 0;
  const prevWhipTx =
    shot.transitionIn === 'whip_l'
      ? -whipP * 1080
      : shot.transitionIn === 'whip_r'
        ? whipP * 1080
        : 0;
  const prevWhipTy = shot.transitionIn === 'whip_u' ? -whipP * 1920 : 0;
  const whipBlur = inWhip ? Math.sin(whipP * Math.PI) * 12 : 0;

  // Brief paper cream flash on flash_cream cuts (NOT fade-to-black!)
  const creamFlash =
    shot.transitionIn === 'flash_cream' && localSec < 0.14
      ? (1 - localSec / 0.14) * 0.72
      : 0;

  // Slap-cut crisp settle punch
  const slapScale =
    shot.transitionIn === 'slap_cut' && localSec < 0.16
      ? 1 + (1 - voxEase('out', localSec / 0.16)) * 0.09
      : 1;

  const progressRatio = Math.max(0, Math.min(1, timeSec / VOX_RAB_DURATION_SEC));

  return (
    <AbsoluteFill style={{ backgroundColor: shot.bg, overflow: 'hidden' }}>
      {/* Punchy 112 BPM Vox editorial score + paper Foley + Gemini Charon Arabic VO */}
      <Audio src={staticFile('audio/rabiiyat-vox/master_vox.wav')} />

      {/* Outgoing whip-pan poster layer (zero black seams!) */}
      {inWhip && prevShot && (
        <AbsoluteFill
          style={{
            transform: `translate(${prevWhipTx.toFixed(1)}px, ${prevWhipTy.toFixed(1)}px) scale(${(prevShot.baseScale ?? 1.08).toFixed(3)})`,
            filter: whipBlur > 0.5 ? `blur(${whipBlur.toFixed(1)}px)` : undefined,
          }}
        >
          <Img
            src={staticFile(prevShot.image)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      )}

      {/* Active collage poster layer (overscan 1.08–1.22× + camera move + impact shake) */}
      <AbsoluteFill
        style={{
          transform: `translate(${(camX + shakeX + whipTx).toFixed(1)}px, ${(camY + shakeY + whipTy).toFixed(1)}px) scale(${(camScale * slapScale).toFixed(4)}) rotate(${camRot.toFixed(2)}deg)`,
          filter: whipBlur > 0.5 ? `blur(${whipBlur.toFixed(1)}px)` : undefined,
          transformOrigin: '50% 48%',
        }}
      >
        <Img
          src={staticFile(shot.image)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* Procedural rotating halftone starburst (Hook & Climax payoff!) */}
      {shot.showStarburst && shot.starburstColor && (
        <PaperStarburst timeSec={timeSec} color={shot.starburstColor} />
      )}

      {/* Subtle independent-layer drifting cut-paper confetti scraps */}
      <PaperConfetti
        timeSec={timeSec}
        palette={shot.confettiPalette}
        seed={shot.beatId * 919 + (shot.shotKey === 'a' ? 17 : 53)}
        count={shot.id === '4b' ? 8 : shot.id === '6b' ? 10 : 18}
        intensity={shot.id === '4b' ? 0.35 : shot.id === '6b' ? 0.45 : 1.0}
      />

      {/* Printed Ben-Day halftone pulse & archival paper grain */}
      <PrintFinishOverlay timeSec={timeSec} beatId={shot.beatId} />

      {/* Torn-paper headline banners, masking tape, paper captions & Beat 6 poem */}
      <CollageTypography shot={shot} localSec={localSec} timeSec={timeSec} />

      {/* Minimal archival masthead / watermark (top corners, TikTok-safe zone) */}
      {shot.id !== '6b' && (
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 44,
            right: 44,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pointerEvents: 'none',
            zIndex: 25,
            direction: 'rtl',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(23, 24, 27, 0.78)',
              color: '#FAF3E3',
              padding: '6px 18px',
              fontFamily: VOX_FONTS.editorial,
              fontWeight: 700,
              fontSize: 22,
              border: '1.5px solid rgba(250, 243, 227, 0.55)',
            }}
          >
            ربيعيات · ربيع العراقي
          </div>
          <div
            style={{
              backgroundColor: shot.beatId === 5 ? '#D4B062' : 'rgba(250, 243, 227, 0.9)',
              color: '#17181B',
              padding: '6px 14px',
              fontFamily: 'monospace',
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 1,
              border: '1.5px solid rgba(23, 24, 27, 0.65)',
            }}
          >
            {String(shot.beatId).padStart(2, '0')}/06
          </div>
        </div>
      )}

      {/* Editorial timeline progress strip (safe above TikTok bottom UI) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          bottom: 78,
          height: 6,
          backgroundColor: 'rgba(23, 24, 27, 0.28)',
          border: '1px solid rgba(250, 243, 227, 0.35)',
          zIndex: 25,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(progressRatio * 100).toFixed(2)}%`,
            backgroundColor: shot.beatId === 5 ? '#D4B062' : '#9E2B25',
          }}
        />
      </div>

      {/* Cream editorial print flash */}
      {creamFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#FAF3E3',
            opacity: creamFlash,
            pointerEvents: 'none',
            zIndex: 30,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
