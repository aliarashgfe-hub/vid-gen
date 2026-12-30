import React from 'react';
import { VOX_CAPTIONS, VOX_FONTS, type VoxShotSpec, voxEase } from './theme.ts';

interface CollageTypographyProps {
  shot: VoxShotSpec;
  localSec: number;
  timeSec: number;
}

/** Small translucent masking-tape corner strip */
const MaskingTape: React.FC<{ style: React.CSSProperties; rotate?: number }> = ({
  style,
  rotate = -12,
}) => (
  <div
    style={{
      position: 'absolute',
      width: 68,
      height: 22,
      background: 'rgba(241, 231, 210, 0.72)',
      borderLeft: '2px dashed rgba(120, 102, 74, 0.25)',
      borderRight: '2px dashed rgba(120, 102, 74, 0.25)',
      boxShadow: '0 2px 4px rgba(0,0,0,0.18)',
      transform: `rotate(${rotate}deg)`,
      pointerEvents: 'none',
      ...style,
    }}
  />
);

/** Vintage stamped crimson seal badge */
const WaxSealStamp: React.FC<{ label: string; color?: string }> = ({
  label,
  color = '#9E2B25',
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '8px 22px',
      border: `3px solid ${color}`,
      backgroundColor: 'rgba(250, 243, 227, 0.96)',
      color,
      fontFamily: VOX_FONTS.editorial,
      fontWeight: 700,
      fontSize: 24,
      letterSpacing: 0,
      direction: 'rtl',
      boxShadow: '0 6px 14px rgba(0,0,0,0.28)',
      transform: 'rotate(-2deg)',
    }}
  >
    {label}
  </div>
);

/**
 * Authentic Vox torn-paper cut-out headlines, paper-strip subtitles, and Beat 6 poem broadsheet.
 * Uses Chromium HarfBuzz RTL shaping on full phrases — zero letter splitting, zero AI text distortion!
 */
