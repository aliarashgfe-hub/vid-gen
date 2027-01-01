import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { NAJDA_EPISODE } from './episodes/najda.ts';
import { useMinBaytaynFonts } from './primitives.tsx';
import {
  ClosingScene,
  InteractionScene,
  OpeningScene,
  ReflectionScene,
  Verse1Scene,
  Verse2Scene,
} from './scenes.tsx';
import type { MinBaytaynEpisode } from './schema.ts';
import { MB_COLORS, MB_EASE, MB_TIMING, calmProg } from './tokens.ts';

/**
 * Reusable «من بيتين» Episode Film Orchestrator
 * Plays any MinBaytaynEpisode with soft 750ms editorial cross-dissolves and calm narration sync.
 */
export const MinBaytaynFilm: React.FC<{ episode?: MinBaytaynEpisode }> = ({
  episode = NAJDA_EPISODE,
}) => {
  useMinBaytaynFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tm = episode.timing;

  const v1Opacity = calmProg(t, tm.verse1.start, MB_TIMING.transitionDur, MB_EASE.transition);
  const v2Opacity = calmProg(t, tm.verse2.start, MB_TIMING.transitionDur, MB_EASE.transition);
  const refOpacity = calmProg(t, tm.reflection.start, MB_TIMING.transitionDur, MB_EASE.transition);
  const intOpacity = calmProg(t, tm.interaction.start, MB_TIMING.transitionDur, MB_EASE.transition);
  const clsOpacity = calmProg(t, tm.closing.start, 0.65, MB_EASE.transition);

  return (
    <AbsoluteFill style={{ backgroundColor: MB_COLORS.navy }}>
      <Audio src={staticFile(episode.masterAudioPath)} />

      {/* Scene 1 — Opening */}
      {t < tm.verse1.start + MB_TIMING.transitionDur + 0.1 && (
        <OpeningScene
          timeSec={t}
          kickerLabel={episode.kickerLabel}
          seriesName={episode.seriesName}
        />
      )}

      {/* Scene 2 — Verse 1 */}
      {t >= tm.verse1.start && t < tm.verse2.start + MB_TIMING.transitionDur + 0.1 && (
        <AbsoluteFill style={{ opacity: v1Opacity }}>
          <Verse1Scene
            timeSec={t - tm.verse1.start}
            line1At={tm.verse1.line1At - tm.verse1.start}
            line2At={tm.verse1.line2At - tm.verse1.start}
            line1={episode.verses.verse1a}
            line2={episode.verses.verse1b}
            seriesName={episode.seriesName}
          />
        </AbsoluteFill>
      )}

      {/* Scene 3 — Verse 2 */}
      {t >= tm.verse2.start && t < tm.reflection.start + MB_TIMING.transitionDur + 0.1 && (
        <AbsoluteFill style={{ opacity: v2Opacity }}>
          <Verse2Scene
            timeSec={t - tm.verse2.start}
            line1At={tm.verse2.line1At - tm.verse2.start}
            line2At={tm.verse2.line2At - tm.verse2.start}
            line1={episode.verses.verse2a}
            line2={episode.verses.verse2b}
            seriesName={episode.seriesName}
          />
        </AbsoluteFill>
      )}

      {/* Scene 4 — Reflection Pause (silent breathing room) */}
      {t >= tm.reflection.start && t < tm.interaction.start + MB_TIMING.transitionDur + 0.1 && (
        <AbsoluteFill style={{ opacity: refOpacity }}>
          <ReflectionScene timeSec={t - tm.reflection.start} />
        </AbsoluteFill>
      )}

      {/* Scene 5 — Audience Interaction (zero spoiler) */}
      {t >= tm.interaction.start && t < tm.closing.start + 0.75 && (
        <AbsoluteFill style={{ opacity: intOpacity }}>
          <InteractionScene
            timeSec={t - tm.interaction.start}
            question={episode.interactionQuestion}
            cta={episode.interactionCta}
            seriesName={episode.seriesName}
          />
        </AbsoluteFill>
      )}

      {/* Scene 6 — Closing */}
      {t >= tm.closing.start && (
        <AbsoluteFill style={{ opacity: clsOpacity }}>
          <ClosingScene timeSec={t - tm.closing.start} seriesName={episode.seriesName} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
