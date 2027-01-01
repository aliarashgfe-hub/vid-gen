import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { TornWipeOverlay, useCollageFonts } from './primitives.tsx';
import {
  SceneClosing,
  SceneInteraction,
  SceneOpening,
  SceneSuspense,
  SceneVerse1a,
  SceneVerse1b,
  SceneVerse2a,
  SceneVerse2b,
} from './scenes.tsx';
import { CL_COLORS, CL_TIMING, clProg } from './tokens.ts';

/**
 * «من بيتين» — High-Energy Editorial Paper-Cutout Collage Master Film
 * 1080×1920 @ 30fps · 25.0s (750 frames)
 * Zero spoiler · Giant Arabic typography · Tactile crumpled paper · Halftone cutouts
 */
export const CollageFilm: React.FC = () => {
  useCollageFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Hard energetic scene switches masked under fast torn-paper wipe bursts!
  const renderActiveScene = () => {
    if (t < 2.08) return <SceneOpening timeSec={t} frame={frame} fps={fps} />;
    if (t < 6.32) return <SceneVerse1a timeSec={t} frame={frame} fps={fps} />;
    if (t < 10.90) return <SceneVerse1b timeSec={t} frame={frame} fps={fps} />;
    if (t < 15.10) return <SceneVerse2a timeSec={t} frame={frame} fps={fps} />;
    if (t < 19.20) return <SceneVerse2b timeSec={t} frame={frame} fps={fps} />;
    if (t < 20.42) return <SceneSuspense timeSec={t} frame={frame} fps={fps} />;
    if (t < 23.32) return <SceneInteraction timeSec={t} frame={frame} fps={fps} />;
    return <SceneClosing timeSec={t} frame={frame} fps={fps} />;
  };

  // Snappy 0.36s torn-paper wipe transitions centered around each cut!
  const wipes: Array<{
    center: number;
    tone: 'navy' | 'ivory' | 'terracotta';
    direction: 'left' | 'right' | 'up';
  }> = [
    { center: 2.08, tone: 'terracotta', direction: 'left' },
    { center: 6.32, tone: 'ivory', direction: 'right' },
    { center: 10.90, tone: 'navy', direction: 'up' },
    { center: 15.10, tone: 'terracotta', direction: 'left' },
    { center: 19.20, tone: 'navy', direction: 'right' },
    { center: 20.42, tone: 'ivory', direction: 'up' },
    { center: 23.32, tone: 'navy', direction: 'left' },
  ];

  // Overall top-edge razor-thin reading progress bar in Terracotta/Brass
  const totalProg = Math.min(1, t / CL_TIMING.s8End);

  return (
    <AbsoluteFill style={{ backgroundColor: CL_COLORS.navy, overflow: 'hidden' }}>
      {renderActiveScene()}

      {/* Torn-paper directional wipe overlays */}
      {wipes.map((w, idx) => {
        const dur = 0.36;
        const p = clProg(t, w.center - dur / 2, dur, (x) => x);
        return (
          <TornWipeOverlay key={idx} progress={p} tone={w.tone} direction={w.direction} />
        );
      })}

      {/* Sleek thin progress rail */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: `${(totalProg * 100).toFixed(2)}%`,
          height: 8,
          backgroundColor: CL_COLORS.brass,
          zIndex: 100,
        }}
      />
    </AbsoluteFill>
  );
};
