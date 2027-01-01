import type { MinBaytaynEpisode } from '../schema.ts';

/**
 * Episode 01 — «نجدة» (exact verbatim Arabic poem preserved with light clarifying diacritics)
 * Audio timings locked directly to existing Gemini Charon narration clips:
 *   vo_1_trim.wav (4.16s) · vo_2_trim.wav (4.03s) · vo_3_trim.wav (3.94s) · vo_4_trim.wav (3.42s)
 */
export const NAJDA_EPISODE: MinBaytaynEpisode = {
  id: 'minbaytayn-najda',
  seriesName: 'من بيتين',
  episodeLabel: 'القصيدة الأولى',
  kickerLabel: 'لغزٌ شعري',
  verses: {
    verse1a: 'ومطلوبةٌ عند ضيق الفتى',
    verse1b: 'ينادي بها من أضاع السبيل',
    verse2a: 'وفي جوفها قد ثوى هادئاً',
    verse2b: 'أبو الحظّ ينتظر المستحيل',
  },
  coverHook: '«ومطلوبةٌ عند ضيق الفتى…»',
  coverPrompt: 'مَن الذي يسكن جوفها بهدوءٍ ينتظر المستحيل؟',
  interactionQuestion: 'ما هي؟',
  interactionCta: 'اكتب إجابتك في التعليقات',
  answer: {
    displayWord: 'نجدة',
    before: 'ن',
    core: 'جَدّ',
    after: 'ة',
    headline: 'في جوفها: «الجَدّ» أبو الحظّ',
    explanation:
      'نُنادي بها عند الضيق وطلب العون، وفي جوف حروفها يسكن بهدوءٍ «الجَدّ» — أي البَخْت والحَظّ.',
    closingQuestion: 'هل عرفت الإجابة قبل أن تراها؟',
  },
  masterAudioPath: 'audio/minbaytayn/najda_ep01_master.wav',
  voCues: [
    { id: 'vo1', file: 'audio/camel-poem/vo_1_trim.wav', startSec: 3.05, durationSec: 4.16 },
    { id: 'vo2', file: 'audio/camel-poem/vo_2_trim.wav', startSec: 7.60, durationSec: 4.03 },
    { id: 'vo3', file: 'audio/camel-poem/vo_3_trim.wav', startSec: 12.25, durationSec: 3.94 },
    { id: 'vo4', file: 'audio/camel-poem/vo_4_trim.wav', startSec: 16.65, durationSec: 3.42 },
  ],
  timing: {
    durationSec: 28.6, // 858 frames @ 30fps
    opening: { start: 0.0, end: 3.0 },
    verse1: { start: 2.65, end: 12.25, line1At: 3.05, line2At: 7.6 },
    verse2: { start: 11.85, end: 21.05, line1At: 12.25, line2At: 16.65 },
    reflection: { start: 20.65, end: 23.15 },
    interaction: { start: 22.75, end: 26.95 },
    closing: { start: 26.55, end: 28.6 },
  },
};