export const CollageTypography: React.FC<CollageTypographyProps> = ({
  shot,
  localSec,
  timeSec,
}) => {
  // Exact motion.py slap / back overshoot entrance
  const enterP = voxEase('back', (localSec - 0.08) / 0.34);
  const bannerScale = localSec < 0.08 ? 1.4 : 1.4 - 0.4 * enterP;
  const bannerOpacity = localSec < 0.06 ? 0 : Math.min(1, (localSec - 0.06) / 0.08);
  const sway = Math.sin(timeSec * 1.45) * 0.45;
  const breath = 1 + Math.sin(timeSec * 2.1) * 0.008;

  const activeCaption = VOX_CAPTIONS.find(
    (c) => c.showCaption && timeSec >= c.startSec && timeSec <= c.endSec,
  );
  const capLocal = activeCaption ? timeSec - activeCaption.startSec : 0;
  const capP = voxEase('out', capLocal / 0.18);

  // Beat 6b: Full classical 4-line poem displayed cleanly on empty cream broadsheet
  if (shot.id === '6b') {
    const poemP = voxEase('out', localSec / 0.28);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '130px 104px',
          direction: 'rtl',
          opacity: poemP,
          transform: `scale(${(0.96 + 0.04 * poemP).toFixed(3)})`,
        }}
      >
        <div style={{ marginBottom: 44 }}>
          <WaxSealStamp label="رَبِيعِيَّات · رَبِيع العِرَاقِي" color="#9E2B25" />
        </div>

        <h2
          style={{
            fontFamily: VOX_FONTS.display,
            fontWeight: 800,
            fontSize: 64,
            color: '#17181B',
            margin: '0 0 18px 0',
            textAlign: 'center',
            lineHeight: 1.25,
          }}
        >
          مَا هِيَ؟
        </h2>

        <div
          style={{
            width: 140,
            height: 4,
            backgroundColor: '#9E2B25',
            marginBottom: 48,
          }}
        />

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            width: '100%',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {[
            'لَهَا فِي حَشَا الأَيَّامِ غُرْمٌ مُؤَجَّلُ',
            'يُطَالِبُهُ مَنْ غَابَ، وَالدَّهْرُ أَحْوَلُ',
            'تَلُوذُ بِهَا الأَنْفَاسُ وَهْيَ رَهِينَةٌ',
            'عَلَى ذِمَّةٍ لَمْ تُقْضَ، وَالعَهْدُ أَطْوَلُ',
          ].map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily: VOX_FONTS.display,
                fontWeight: i % 2 === 1 ? 700 : 800,
                fontSize: 44,
                lineHeight: 1.55,
                color: i === 3 ? '#9E2B25' : '#17181B',
              }}
            >
              {line}
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 58,
            backgroundColor: '#17181B',
            color: '#FAF3E3',
            padding: '16px 38px',
            fontFamily: VOX_FONTS.editorial,
            fontWeight: 700,
            fontSize: 28,
            boxShadow: '0 10px 24px rgba(0,0,0,0.22)',
            transform: 'rotate(-0.8deg)',
          }}
        >
          اُكْتُبْ تَخْمِينَكَ فِي التَّعْلِيقَاتِ
        </div>
      </div>
    );
  }

  return (
    <>
      {/* TOP / CENTER TORN-PAPER CUT-OUT HEADLINE BANNER */}
      {shot.title && shot.titleAr && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: shot.titlePos === 'center' ? '40%' : 148,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            direction: 'rtl',
            opacity: bannerOpacity,
            transform: `translateY(${shot.titlePos === 'center' ? '-45%' : '0'}) scale(${(bannerScale * breath).toFixed(4)}) rotate(${((shot.titleTiltDeg ?? 0) + sway).toFixed(2)}deg)`,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {/* Kicker strip */}
          {shot.kickerAr && (
            <div
              style={{
                backgroundColor: shot.beatId === 5 ? '#D4B062' : shot.bg === '#C9A25B' || shot.bg === '#F1E7D2' ? '#17181B' : '#9E2B25',
                color: shot.beatId === 5 ? '#17181B' : '#FAF3E3',
                padding: '10px 30px',
                fontFamily: VOX_FONTS.editorial,
                fontWeight: 700,
                fontSize: shot.beatId === 6 ? 26 : 30,
                marginBottom: -8,
                position: 'relative',
                zIndex: 3,
                boxShadow: '0 6px 14px rgba(0,0,0,0.34)',
                transform: 'rotate(1.4deg)',
                border: '2px solid rgba(250, 243, 227, 0.9)',
              }}
            >
              {shot.kickerAr}
            </div>
          )}

          {/* Main cut-out headline card with torn edge feel + masking tape */}
          <div
            style={{
              position: 'relative',
              backgroundColor: shot.beatId === 5 ? 'rgba(23, 24, 27, 0.92)' : '#FAF3E3',
              border: shot.beatId === 5 ? '4px solid #D4B062' : '5px solid #FFFFFF',
              padding: shot.beatId === 6 ? '28px 54px' : '22px 48px 26px',
              boxShadow: '0 18px 34px rgba(0,0,0,0.42), 0 4px 0 rgba(0,0,0,0.16)',
              maxWidth: 920,
              textAlign: 'center',
              zIndex: 2,
            }}
          >
            <MaskingTape style={{ top: -12, left: -18 }} rotate={-28} />
            <MaskingTape style={{ top: -10, right: -16 }} rotate={24} />
            <div
              style={{
                fontFamily: VOX_FONTS.display,
                fontWeight: 800,
                fontSize: shot.beatId === 5 ? 90 : shot.beatId === 6 ? 98 : 84,
                lineHeight: 1.24,
                color: shot.beatId === 5 ? '#D4B062' : shot.beatId === 6 ? '#9E2B25' : '#17181B',
                textShadow: shot.beatId === 5 ? '0 4px 18px rgba(0,0,0,0.6)' : 'none',
              }}
            >
              {shot.titleAr}
            </div>

            {shot.subtitleAr && (
              <div
                style={{
                  marginTop: 18,
                  paddingTop: 16,
                  borderTop: '3px dashed rgba(23, 24, 27, 0.25)',
                  fontFamily: VOX_FONTS.editorial,
                  fontWeight: 700,
                  fontSize: 32,
                  color: '#17181B',
                  lineHeight: 1.4,
                }}
              >
                {shot.subtitleAr}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BEAT 5b PAYOFF: monumental halo seal text in the empty dark circle center */}
      {shot.id === '5b' && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '44%',
            transform: `translateY(-50%) scale(${(0.92 + 0.08 * voxEase('back', localSec / 0.35)).toFixed(3)})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            direction: 'rtl',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontFamily: VOX_FONTS.editorial,
              fontWeight: 700,
              fontSize: 28,
              color: '#FAF3E3',
              marginBottom: 8,
              opacity: 0.88,
            }}
          >
            وَالْعَهْدُ
          </div>
          <div
            style={{
              fontFamily: VOX_FONTS.display,
              fontWeight: 800,
              fontSize: 104,
              color: '#D4B062',
              lineHeight: 1.15,
              textShadow: '0 8px 28px rgba(0,0,0,0.75)',
            }}
          >
            أَطْوَلُ
          </div>
          <div
            style={{
              marginTop: 14,
              width: 120,
              height: 4,
              backgroundColor: '#9E2B25',
            }}
          />
        </div>
      )}

      {/* VOX "PAPER" STYLE BURNED-IN ARABIC CAPTION STRIP (caption_style: "paper") */}
      {activeCaption && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            bottom: 162,
            display: 'flex',
            justifyContent: 'center',
            direction: 'rtl',
            pointerEvents: 'none',
            zIndex: 20,
            opacity: capP,
            transform: `translateY(${((1 - capP) * 14).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: shot.beatId === 5 ? 'rgba(23, 24, 27, 0.94)' : 'rgba(250, 243, 227, 0.96)',
              color: shot.beatId === 5 ? '#FAF3E3' : '#17181B',
              border: shot.beatId === 5 ? '3px solid #D4B062' : '3px solid #17181B',
              padding: '16px 34px',
              fontFamily: VOX_FONTS.editorial,
              fontWeight: 700,
              fontSize: 36,
              lineHeight: 1.45,
              textAlign: 'center',
              boxShadow: '0 10px 24px rgba(0,0,0,0.34), 6px 6px 0 rgba(158, 43, 37, 0.85)',
              transform: 'rotate(-0.4deg)',
            }}
          >
            {activeCaption.text}
          </div>
        </div>
      )}
    </>
  );
};
