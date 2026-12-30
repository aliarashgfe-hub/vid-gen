import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
} from 'remotion';
import { ArchwayScene } from './scenes/ArchwayScene.tsx';
import { AstrolabeScene } from './scenes/AstrolabeScene.tsx';
import { EclipseScene } from './scenes/EclipseScene.tsx';
import { MonographFinale } from './scenes/MonographFinale.tsx';
import { SanctuaryScene } from './scenes/SanctuaryScene.tsx';

const FONT_WEIGHTS = [
  { weight: '300', file: 'theyearofthecamel-light.otf' },
  { weight: '400', file: 'theyearofthecamel-regular.otf' },
  { weight: '500', file: 'theyearofthecamel-medium.otf' },
  { weight: '700', file: 'theyearofthecamel-bold.otf' },
  { weight: '800', file: 'theyearofthecamel-extrabold.otf' },
];

/**
 * Main Remotion film composition:
 * "أبو الحظّ" — Obsidian & Burnished Gold Architectural Edition (19.6s | 588 frames @ 30fps)
 * Rendered natively via Remotion with official Saudi Ministry of Culture
 * "The Year of the Camel" (خط عام الإبل) OpenType fonts loaded before frame 0.
 */
export const AbuAlHathFilm: React.FC = () => {
  const [fontHandle] = useState(() => delayRender('Loading Year of the Camel Arabic fonts'));

  useEffect(() => {
    let active = true;
    const loadFonts = async () => {
      try {
        await Promise.all(
          FONT_WEIGHTS.map(async ({ weight, file }) => {
            const url = staticFile(`vendor/fonts/${file}`);
            const face = new FontFace('The Year of the Camel', `url(${url}) format('opentype')`, {
              weight,
              style: 'normal',
            });
            const loaded = await face.load();
            document.fonts.add(loaded);
          }),
        );
        await document.fonts.ready;
      } catch (err) {
        console.error('Font load warning:', err);
      } finally {
        if (active) continueRender(fontHandle);
      }
    };
    void loadFonts();
    return () => {
      active = false;
    };
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050608' }}>
      {/* Native Remotion mastered audio track (orchestral score + real Gemini Arabic voiceover) */}
      <Audio src={staticFile('audio/camel-poem/master_audio_remotion.wav')} />

      {/* I. The Colonnade of Arches (0.00s -> 4.65s | 140 frames) */}
      <Sequence from={0} durationInFrames={140} name="01 · Archway Colonnade">
        <ArchwayScene />
      </Sequence>

      {/* II. The Museum Brass Astrolabe (4.65s -> 8.95s | 129 frames) */}
      <Sequence from={140} durationInFrames={129} name="02 · Brass Astrolabe">
        <AstrolabeScene />
      </Sequence>

      {/* III. The Sanctuary Courtyard & Reflecting Pool (8.95s -> 13.15s | 126 frames) */}
      <Sequence from={269} durationInFrames={126} name="03 · Sanctuary Pool">
        <SanctuaryScene />
      </Sequence>

      {/* IV. The Solar Eclipse over Desert Dunes (13.15s -> 16.65s | 105 frames) */}
      <Sequence from={395} durationInFrames={105} name="04 · Desert Eclipse">
        <EclipseScene />
      </Sequence>

      {/* V. Signature Obsidian Monograph Finale (16.65s -> 19.60s | 88 frames) */}
      <Sequence from={500} durationInFrames={88} name="05 · Monograph Finale">
        <MonographFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
