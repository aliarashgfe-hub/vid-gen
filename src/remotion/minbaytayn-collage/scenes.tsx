import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  AnimatedDashArrow,
  ArabicManuscriptScrap,
  CollageStamp,
  KineticLine,
  KineticRibbon,
  PaperCanvas,
  SoundWaveArcs,
  StickerCutout,
  TORN_POLYGONS,
  TornPaperBlock,
  WireframeSphere,
} from './primitives.tsx';
import {
  CL_ASSETS,
  CL_COLORS,
  CL_FONT,
  CL_TIMING,
  clBeatPulse,
  clFloat,
  clProg,
  clSpring,
} from './tokens.ts';

interface SceneProps {
  timeSec: number;
  frame: number;
  fps: number;
}

/* ============================================================================
   SCENE 1 — OPENING HOOK (0.00 -> 2.15s)
   Ivory crumpled paper + torn navy corner shards + 2 rotating wireframe globes
   + giant «من بيتين» slam + compass cutout peeking in!
   ============================================================================ */
export const SceneOpening: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const tl = clSpring(frame, fps, 0.0, { damping: 14, stiffness: 190 });
  const br = clSpring(frame, fps, 0.08, { damping: 14, stiffness: 190 });
  const titlePop = clSpring(frame, fps, 0.14, { damping: 11, stiffness: 230 });
  const stampPop = clSpring(frame, fps, 0.34, { damping: 12, stiffness: 240 });
  const compassPop = clSpring(frame, fps, 0.22, { damping: 13, stiffness: 170 });
  const subPop = clSpring(frame, fps, 0.62, { damping: 14, stiffness: 210 });
  const globePop = clSpring(frame, fps, 0.12, { damping: 15, stiffness: 150 });
  const beat = clBeatPulse(timeSec);

  return (
    <PaperCanvas tone="ivory" scale={1.04 + beat * 0.01}>
      {/* Classical Arabic manuscript scraps peeking behind torn corners */}
      <ArabicManuscriptScrap
        lines={['ومطلوبةٌ عند ضيق الفتى', 'ينادي بها من أضاع السبيل', 'وفي جوفها قد ثوى هادئاً']}
        rotate={-11}
        style={{ top: 140, left: -40 }}
      />
      <ArabicManuscriptScrap
        lines={['أبو الحظّ ينتظر المستحيل', 'لغزٌ شعري من بيتين']}
        rotate={8}
        style={{ bottom: 180, right: -50 }}
      />

      {/* Bold Torn Deep Navy Shards framing top-left & bottom-right */}
      <TornPaperBlock
        tone="navy"
        polygon={TORN_POLYGONS.cornerTL}
        style={{
          top: -40,
          left: -40,
          width: 780,
          height: 620,
          transform: `translate(${(1 - tl) * -280}px, ${(1 - tl) * -220}px)`,
        }}
      />
      <TornPaperBlock
        tone="navy"
        polygon={TORN_POLYGONS.cornerBR}
        style={{
          bottom: -40,
          right: -40,
          width: 820,
          height: 660,
          transform: `translate(${(1 - br) * 280}px, ${(1 - br) * 220}px)`,
        }}
      />

      {/* Rotating Terracotta & Brass Wireframe Spheres */}
      <WireframeSphere
        size={340}
        timeSec={timeSec}
        color={CL_COLORS.terracotta}
        strokeWidth={4}
        speed={0.85}
        style={{
          top: 230,
          right: 60,
          transform: `scale(${globePop.toFixed(3)}) translateY(${clFloat(timeSec, 1.5, 10).toFixed(1)}px)`,
        }}
      />
      <WireframeSphere
        size={270}
        timeSec={timeSec}
        color={CL_COLORS.brass}
        strokeWidth={3.5}
        speed={-0.7}
        style={{
          bottom: 240,
          left: 55,
          transform: `scale(${globePop.toFixed(3)}) translateY(${clFloat(timeSec, 1.7, 9, 1.5).toFixed(1)}px)`,
        }}
      />

      {/* Compass Cutout Rising on Bottom-Right */}
      <StickerCutout
        src={CL_ASSETS.compassHand}
        width={430}
        style={{
          right: 36,
          bottom: -30,
          transform: `translateY(${(1 - compassPop) * 320 + clFloat(timeSec, 1.8, 7)}px) rotate(${(
            -6 + (1 - compassPop) * 14
          ).toFixed(2)}deg)`,
        }}
      />

      {/* Animated dashed curve pointing from stamp to title */}
      <AnimatedDashArrow
        d="M 285 690 Q 430 610 560 725"
        timeSec={timeSec}
        at={0.45}
        dur={0.45}
        color={CL_COLORS.terracotta}
        strokeWidth={6}
        arrowTip={{ x: 560, y: 725, angle: 42 }}
      />

      {/* Center Hero Title Lockup */}
      <div
        style={{
          position: 'absolute',
          top: 660,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        <div
          style={{
            transform: `scale(${stampPop.toFixed(3)}) rotate(-4deg)`,
          }}
        >
          <CollageStamp
            label="لغزٌ شعري"
            bg={CL_COLORS.terracotta}
            color={CL_COLORS.ivoryBright}
            size={42}
            rotate={0}
          />
        </div>

        <KineticLine
          text="من بيتين"
          size={168}
          color={CL_COLORS.navy}
          progress={titlePop}
          fromY={70}
          fromScale={0.78}
          fromRotate={3}
          shadow="0 10px 0 rgba(184, 68, 50, 0.16)"
        />

        <div
          style={{
            opacity: Math.min(1, subPop * 1.4),
            transform: `translateY(${(1 - subPop) * 40}px)`,
          }}
        >
          <KineticRibbon tone="navy" rotate={1.4}>
            <span
              style={{
                fontFamily: CL_FONT.ui,
                fontSize: 42,
                fontWeight: 700,
                color: CL_COLORS.ivoryBright,
              }}
            >
              القصيدة الأولى · هل تعرف الحل؟
            </span>
          </KineticRibbon>
        </div>
      </div>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 2 — VERSE 1a: «ومطلوبةٌ عند ضيق الفتى» (1.95 -> 6.45s)
   Deep Navy crumpled canvas + ragged right ivory strip + giant terracotta ribbon
   + halftone reaching hand rising dramatically from below!
   ============================================================================ */
export const SceneVerse1a: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const stripIn = clSpring(frame, fps, CL_TIMING.s2Start + 0.05, { damping: 14, stiffness: 180 });
  const w1 = clSpring(frame, fps, CL_TIMING.vo1At + 0.02, { damping: 11, stiffness: 230 });
  const w2 = clSpring(frame, fps, CL_TIMING.vo1At + 1.15, { damping: 12, stiffness: 220 });
  const handIn = clSpring(frame, fps, CL_TIMING.vo1At + 0.12, { damping: 13, stiffness: 165 });
  const badgeIn = clSpring(frame, fps, CL_TIMING.vo1At + 0.4, { damping: 12, stiffness: 210 });
  const beat = clBeatPulse(timeSec);

  return (
    <PaperCanvas tone="navy" scale={1.04 + beat * 0.008}>
      {/* Ragged Ivory Paper Edge along the Right */}
      <TornPaperBlock
        tone="ivory"
        polygon={TORN_POLYGONS.rightVertical}
        style={{
          top: -20,
          right: -40,
          width: 210,
          height: 1960,
          transform: `translateX(${(1 - stripIn) * 240}px)`,
        }}
      />

      {/* Arabic Manuscript Scrap Top-Left */}
      <ArabicManuscriptScrap
        lines={['ومطلوبةٌ عند ضيق الفتى', 'تُرجى لدى اشتداد الكرب']}
        rotate={-7}
        style={{ top: 120, left: -50 }}
      />

      {/* Rotating Terracotta Wireframe Sphere behind the reaching palm */}
      <WireframeSphere
        size={480}
        timeSec={timeSec}
        color={CL_COLORS.terracottaBright}
        strokeWidth={4}
        speed={0.62}
        style={{
          left: 250,
          top: 930,
          transform: `scale(${(0.5 + handIn * 0.52 + beat * 0.04).toFixed(3)})`,
          opacity: 0.92,
        }}
      />

      {/* Giant Halftone Reaching Hand Sticker rising from bottom */}
      <StickerCutout
        src={CL_ASSETS.handReaching}
        width={640}
        style={{
          left: 160,
          bottom: -70,
          transform: `translateY(${((1 - handIn) * 520 + clFloat(timeSec, 1.4, 9)).toFixed(1)}px) rotate(${(
            -3 + clFloat(timeSec, 1.1, 1.6)
          ).toFixed(2)}deg)`,
        }}
      />

      {/* Dashed Curved Arrow guiding eye from text down to palm */}
      <AnimatedDashArrow
        d="M 225 760 Q 130 960 280 1120"
        timeSec={timeSec}
        at={CL_TIMING.vo1At + 1.45}
        dur={0.65}
        color={CL_COLORS.brass}
        strokeWidth={7}
        arrowTip={{ x: 280, y: 1120, angle: 34 }}
      />

      {/* Top Editorial Index Stamp */}
      <div
        style={{
          position: 'absolute',
          top: 156,
          right: 170,
          transform: `scale(${badgeIn.toFixed(3)}) rotate(3deg)`,
        }}
      >
        <CollageStamp
          label="البيت الأوّل"
          bg={CL_COLORS.brass}
          color={CL_COLORS.navyDeep}
          size={34}
          rotate={0}
        />
      </div>

      {/* MASSIVE Two-Line Kinetic Poetry Block */}
      <div
        style={{
          position: 'absolute',
          top: 300,
          left: 48,
          right: 140,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
        }}
      >
        <div
          style={{
            transform: `scale(${w1.toFixed(3)}) translateY(${(1 - w1) * -60}px)`,
          }}
        >
          <KineticRibbon tone="terracotta" rotate={-1.8}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 138,
                fontWeight: 700,
                lineHeight: 1.25,
                color: CL_COLORS.ivoryBright,
                padding: '4px 12px 10px',
                whiteSpace: 'nowrap',
              }}
            >
              ومطلوبةٌ
            </div>
          </KineticRibbon>
        </div>

        <div
          style={{
            transform: `scale(${w2.toFixed(3)}) translateX(${(1 - w2) * 140}px)`,
          }}
        >
          <KineticRibbon tone="ivory" rotate={1.4}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 94,
                fontWeight: 700,
                lineHeight: 1.28,
                color: CL_COLORS.navy,
                padding: '2px 10px 8px',
                whiteSpace: 'nowrap',
              }}
            >
              عند ضيق الفتى
            </div>
          </KineticRibbon>
        </div>
      </div>

      {/* Quiet bottom-right verse number sticker */}
      <div
        style={{
          position: 'absolute',
          bottom: 130,
          right: 52,
          fontFamily: CL_FONT.display,
          fontSize: 82,
          fontWeight: 700,
          color: CL_COLORS.terracotta,
          transform: `rotate(-4deg) scale(${badgeIn.toFixed(3)})`,
        }}
      >
        ٠١
      </div>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 3 — VERSE 1b: «ينادي بها من أضاع السبيل» (6.20 -> 11.05s)
   Ivory crumpled paper + bold torn Navy block on left + Megaphone sticker
   + animated acoustic sound wave arcs + giant stacked verse + compass peek!
   ============================================================================ */
