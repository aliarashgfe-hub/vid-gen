import React from 'react';
import { Composition, Still } from 'remotion';
import { AbuAlHathFilm } from './AbuAlHathFilm.tsx';
import { NajdaAnswer } from './najda/NajdaAnswer.tsx';
import { NajdaCover } from './najda/NajdaCover.tsx';
import { NajdaFilm } from './najda/NajdaFilm.tsx';
import {
  MG_DURATION_FRAMES,
  MG_FPS,
  MG_HEIGHT,
  MG_WIDTH,
} from './najda/tokens.ts';
import { MinBaytaynAnswer } from './minbaytayn/MinBaytaynAnswer.tsx';
import { MinBaytaynCover } from './minbaytayn/MinBaytaynCover.tsx';
import { MinBaytaynFilm } from './minbaytayn/MinBaytaynFilm.tsx';
import { CollageAnswer } from './minbaytayn-collage/CollageAnswer.tsx';
import { CollageCover } from './minbaytayn-collage/CollageCover.tsx';
import { CollageFilm } from './minbaytayn-collage/CollageFilm.tsx';
import { CL_CANVAS } from './minbaytayn-collage/tokens.ts';
import { NAJDA_EPISODE } from './minbaytayn/episodes/najda.ts';
import { MB_CANVAS } from './minbaytayn/tokens.ts';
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
        id="CollageFilm"
        component={CollageFilm}
        durationInFrames={CL_CANVAS.durationFrames}
        fps={CL_CANVAS.fps}
        width={CL_CANVAS.width}
        height={CL_CANVAS.height}
      />
      <Still
        id="CollageCover"
        component={CollageCover}
        width={CL_CANVAS.width}
        height={CL_CANVAS.height}
      />
      <Still
        id="CollageAnswer"
        component={CollageAnswer}
        width={CL_CANVAS.width}
        height={CL_CANVAS.height}
      />
      <Composition
        id="MinBaytaynFilm"
        component={MinBaytaynFilm}
        durationInFrames={Math.round(NAJDA_EPISODE.timing.durationSec * MB_CANVAS.fps)}
        fps={MB_CANVAS.fps}
        width={MB_CANVAS.width}
        height={MB_CANVAS.height}
      />
      <Still
        id="MinBaytaynCover"
        component={MinBaytaynCover}
        width={MB_CANVAS.width}
        height={MB_CANVAS.height}
      />
      <Still
        id="MinBaytaynAnswer"
        component={MinBaytaynAnswer}
        width={MB_CANVAS.width}
        height={MB_CANVAS.height}
      />
      <Composition
        id="NajdaFilm"
        component={NajdaFilm}
        durationInFrames={MG_DURATION_FRAMES}
        fps={MG_FPS}
        width={MG_WIDTH}
        height={MG_HEIGHT}
      />
      <Still
        id="NajdaCover"
        component={NajdaCover}
        width={MG_WIDTH}
        height={MG_HEIGHT}
      />
      <Still
        id="NajdaAnswer"
        component={NajdaAnswer}
        width={MG_WIDTH}
        height={MG_HEIGHT}
      />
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
