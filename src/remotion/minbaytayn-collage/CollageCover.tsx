import React from 'react';
import {
  ArabicManuscriptScrap,
  CollageStamp,
  KineticRibbon,
  PaperCanvas,
  StickerCutout,
  TORN_POLYGONS,
  TornPaperBlock,
  WireframeSphere,
  useCollageFonts,
} from './primitives.tsx';
import { CL_ASSETS, CL_COLORS, CL_FONT } from './tokens.ts';

/**
 * «من بيتين» — High-Impact Collage Cover (1080×1920)
 * Zero spoiler! Bold giant Arabic hook + halftone compass hand + torn paper collage.
 */
export const CollageCover: React.FC = () => {
  useCollageFonts();
  return (
    <PaperCanvas tone="ivory" scale={1.03}>
      <ArabicManuscriptScrap
        lines={['ومطلوبةٌ عند ضيق الفتى', 'ينادي بها من أضاع السبيل']}
        rotate={-8}
        style={{ top: 130, left: -40 }}
      />

      <TornPaperBlock
        tone="navy"
        polygon={TORN_POLYGONS.topDiag}
        style={{ top: -20, left: -30, right: -30, height: 1120 }}
      />

      <WireframeSphere
        size={310}
        timeSec={0.8}
        color={CL_COLORS.terracottaBright}
        strokeWidth={3.8}
        style={{ top: 55, right: -45, opacity: 0.78 }}
      />

      <WireframeSphere
        size={260}
        timeSec={1.4}
        color={CL_COLORS.brass}
        strokeWidth={3.5}
        style={{ bottom: 260, left: 40, opacity: 0.85 }}
      />

      <StickerCutout
        src={CL_ASSETS.compassHand}
        width={620}
        style={{ left: 230, bottom: -30, transform: 'rotate(-2deg)' }}
      />

      <div
        style={{
          position: 'absolute',
          top: 170,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
          direction: 'rtl',
        }}
      >
        <CollageStamp
          label="لغزٌ شعري"
          bg={CL_COLORS.terracotta}
          color={CL_COLORS.ivoryBright}
          size={44}
          rotate={-3}
        />

        <div
          style={{
            fontFamily: CL_FONT.display,
            fontSize: 162,
            fontWeight: 700,
            color: CL_COLORS.ivoryBright,
            lineHeight: 1.18,
            textShadow: '0 10px 26px rgba(0,0,0,0.35)',
          }}
        >
          من بيتين
        </div>

        <KineticRibbon tone="ivory" rotate={1.4}>
          <div
            style={{
              fontFamily: CL_FONT.display,
              fontSize: 78,
              fontWeight: 700,
              color: CL_COLORS.navy,
              textAlign: 'center',
              lineHeight: 1.32,
              padding: '2px 12px 6px',
            }}
          >
            أبو الحظّ ينتظر المستحيل
          </div>
        </KineticRibbon>
      </div>

      {/* High-contrast question placed cleanly on solid warm ivory paper below torn edge */}
      <div
        style={{
          position: 'absolute',
          top: 1005,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: CL_FONT.ui,
          fontSize: 48,
          fontWeight: 700,
          color: CL_COLORS.navy,
          direction: 'rtl',
        }}
      >
        من الذي يسكن جوفها؟
      </div>
    </PaperCanvas>
  );
};