export const SceneVerse1b: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const blockIn = clSpring(frame, fps, CL_TIMING.s3Start, { damping: 14, stiffness: 185 });
  const w1 = clSpring(frame, fps, CL_TIMING.vo2At + 0.04, { damping: 11, stiffness: 230 });
  const w2 = clSpring(frame, fps, CL_TIMING.vo2At + 1.32, { damping: 12, stiffness: 220 });
  const megaIn = clSpring(frame, fps, CL_TIMING.vo2At + 0.14, { damping: 12, stiffness: 195 });
  const compassIn = clSpring(frame, fps, CL_TIMING.vo2At + 1.55, { damping: 13, stiffness: 185 });
  const beat = clBeatPulse(timeSec);

  return (
    <PaperCanvas tone="ivory" scale={1.03}>
      {/* Torn Deep Navy Primary Panel covering left 78% */}
      <TornPaperBlock
        tone="navy"
        polygon={TORN_POLYGONS.leftVertical}
        style={{
          top: -30,
          left: -40,
          width: 900,
          height: 1980,
          transform: `translateX(${(1 - blockIn) * -320}px)`,
        }}
      />

      {/* Big Vertical Numeral on Right Ivory Strip */}
      <div
        style={{
          position: 'absolute',
          top: 170,
          right: 52,
          fontFamily: CL_FONT.display,
          fontSize: 96,
          fontWeight: 700,
          color: CL_COLORS.terracotta,
          transform: `scale(${blockIn.toFixed(3)}) rotate(3deg)`,
        }}
      >
        ٠٢
      </div>

      {/* Radiating Terracotta & Brass Sound Waves bursting out of Megaphone mouth */}
      <SoundWaveArcs
        x={535}
        y={1095}
        timeSec={timeSec}
        at={CL_TIMING.vo2At + 0.25}
        angleDeg={-24}
        color={CL_COLORS.terracottaBright}
      />
      <SoundWaveArcs
        x={535}
        y={1095}
        timeSec={timeSec}
        at={CL_TIMING.vo2At + 0.58}
        angleDeg={-24}
        color={CL_COLORS.brass}
      />

      {/* Vintage Megaphone Cutout shooting up bottom-left */}
      <StickerCutout
        src={CL_ASSETS.megaphoneCall}
        width={600}
        style={{
          left: 34,
          bottom: 40,
          transform: `translateY(${((1 - megaIn) * 440 + clFloat(timeSec, 2.0, 7)).toFixed(1)}px) rotate(${(
            -4 + beat * 2.2
          ).toFixed(2)}deg)`,
        }}
      />

      {/* Secondary Compass Cutout peeking from right ivory edge on «أضاع السبيل» */}
      <StickerCutout
        src={CL_ASSETS.compassHand}
        width={330}
        style={{
          right: -18,
          bottom: 150,
          transform: `translateX(${(1 - compassIn) * 280}px) rotate(${(
            8 + clFloat(timeSec, 1.5, 2.5, 1)
          ).toFixed(2)}deg)`,
        }}
      />

      {/* Dashed search trail from megaphone waves over to compass */}
      <AnimatedDashArrow
        d="M 610 1050 Q 820 1010 885 1170"
        timeSec={timeSec}
        at={CL_TIMING.vo2At + 1.65}
        dur={0.6}
        color={CL_COLORS.brass}
        strokeWidth={6}
        arrowTip={{ x: 885, y: 1170, angle: 78 }}
      />

      {/* HUGE Stacked Headline */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          left: 52,
          right: 190,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
        }}
      >
        <KineticLine
          text="ينادي بها"
          size={136}
          color={CL_COLORS.ivoryBright}
          progress={w1}
          fromX={-120}
          fromY={0}
          fromScale={0.86}
          fromRotate={-2}
          shadow="0 10px 26px rgba(0, 0, 0, 0.35)"
        />

        <div
          style={{
            transform: `scale(${w2.toFixed(3)}) translateY(${(1 - w2) * 50}px)`,
          }}
        >
          <KineticRibbon tone="terracotta" rotate={-1.6}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 88,
                fontWeight: 700,
                lineHeight: 1.28,
                color: CL_COLORS.ivoryBright,
                padding: '2px 10px 8px',
                whiteSpace: 'nowrap',
              }}
            >
              من أضاع السبيل
            </div>
          </KineticRibbon>
        </div>
      </div>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 4 — VERSE 2a: «وفي جوفها قد ثوى هادئاً» (10.75 -> 15.25s)
   Deep Navy crumpled canvas + floating Ivory torn frame + ornate Hourglass
   inside a rotating terracotta wireframe sphere + giant readable Arabic!
   ============================================================================ */
