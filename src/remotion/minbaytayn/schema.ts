export interface MinBaytaynTiming {
  durationSec: number;
  opening: { start: number; end: number };
  verse1: { start: number; end: number; line1At: number; line2At: number };
  verse2: { start: number; end: number; line1At: number; line2At: number };
  reflection: { start: number; end: number };
  interaction: { start: number; end: number };
  closing: { start: number; end: number };
}

export interface MinBaytaynAudioCue {
  id: 'vo1' | 'vo2' | 'vo3' | 'vo4';
  file: string; // Relative to public/
  startSec: number;
  durationSec: number;
}

export interface MinBaytaynAnswerBreakdown {
  /** Single solid unsplit display word (keeps Arabic ligature dots intact) */
  displayWord: string;
  before: string;
  core: string;
  after: string;
  headline: string;
  explanation: string;
  closingQuestion: string;
}

export interface MinBaytaynEpisode {
  id: string;
  seriesName: string;
  episodeLabel: string;
  kickerLabel: string;
  verses: {
    verse1a: string;
    verse1b: string;
    verse2a: string;
    verse2b: string;
  };
  coverHook: string;
  coverPrompt: string;
  interactionQuestion: string;
  interactionCta: string;
  answer: MinBaytaynAnswerBreakdown;
  masterAudioPath: string; // Relative to public/
  voCues: MinBaytaynAudioCue[];
  timing: MinBaytaynTiming;
}
