import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EditorialChrome, EditorialTexture, useMgFonts } from './motionKit.tsx';
import {
  Scene01Hook,
  Scene02Tight,
  Scene03Call,
  Scene04Core,
  Scene05Wait,
  Scene06Finale,
} from './scenes.tsx';
import { MG_COLORS, MG_DURATION_SEC, MG_EASE, MG_TIMELINE, prog } from './tokens.ts';

/**
 * Genuine 2D Swiss-Editorial Motion Graphics Film — "لغز من بيتين" (Zero AI Images!)
 * Transition Family: Geometric Clip-Path Curtains, Split Gate & Expanding Circle Iris
 * synchronized precisely to shutter whooshes & Gemini Charon Arabic voiceover bursts.
 */
export const NajdaFilm: React.FC = () => {
  useMgFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Transition progress windows (0.36s sharp geometric wipes)
  const w12 = prog(t, 2.24, 0.36, MG_EASE.wipe); // RTL Horizontal Shutter Wipe (01 -> 02)
  const w23 = prog(t, 6.64, 0.36, MG_EASE.wipe); // Center Vertical Split Gate Wipe (02 -> 03)
  const w34 = prog(t, 11.04, 0.38, MG_EASE.wipe); // Expanding Circle Iris Wipe from Beacon (03 -> 04)
  const w45 = prog(t, 15.44, 0.36, MG_EASE.wipe); // Top-to-Bottom Architectural Shutter Wipe (04 -> 05)
  const w56 = prog(t, 19.14, 0.38, MG_EASE.wipe); // LTR Horizontal Curtain Wipe (05 -> 06)

  // Determine active chrome color mode & metadata
  let mode: 'dark' | 'light' = 'dark';
  let index = '01';
  let label = 'لُغْزٌ شِعْرِيّ';

  if (t >= MG_TIMELINE.s2Tight.start && t < MG_TIMELINE.s3Call.start) {
    mode = 'light';
    index = '02';
    label = 'البَيتُ الأوّل · الصَّدْر';
  } else if (t >= MG_TIMELINE.s3Call.start && t < MG_TIMELINE.s4Core.start) {
    mode = 'dark';
    index = '03';
    label = 'البَيتُ الأوّل · العَجُز';
  } else if (t >= MG_TIMELINE.s4Core.start && t < MG_TIMELINE.s5Wait.start) {
    mode = 'light';
    index = '04';
    label = 'البَيتُ الثّاني · الصَّدْر';
  } else if (t >= MG_TIMELINE.s5Wait.start && t < MG_TIMELINE.s6Finale.start) {
    mode = 'dark';
    index = '05';
    label = 'البَيتُ الثّاني · العَجُز';
  } else if (t >= MG_TIMELINE.s6Finale.start) {
    mode = 'dark';
    index = '06';
    label = 'التَّحَدِّي';
  }

  return (
    <AbsoluteFill style={{ backgroundColor: MG_COLORS.ink, overflow: 'hidden' }}>
      <Audio src={staticFile('audio/najda-mg/master_najda_mg.wav')} />

      {/* SCENE 01 — Hook */}
      {t < 2.65 && <Scene01Hook timeSec={t} />}

      {/* SCENE 02 — Monolith Squeeze ("ضيق") · RTL Horizontal Wipe In */}
      {t >= 2.22 && t < 7.05 && (
        <AbsoluteFill
          style={{
            clipPath: `inset(0 0 0 ${((1 - w12) * 100).toFixed(2)}%)`,
          }}
        >
          <Scene02Tight timeSec={t} />
        </AbsoluteFill>
      )}

      {/* SCENE 03 — Sonar & Lost Path ("ينادي / أضاع") · Vertical Split Gate Wipe In */}
      {t >= 6.62 && t < 11.45 && (
        <AbsoluteFill
          style={{
            clipPath: `inset(0 ${((1 - w23) * 50).toFixed(2)}% 0 ${((1 - w23) * 50).toFixed(2)}%)`,
          }}
        >
          <Scene03Call timeSec={t} />
        </AbsoluteFill>
      )}

      {/* SCENE 04 — Nested Core Aperture ("جوفها / هادئاً") · Expanding Circle Iris In */}
      {t >= 11.02 && t < 15.85 && (
        <AbsoluteFill
          style={{
            clipPath: `circle(${(w34 * 145).toFixed(2)}% at 76% 72%)`,
          }}
        >
          <Scene04Core timeSec={t} />
        </AbsoluteFill>
      )}

      {/* SCENE 05 — Swiss Chronometer Dial ("أبو الحظّ ينتظر المستحيل") · Vertical Shutter Drop In */}
      {t >= 15.42 && t < 19.55 && (
        <AbsoluteFill
          style={{
            clipPath: `inset(0 0 ${((1 - w45) * 100).toFixed(2)}% 0)`,
          }}
        >
          <Scene05Wait timeSec={t} />
        </AbsoluteFill>
      )}

      {/* SCENE 06 — Full Poem Broadsheet & Mystery Question ("ما هي؟") · Horizontal Curtain Wipe In */}
      {t >= 19.12 && (
        <AbsoluteFill
          style={{
            clipPath: `inset(0 ${((1 - w56) * 100).toFixed(2)}% 0 0)`,
          }}
        >
          <Scene06Finale timeSec={t} />
        </AbsoluteFill>
      )}

      {/* Consistent Editorial Running Chrome & Subtle Print Grain */}
      <EditorialTexture opacity={0.03} />
      <EditorialChrome
        mode={mode}
        index={index}
        label={label}
        progressRatio={Math.max(0, Math.min(1, t / MG_DURATION_SEC))}
      />
    </AbsoluteFill>
  );
};