export const SceneVerse2a: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const frameIn = clSpring(frame, fps, CL_TIMING.s4Start + 0.06, { damping: 14, stiffness: 175 });
  const w1 = clSpring(frame, fps, CL_TIMING.vo3At + 0.04, { damping: 11, stiffness: 220 });
  const w2 = clSpring(frame, fps, CL_TIMING.vo3At + 1.22, { damping: 12, stiffness: 215 });
  const hgIn = clSpring(frame, fps, CL_TIMING.vo3At + 0.16, { damping: 13, stiffness: 165 });
  const badgeIn = clSpring(frame, fps, CL_TIMING.vo3At + 0.08, { damping: 12, stiffness: 220 });
  const ringPulse = 1 + Math.sin(timeSec * 3.0) * 0.035;

  return (
    <PaperCanvas tone="navy" scale={1.03}>
      {/* Diagonal Top Manuscript Scrap */}
      <ArabicManuscriptScrap
        lines={['وفي جوفها قد ثوى هادئاً', 'أبو الحظّ ينتظر المستحيل']}
        rotate={-9}
        style={{ top: 105, right: -60 }}
      />

      {/* Tilted Ivory Torn Frame holding the Hourglass */}
      <TornPaperBlock
        tone="ivory"
        polygon={TORN_POLYGONS.scrap}
        style={{
          left: 195,
          top: 840,
          width: 690,
          height: 820,
          transform: `scale(${frameIn.toFixed(3)}) rotate(${(-3.5 + (1 - frameIn) * 8).toFixed(2)}deg)`,
        }}
      />

      {/* Subtle Warm Terracotta Inner Orbit Ring */}
      <svg
        width={680}
        height={680}
        viewBox="0 0 680 680"
        style={{
          position: 'absolute',
          left: 200,
          top: 905,
          transform: `scale(${(ringPulse * frameIn).toFixed(3)}) rotate(${(timeSec * 14).toFixed(1)}deg)`,
          pointerEvents: 'none',
        }}
      >
        <circle
          cx={340}
          cy={340}
          r={295}
          fill="none"
          stroke={CL_COLORS.brass}
          strokeWidth={5}
          strokeDasharray="24 22"
          opacity={0.7}
        />
      </svg>

      {/* Hourglass Sticker floating cleanly centered inside torn ivory frame */}
      <StickerCutout
        src={CL_ASSETS.hourglass}
        width={410}
        style={{
          left: 335,
          top: 855,
          transform: `translateY(${((1 - hgIn) * 180 + clFloat(timeSec, 1.3, 11)).toFixed(1)}px) scale(${(
            0.82 + hgIn * 0.18
          ).toFixed(3)})`,
        }}
      />

      {/* Rotating 3D Wireframe Sphere orbiting right around the waist («جوفها») */}
      <WireframeSphere
        size={340}
        timeSec={timeSec}
        color={CL_COLORS.terracotta}
        strokeWidth={4.2}
        speed={0.95}
        style={{
          left: 370,
          top: 1075,
          transform: `scale(${hgIn.toFixed(3)})`,
          opacity: 0.9,
        }}
      />

      {/* Dashed Pointer from «وفي جوفها» to the glowing hourglass core */}
      <AnimatedDashArrow
        d="M 855 640 Q 950 930 730 1165"
        timeSec={timeSec}
        at={CL_TIMING.vo3At + 1.55}
        dur={0.62}
        color={CL_COLORS.brass}
        strokeWidth={7}
        arrowTip={{ x: 730, y: 1165, angle: 140 }}
      />

      {/* Stamp Badge */}
      <div
        style={{
          position: 'absolute',
          top: 158,
          left: 90,
          transform: `scale(${badgeIn.toFixed(3)}) rotate(-5deg)`,
        }}
      >
        <CollageStamp
          label="البيت الثّاني"
          bg={CL_COLORS.terracotta}
          color={CL_COLORS.ivoryBright}
          size={36}
          rotate={0}
        />
      </div>

      {/* MASSIVE Two-Line Verse */}
      <div
        style={{
          position: 'absolute',
          top: 300,
          left: 40,
          right: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
        }}
      >
        <KineticLine
          text="وفي جوفها"
          size={136}
          color={CL_COLORS.ivoryBright}
          progress={w1}
          fromY={-60}
          fromScale={0.82}
          shadow="0 10px 26px rgba(0, 0, 0, 0.35)"
        />

        <div
          style={{
            transform: `scale(${w2.toFixed(3)}) translateX(${(1 - w2) * -120}px)`,
          }}
        >
          <KineticRibbon tone="ivory" rotate={1.2}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 94,
                fontWeight: 700,
                lineHeight: 1.28,
                color: CL_COLORS.navy,
                padding: '2px 12px 8px',
                whiteSpace: 'nowrap',
              }}
            >
              قد ثوى هادئاً
            </div>
          </KineticRibbon>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: 72,
          fontFamily: CL_FONT.display,
          fontSize: 82,
          fontWeight: 700,
          color: CL_COLORS.brass,
          transform: `rotate(-4deg) scale(${badgeIn.toFixed(3)})`,
        }}
      >
        ٠٣
      </div>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 5 — VERSE 2b CLIMAX: «أبو الحظّ ينتظر المستحيل» (14.95 -> 19.35s)
   BOLD Terracotta crumpled canvas + Deep Navy torn bottom panel + hero Compass
   + MASSIVE 144px punch typography!
   ============================================================================ */
