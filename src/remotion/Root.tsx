import React from 'react';
import { Composition } from 'remotion';
import { AbuAlHathFilm } from './AbuAlHathFilm.tsx';
import { RabiiyatFilm } from './rabiiyat/RabiiyatFilm.tsx';
import { RabiiyatVoxFilm } from './rabiiyat-vox/RabiiyatVoxFilm.tsx';
import {
  VOX_RAB_DURATION_FRAMES,
  VOX_RAB_FPS,
  VOX_RAB_HEIGHT,
  VOX_RAB_WIDTH,
} from './rabiiyat-vox/theme.ts';
import {
  RABIIYAT_DURATION_FRAMES,
  RABIIYAT_FPS,
  RABIIYAT_HEIGHT,
  RABIIYAT_WIDTH,
} from './rabiiyat/theme.ts';
import { FILM_DURATION_FRAMES, FILM_FPS, FILM_HEIGHT, FILM_WIDTH } from './theme.ts';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RabiiyatVoxFilm"
        component={RabiiyatVoxFilm}
        durationInFrames={VOX_RAB_DURATION_FRAMES}
        fps={VOX_RAB_FPS}
        width={VOX_RAB_WIDTH}
        height={VOX_RAB_HEIGHT}
      />
      <Composition
        id="AbuAlHathFilm"
        component={AbuAlHathFilm}
        durationInFrames={FILM_DURATION_FRAMES}
        fps={FILM_FPS}
        width={FILM_WIDTH}
        height={FILM_HEIGHT}
      />
      <Composition
        id="RabiiyatFilm"
        component={RabiiyatFilm}
        durationInFrames={RABIIYAT_DURATION_FRAMES}
        fps={RABIIYAT_FPS}
        width={RABIIYAT_WIDTH}
        height={RABIIYAT_HEIGHT}
      />
      <Composition
        id="RabiiyatFilm30"
        component={RabiiyatFilm}
        durationInFrames={1200}
        fps={30}
        width={RABIIYAT_WIDTH}
        height={RABIIYAT_HEIGHT}
      />
    </>
  );
};
