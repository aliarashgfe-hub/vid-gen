import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { RABIIYAT_FONTS, RABIIYAT_PALETTE } from './theme.ts';

interface PhraseOverlay {
  startSec: number;
  endSec: number;
  kicker?: string;
  headline: string;
  sub?: string;
  accent?: string;
  pos: 'center' | 'top' | 'bottom' | 'offset_right' | 'climax' | 'cta';
  size?: number;
  align?: 'center' | 'right';
}

/**
 * Phrase-level kinetic Arabic editorial copy synced strictly to the voiceover segments.
 * NEVER splits Arabic letters (preserves 100% HarfBuzz ligature shaping) and NEVER uses
 * cliché slow line-by-line fade-ins — uses crisp mask-snaps, offset stamps & zero-bloat spacing.
 */
const EDITORIAL_CUES: PhraseOverlay[] = [
  // HOOK (vo_hook: 0.45 -> 4.60s)
  {
    startSec: 0.15,
    endSec: 1.32,
    kicker: 'رَبِيعِيَّات',
    headline: 'لُغْزٌ',
    pos: 'center',
    size: 168,
  },
  {
    startSec: 1.32,
    endSec: 4.75,
    kicker: 'رَبِيعٌ العِرَاقِيُّ · تِيكْ تُوكْ',
    headline: 'رَبِيعِيَّات | لُغْزٌ مِنْ بَيْتَيْنِ',
    sub: 'دَقِّقْ فِي الصُّورَةِ قَبْلَ الكَلَام',
    pos: 'bottom',
    size: 62,
  },

  // VERSE 1 (vo_l1a: 4.95 -> 11.21s | vo_l1b: 11.56 -> 15.18s)
  {
    startSec: 4.85,
    endSec: 8.1,
    kicker: '01 · البَيْتُ الأَوَّل',
    headline: 'لَهَا فِي حَشَا الأَيَّامِ',
    pos: 'top',
    size: 76,
  },
  {
    startSec: 8.1,
    endSec: 11.4,
    kicker: 'تَوَتُّرُ التَّأْجِيل',
    headline: 'غُرْمٌ مُؤَجَّلٌ',
    sub: 'دَيْنٌ يَتَنَفَّسُ وَرَاءَ الزَّمَن',
    accent: RABIIYAT_PALETTE.softGold,
    pos: 'center',
    size: 106,
  },
  {
    startSec: 11.45,
    endSec: 13.7,
    kicker: 'تَوَتُّرُ المُطَالَبَة',
    headline: 'يُطَالِبُهُ مَنْ غَابَ',
    pos: 'offset_right',
    size: 86,
    align: 'right',
  },
  {
    startSec: 13.7,
    endSec: 17.9,
    kicker: 'اِنْحِرَافُ المِحْوَر',
    headline: 'وَالدَّهْرُ أَحْوَلُ',
    accent: RABIIYAT_PALETTE.warmBeige,
    pos: 'bottom',
    size: 102,
  },

  // VERSE 2 (vo_l2a: 18.20 -> 22.38s | dramatic silence 23.60 -> 25.25s | vo_l2b: 25.35 -> 30.49s)
  {
    startSec: 18.0,
    endSec: 20.5,
    kicker: '02 · البَيْتُ الثَّانِي',
    headline: 'تَلُوذُ بِهَا الأَنْفَاسُ',
    pos: 'top',
    size: 78,
  },
  {
    startSec: 20.5,
    endSec: 23.6,
    kicker: 'تَوَتُّرُ الارْتِهَان',
    headline: 'وَهْيَ رَهِينَةٌ',
    accent: RABIIYAT_PALETTE.softGold,
    pos: 'bottom',
    size: 104,
  },
  {
    startSec: 23.6,
    endSec: 25.25,
    headline: '...',
    pos: 'center',
    size: 112,
  },
  {
    startSec: 25.25,
    endSec: 28.0,
    kicker: 'العُقْدَةُ المَفْكُوكَةُ',
    headline: 'عَلَى ذِمَّةٍ لَمْ تُقْضَ',
    accent: RABIIYAT_PALETTE.ivory,
    pos: 'bottom',
    size: 78,
  },
  {
    startSec: 28.0,
    endSec: 29.25,
    headline: 'وَالعَهْدُ',
    pos: 'center',
    size: 108,
  },
  {
    startSec: 29.25,
    endSec: 34.0,
    kicker: 'وَالعَهْدُ',
    headline: 'أَطْوَلُ',
    sub: 'لَا تَنْغَلِقُ الدَّائِرَةُ أَبَداً',
    accent: RABIIYAT_PALETTE.softGold,
    pos: 'climax',
    size: 162,
  },

  // INTERACTIVE OUTRO (vo_cta: 34.40 -> 36.88s, NO ANSWER REVEAL!)
  {
    startSec: 34.0,
    endSec: 40.0,
    kicker: 'رَبِيعِيَّات · رَبِيعٌ العِرَاقِيُّ',
    headline: 'مَا هِيَ؟',
    sub: 'اُكْتُبْ تَخْمِينَكَ فِي التَّعْلِيقَاتِ ↓',
    pos: 'cta',
    size: 124,
  },
];