export const SceneVerse2b: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const navIn = clSpring(frame, fps, CL_TIMING.s5Start + 0.04, { damping: 14, stiffness: 190 });
  const w1 = clSpring(frame, fps, CL_TIMING.vo4At + 0.02, { damping: 10, stiffness: 240 });
  const w2 = clSpring(frame, fps, CL_TIMING.vo4At + 1.05, { damping: 12, stiffness: 220 });
  const compassIn = clSpring(frame, fps, CL_TIMING.vo4At + 0.1, { damping: 12, stiffness: 175 });
  const beat = clBeatPulse(timeSec);

  return (
    <PaperCanvas tone="terracotta" scale={1.04 + beat * 0.012}>
      {/* Diagonal Torn Deep Navy Bottom Stage */}
      <TornPaperBlock
        tone="navy"
        polygon={TORN_POLYGONS.bottomDiag}
        style={{
          left: -40,
          right: -40,
          bottom: -40,
          height: 1120,
          transform: `translateY(${(1 - navIn) * 420}px)`,
        }}
      />

      {/* Brass Rotating Precision Compass Crosshair behind Compass */}
      <svg
        width={680}
        height={680}
        viewBox="0 0 680 680"
        style={{
          position: 'absolute',
          left: 200,
          top: 930,
          transform: `rotate(${(timeSec * -18).toFixed(1)}deg) scale(${(
            0.7 + compassIn * 0.32 + beat * 0.03
          ).toFixed(3)})`,
          pointerEvents: 'none',
        }}
      >
        <circle
          cx={340}
          cy={340}
          r={300}
          fill="none"
          stroke={CL_COLORS.brass}
          strokeWidth={4}
          strokeDasharray="14 14"
        />
        <circle
          cx={340}
          cy={340}
          r={245}
          fill="none"
          stroke={CL_COLORS.ivory}
          strokeWidth={2.5}
          opacity={0.45}
        />
      </svg>

      {/* Hero Compass Hand Cutout rising into center stage */}
      <StickerCutout
        src={CL_ASSETS.compassHand}
        width={610}
        style={{
          left: 235,
          bottom: -20,
          transform: `translateY(${((1 - compassIn) * 400 + clFloat(timeSec, 1.5, 8)).toFixed(1)}px) rotate(${(
            clFloat(timeSec, 1.1, 2.2)
          ).toFixed(2)}deg)`,
        }}
      />

      {/* Small Rotating Ivory Wireframe Accent Top-Left */}
      <WireframeSphere
        size={220}
        timeSec={timeSec}
        color={CL_COLORS.ivoryBright}
        strokeWidth={3.2}
        speed={1.0}
        style={{ top: 115, left: 48, opacity: 0.72 }}
      />

      {/* MASSIVE Climax Typography */}
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 40,
          right: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 32,
        }}
      >
        <div
          style={{
            transform: `scale(${(w1 + beat * 0.025).toFixed(3)})`,
          }}
        >
          <KineticRibbon tone="navy" rotate={-1.8}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 146,
                fontWeight: 700,
                lineHeight: 1.24,
                color: CL_COLORS.ivoryBright,
                padding: '4px 16px 10px',
                whiteSpace: 'nowrap',
              }}
            >
              أبو الحظّ
            </div>
          </KineticRibbon>
        </div>

        <KineticLine
          text="ينتظر المستحيل"
          size={98}
          color={CL_COLORS.ivoryBright}
          progress={w2}
          fromY={60}
          fromScale={0.86}
          shadow="0 8px 0 rgba(13, 23, 38, 0.52)"
        />
      </div>

      {/* Verse numeral stamp */}
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          right: 68,
          fontFamily: CL_FONT.display,
          fontSize: 82,
          fontWeight: 700,
          color: CL_COLORS.brass,
          transform: `rotate(4deg) scale(${navIn.toFixed(3)})`,
        }}
      >
        ٠٤
      </div>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 6 — SUSPENSE QUESTION BEAT (19.05 -> 20.55s)
   Fast high-impact Deep Navy freeze-punch with giant «؟» & spinning wireframe!
   ============================================================================ */
