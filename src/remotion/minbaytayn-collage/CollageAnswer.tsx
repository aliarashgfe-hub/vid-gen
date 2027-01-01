import React from 'react';
import {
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
 * «من بيتين» — Matching Editorial Collage Answer Card (1080×1920)
 * Pure solid Arabic «نجدة» + clean structural breakdown «ن — [ جَدّ ] — ة»
 */
export const CollageAnswer: React.FC = () => {
  useCollageFonts();
  return (
    <PaperCanvas tone="ivory" scale={1.03}>
      <TornPaperBlock
        tone="navy"
        polygon={TORN_POLYGONS.cornerTL}
        style={{ top: -40, left: -40, width: 640, height: 480 }}
      />
      <TornPaperBlock
        tone="terracotta"
        polygon={TORN_POLYGONS.bottomDiag}
        style={{ left: -40, right: -40, bottom: -40, height: 500 }}
      />

      <WireframeSphere
        size={340}
        timeSec={0.5}
        color={CL_COLORS.terracotta}
        strokeWidth={3.8}
        style={{ top: 180, right: 40, opacity: 0.45 }}
      />

      <StickerCutout
        src={CL_ASSETS.quillHand}
        width={520}
        style={{ left: -60, bottom: 70, transform: 'rotate(-4deg)' }}
      />

      <div
        style={{
          position: 'absolute',
          top: 260,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 38,
          direction: 'rtl',
        }}
      >
        <CollageStamp
          label="الإجابة الصحيحة"
          bg={CL_COLORS.terracotta}
          color={CL_COLORS.ivoryBright}
          size={42}
          rotate={-3}
        />

        {/* Pure solid single-run Arabic answer word */}
        <KineticRibbon tone="navy" rotate={-1.2}>
          <div
            style={{
              fontFamily: CL_FONT.display,
              fontSize: 210,
              fontWeight: 700,
              lineHeight: 1.2,
              color: CL_COLORS.ivoryBright,
              padding: '0 44px 16px',
            }}
          >
            نجدة
          </div>
        </KineticRibbon>

        {/* Separate structural breakdown */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            marginTop: 10,
            fontFamily: CL_FONT.display,
            fontSize: 82,
            fontWeight: 700,
            color: CL_COLORS.navy,
          }}
        >
          <span>ن</span>
          <span style={{ color: CL_COLORS.brass }}>—</span>
          <span
            style={{
              backgroundColor: CL_COLORS.terracotta,
              color: CL_COLORS.ivoryBright,
              padding: '4px 36px 14px',
              clipPath: TORN_POLYGONS.ribbon,
              WebkitClipPath: TORN_POLYGONS.ribbon,
            }}
          >
            جَدّ
          </span>
          <span style={{ color: CL_COLORS.brass }}>—</span>
          <span>ة</span>
        </div>

        <div
          style={{
            maxWidth: 840,
            textAlign: 'center',
            fontFamily: CL_FONT.ui,
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.65,
            color: CL_COLORS.navy,
            marginTop: 10,
          }}
        >
          نُنادي بها عند الضيق وطلب العون، وفي جوف حروفها يسكن بهدوءٍ «الجَدّ» — أي البَخْت والحَظّ.
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 110,
          right: 84,
          fontFamily: CL_FONT.display,
          fontSize: 66,
          fontWeight: 700,
          color: CL_COLORS.ivoryBright,
        }}
      >
        من بيتين
      </div>
    </PaperCanvas>
  );
};