export const KineticTypography: React.FC<{ timeSec: number }> = ({ timeSec }) => {
  const cue = EDITORIAL_CUES.find((c) => timeSec >= c.startSec && timeSec < c.endSec);
  if (!cue) return null;

  const localT = timeSec - cue.startSec;
  const dur = cue.endSec - cue.startSec;

  // Sharp editorial directional mask snap (4–6 frames @ 60fps — ZERO sluggish fade!)
  const enter = interpolate(localT, [0, 0.12], [0, 1], { extrapolateRight: 'clamp' });
  const exit =
    cue.pos === 'cta'
      ? 1
      : interpolate(localT, [Math.max(0, dur - 0.1), dur], [1, 0], { extrapolateLeft: 'clamp' });

  const clipPct = (1 - enter) * 100;
  const slideX = cue.pos === 'offset_right' ? (1 - enter) * 60 : 0;
  const slideY = cue.pos === 'climax' ? (1 - enter) * 44 : 0;
  const stretchScale = cue.pos === 'climax' ? interpolate(localT, [0, 3.8], [0.96, 1.07], { extrapolateRight: 'clamp' }) : 1;

  // Silent pause marker
  if (cue.headline === '...') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            width: interpolate(localT, [0, 1.6], [36, 220], { extrapolateRight: 'clamp' }),
            height: 2,
            background: RABIIYAT_PALETTE.softGold,
            opacity: 0.72,
          }}
        />
      </AbsoluteFill>
    );
  }

  const positionStyle: React.CSSProperties =
    cue.pos === 'top'
      ? { top: 230, left: 72, right: 72, textAlign: 'center' }
      : cue.pos === 'bottom'
        ? { bottom: 210, left: 72, right: 72, textAlign: 'center' }
        : cue.pos === 'offset_right'
          ? { top: '46%', right: 76, left: 120, transform: 'translateY(-50%)', textAlign: 'right' }
          : cue.pos === 'climax'
            ? { top: '50%', left: 60, right: 60, transform: 'translateY(-50%)', textAlign: 'center' }
            : cue.pos === 'cta'
              ? { top: '50%', left: 72, right: 72, transform: 'translateY(-50%)', textAlign: 'center' }
              : { top: '50%', left: 68, right: 68, transform: 'translateY(-50%)', textAlign: 'center' };

  const needsCenterScrim =
    cue.pos === 'center' || cue.pos === 'climax' || cue.pos === 'cta';

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {needsCenterScrim && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 76% 42% at 50% 50%, rgba(10,10,12,0.74) 0%, rgba(10,10,12,0.34) 55%, rgba(10,10,12,0) 100%)',
            opacity: exit,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          ...positionStyle,
          opacity: exit,
          direction: 'rtl',
        }}
      >
        {cue.kicker && (
          <div
            style={{
              display: 'inline-block',
              fontFamily: RABIIYAT_FONTS.editorial,
              fontSize: 26,
              fontWeight: 600,
              letterSpacing: '0.02em',
              color: RABIIYAT_PALETTE.softGold,
              backgroundColor: 'rgba(10, 10, 12, 0.72)',
              padding: '6px 18px 8px',
              marginBottom: 18,
              borderBottom: `1px solid ${RABIIYAT_PALETTE.mutedGold}`,
              clipPath: `inset(0 0 0 ${clipPct.toFixed(1)}%)`,
            }}
          >
            {cue.kicker}
          </div>
        )}

        <div
          style={{
            fontFamily: RABIIYAT_FONTS.display,
            fontSize: cue.size ?? 88,
            fontWeight: 800,
            lineHeight: 1.24,
            color: cue.accent ?? RABIIYAT_PALETTE.ivory,
            textShadow: '0 8px 36px rgba(0, 0, 0, 0.95), 0 2px 10px rgba(0, 0, 0, 0.9)',
            transform: `translate3d(${slideX}px, ${slideY}px, 0) scale(${stretchScale.toFixed(4)})`,
            clipPath: `inset(${(cue.pos === 'climax' ? 0 : clipPct * 0.6).toFixed(1)}% 0 0 0)`,
          }}
        >
          {cue.headline}
        </div>

        {cue.sub && (
          <div
            style={{
              marginTop: cue.pos === 'cta' ? 36 : 20,
              fontFamily: RABIIYAT_FONTS.editorial,
              fontSize: cue.pos === 'cta' ? 38 : 30,
              fontWeight: cue.pos === 'cta' ? 700 : 400,
              color: RABIIYAT_PALETTE.warmBeige,
              opacity: 0.96,
              textShadow: '0 4px 22px rgba(0, 0, 0, 0.98)',
              clipPath: `inset(0 ${clipPct.toFixed(1)}% 0 0)`,
            }}
          >
            {cue.sub}
          </div>
        )}

        {cue.pos === 'cta' && (
          <div
            style={{
              marginTop: 64,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              backgroundColor: 'rgba(10, 10, 12, 0.62)',
              padding: '24px 28px',
              borderTop: `1px solid ${RABIIYAT_PALETTE.mutedGold}`,
              borderBottom: `1px solid ${RABIIYAT_PALETTE.mutedGold}`,
            }}
          >
            <div
              style={{
                fontFamily: RABIIYAT_FONTS.editorial,
                fontSize: 25,
                fontWeight: 600,
                color: RABIIYAT_PALETTE.ivory,
                lineHeight: 1.65,
              }}
            >
              لَهَا فِي حَشَا الأَيَّامِ غُرْمٌ مُؤَجَّلٌ · يُطَالِبُهُ مَنْ غَابَ وَالدَّهْرُ أَحْوَلُ
            </div>
            <div
              style={{
                fontFamily: RABIIYAT_FONTS.editorial,
                fontSize: 25,
                fontWeight: 400,
                color: RABIIYAT_PALETTE.warmBeige,
                lineHeight: 1.65,
              }}
            >
              تَلُوذُ بِهَا الأَنْفَاسُ وَهْيَ رَهِينَةٌ · عَلَى ذِمَّةٍ لَمْ تُقْضَ وَالعَهْدُ أَطْوَلُ
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