export const SceneSuspense: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const pop = clSpring(frame, fps, CL_TIMING.s6Start, { damping: 10, stiffness: 250 });
  const localT = Math.max(0, timeSec - CL_TIMING.s6Start);
  const pulse = 1 + Math.sin(localT * 6.5) * 0.04;

  return (
    <PaperCanvas tone="navy" scale={1.05}>
      <TornPaperBlock
        tone="terracotta"
        polygon={TORN_POLYGONS.cornerTL}
        style={{ top: -40, left: -40, width: 520, height: 420, opacity: 0.92 }}
      />
      <TornPaperBlock
        tone="terracotta"
        polygon={TORN_POLYGONS.cornerBR}
        style={{ bottom: -40, right: -40, width: 520, height: 420, opacity: 0.92 }}
      />

      <WireframeSphere
        size={760}
        timeSec={timeSec}
        color={CL_COLORS.brass}
        strokeWidth={4.5}
        speed={1.25}
        style={{
          left: 160,
          top: 580,
          transform: `scale(${(pop * pulse).toFixed(3)})`,
          opacity: 0.85,
        }}
      />

      {/* Solid Torn Ivory Disc behind giant «؟» */}
      <TornPaperBlock
        tone="ivory"
        polygon={TORN_POLYGONS.scrap}
        style={{
          left: 290,
          top: 710,
          width: 500,
          height: 500,
          transform: `scale(${(pop * pulse).toFixed(3)}) rotate(-4deg)`,
        }}
      />

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            fontFamily: CL_FONT.display,
            fontSize: 340,
            fontWeight: 700,
            color: CL_COLORS.navy,
            lineHeight: 1,
            paddingTop: 26,
            transform: `scale(${(pop * pulse).toFixed(3)}) rotate(${Math.sin(localT * 4) * 3}deg)`,
          }}
        >
          ؟
        </div>
      </AbsoluteFill>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 7 — INTERACTION CTA (20.30 -> 23.45s)
   Direct editorial tribute to reference video frame 0:23:
   Deep Navy canvas + giant «ما هي؟» ribbon + Writing Hand gliding across
   drawing a live terracotta stroke + bouncing brass arrows!
   ============================================================================ */
