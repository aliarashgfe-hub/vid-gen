import React from 'react';
import { Composition, Still, registerRoot } from 'remotion';
import {
  ProtoInteractionStill,
  ProtoOpeningStill,
  ProtoPoetryStill,
  ProtoReel,
  ProtoTypeSpecimen,
} from './minbaytayn-proto/scenes.tsx';
import { MB_CANVAS } from './minbaytayn-proto/tokens.ts';

const ProtoRoot: React.FC = () => (
  <>
    <Composition
      id="ProtoReel"
      component={ProtoReel}
      durationInFrames={Math.round(15.6 * MB_CANVAS.fps)}
      fps={MB_CANVAS.fps}
      width={MB_CANVAS.width}
      height={MB_CANVAS.height}
    />
    <Still
      id="ProtoOpening"
      component={ProtoOpeningStill}
      width={MB_CANVAS.width}
      height={MB_CANVAS.height}
    />
    <Still
      id="ProtoPoetry"
      component={ProtoPoetryStill}
      width={MB_CANVAS.width}
      height={MB_CANVAS.height}
    />
    <Still
      id="ProtoInteraction"
      component={ProtoInteractionStill}
      width={MB_CANVAS.width}
      height={MB_CANVAS.height}
    />
    <Still
      id="ProtoTypeSpecimen"
      component={ProtoTypeSpecimen}
      width={MB_CANVAS.width}
      height={MB_CANVAS.height}
    />
  </>
);

registerRoot(ProtoRoot);