export const SceneInteraction: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const qPop = clSpring(frame, fps, CL_TIMING.s7Start + 0.04, { damping: 10, stiffness: 240 });
  const c1Pop = clSpring(frame, fps, CL_TIMING.s7Start + 0.34, { damping: 12, stiffness: 220 });
  const c2Pop = clSpring(frame, fps, CL_TIMING.s7Start + 0.56, { damping: 12, stiffness: 220 });
  const handGlide = clProg(timeSec, CL_TIMING.s7Start + 0.18, 1.35);
  const handIn = clSpring(frame, fps, CL_TIMING.s7Start + 0.12, { damping: 13, stiffness: 170 });
  const localT = Math.max(0, timeSec - CL_TIMING.s7Start);

  return (
    <PaperCanvas tone="navy" scale={1.03}>
      {/* Torn Ivory Background Sheet on lower-right corner */}
      <TornPaperBlock
        tone="ivory"
        polygon={TORN_POLYGONS.bottomDiag}
        style={{
          left: -40,
          right: -40,
          bottom: -40,
          height: 540,
          transform: `translateY(${(1 - handIn) * 260}px)`,
        }}
      />

      {/* Giant «ما هي؟» Lockup */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          left: 40,
          right: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
        }}
      >
        <div style={{ transform: `scale(${qPop.toFixed(3)}) rotate(-2deg)` }}>
          <KineticRibbon tone="ivory" rotate={0}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 152,
                fontWeight: 700,
                lineHeight: 1.24,
                color: CL_COLORS.navy,
                padding: '2px 24px 10px',
              }}
            >
              ما هي؟
            </div>
          </KineticRibbon>
        </div>

        <KineticLine
          text="اكتب إجابتك"
          size={104}
          color={CL_COLORS.ivoryBright}
          progress={c1Pop}
          fromX={120}
          fromY={0}
          shadow="0 8px 24px rgba(0, 0, 0, 0.35)"
        />

        <div style={{ transform: `scale(${c2Pop.toFixed(3)}) rotate(1.6deg)` }}>
          <KineticRibbon tone="terracotta" rotate={0}>
            <div
              style={{
                fontFamily: CL_FONT.display,
                fontSize: 94,
                fontWeight: 700,
                lineHeight: 1.26,
                color: CL_COLORS.ivoryBright,
                padding: '2px 14px 8px',
              }}
            >
              في التعليقات
            </div>
          </KineticRibbon>
        </div>
      </div>

      {/* Live Terracotta Ink Stroke Drawn by the Fountain Pen */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <path
          d="M 190 1245 L 890 1245"
          fill="none"
          stroke={CL_COLORS.terracottaBright}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={700}
          strokeDashoffset={700 * (1 - handGlide)}
        />
      </svg>

      {/* Hand Holding Fountain Pen Gliding Right to Draw the Line */}
      <StickerCutout
        src={CL_ASSETS.quillHand}
        width={650}
        style={{
          left: -180 + handGlide * 210,
          top: 865 + Math.sin(localT * 10) * 5,
          transform: `rotate(${(-2 + Math.sin(localT * 6) * 1.4).toFixed(2)}deg)`,
          opacity: Math.min(1, handIn * 1.6),
        }}
      />

      {/* Three Bouncing Brass Downward Arrows above the ivory strip */}
      <div
        style={{
          position: 'absolute',
          bottom: 245,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 64,
        }}
      >
        {[-16, 0, 16].map((deg, idx) => (
          <svg
            key={idx}
            width={92}
            height={118}
            viewBox="0 0 92 118"
            style={{
              transform: `rotate(${deg}deg) translateY(${(
                Math.sin(localT * 7.5 - idx * 0.5) * 16
              ).toFixed(1)}px)`,
              opacity: Math.min(1, c2Pop * 1.5),
            }}
          >
            <path
              d="M 46 8 L 46 96 M 16 68 L 46 102 L 76 68"
              fill="none"
              stroke={CL_COLORS.navy}
              strokeWidth={14}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ))}
      </div>

      {/* Bottom Ivory Bar Subtext */}
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: CL_FONT.ui,
          fontSize: 42,
          fontWeight: 700,
          color: CL_COLORS.navy,
          direction: 'rtl',
          opacity: Math.min(1, c2Pop * 1.5),
        }}
      >
        هل اكتشفتَ سرَّ البيتين؟
      </div>
    </PaperCanvas>
  );
};

/* ============================================================================
   SCENE 8 — CLOSING SIGNATURE (23.20 -> 25.00s)
   Clean crumpled Ivory canvas + bold Terracotta diagonal slash + «من بيتين» seal
   ============================================================================ */
export const SceneClosing: React.FC<SceneProps> = ({ timeSec, frame, fps }) => {
  const slashIn = clSpring(frame, fps, CL_TIMING.s8Start, { damping: 14, stiffness: 200 });
  const logoPop = clSpring(frame, fps, CL_TIMING.s8Start + 0.14, { damping: 11, stiffness: 230 });
  const subPop = clSpring(frame, fps, CL_TIMING.s8Start + 0.34, { damping: 14, stiffness: 210 });

  return (
    <PaperCanvas tone="ivory" scale={1.03}>
      {/* Bold Diagonal Navy & Terracotta Paper Slash */}
      <div
        style={{
          position: 'absolute',
          left: -180,
          top: 720,
          width: 1440,
          height: 220,
          transform: `rotate(-9deg) translateX(${(1 - slashIn) * -1200}px)`,
        }}
      >
        <TornPaperBlock
          tone="terracotta"
          polygon={TORN_POLYGONS.ribbon}
          style={{ inset: 0, width: '100%', height: '100%' }}
        />
      </div>

      {/* Rotating subtle wireframe medallion */}
      <WireframeSphere
        size={260}
        timeSec={timeSec}
        color={CL_COLORS.navy}
        strokeWidth={3}
        speed={0.7}
        style={{
          left: 410,
          top: 390,
          opacity: 0.28 * logoPop,
          transform: `scale(${logoPop.toFixed(3)})`,
        }}
      />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        <KineticLine
          text="من بيتين"
          size={168}
          color={CL_COLORS.navy}
          progress={logoPop}
          fromY={40}
          fromScale={0.82}
          shadow="0 10px 0 rgba(245, 241, 232, 0.85)"
        />

        <div
          style={{
            transform: `scale(${subPop.toFixed(3)}) rotate(-1.5deg)`,
          }}
        >
          <KineticRibbon tone="navy" rotate={0}>
            <span
              style={{
                fontFamily: CL_FONT.ui,
                fontSize: 42,
                fontWeight: 700,
                color: CL_COLORS.ivoryBright,
              }}
            >
              الإجابة في التعليق المثبّت
            </span>
          </KineticRibbon>
        </div>

        <div
          style={{
            marginTop: 26,
            fontFamily: CL_FONT.ui,
            fontSize: 34,
            fontWeight: 700,
            color: CL_COLORS.terracotta,
            direction: 'rtl',
            opacity: subPop,
          }}
        >
          تابعنا للمزيد من الألغاز الشعرية
        </div>
      </AbsoluteFill>
    </PaperCanvas>
  );
};
