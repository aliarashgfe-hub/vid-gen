export type VideoFormat = '9:16' | '16:9' | '1:1' | '4:5';
export type ArabicDialect = 'iraqi' | 'msa' | 'gulf' | 'levantine' | 'egyptian';
export type ExportQuality = 'draft' | 'standard' | 'master';
export type ArabicFontFamily = 'Noto Kufi Arabic' | 'Noto Sans Arabic' | 'Noto Naskh Arabic';
export type TransitionType = 'fade' | 'fadeblack' | 'smoothleft' | 'smoothright' | 'dissolve' | 'circleopen';
export type CameraMotionType = 'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right' | 'static';
export type MotionPersonality = 'Premium' | 'Corporate' | 'Playful' | 'Energetic';

export interface FormatSpec {
  id: VideoFormat;
  label: string;
  useCase: string;
  width: number;
  height: number;
  captionMarginV: number;
  titleMarginV: number;
  titleSize: number;
  subtitleSize: number;
  brandSize: number;
}

export const FORMAT_SPECS: Record<VideoFormat, FormatSpec> = {
  '9:16': {
    id: '9:16',
    label: '9:16 Vertical',
    useCase: 'Reels, TikTok, Shorts',
    width: 1080,
    height: 1920,
    captionMarginV: 420,
    titleMarginV: 720,
    titleSize: 74,
    subtitleSize: 44,
    brandSize: 34,
  },
  '16:9': {
    id: '16:9',
    label: '16:9 Cinematic',
    useCase: 'YouTube, Broadcast, Web Hero',
    width: 1920,
    height: 1080,
    captionMarginV: 110,
    titleMarginV: 360,
    titleSize: 78,
    subtitleSize: 42,
    brandSize: 30,
  },
  '1:1': {
    id: '1:1',
    label: '1:1 Square',
    useCase: 'Instagram & LinkedIn Feed',
    width: 1080,
    height: 1080,
    captionMarginV: 140,
    titleMarginV: 380,
    titleSize: 66,
    subtitleSize: 38,
    brandSize: 28,
  },
  '4:5': {
    id: '4:5',
    label: '4:5 Social',
    useCase: 'Instagram & Meta Portrait',
    width: 1080,
    height: 1350,
    captionMarginV: 180,
    titleMarginV: 480,
    titleSize: 68,
    subtitleSize: 40,
    brandSize: 30,
  },
};

export interface ProjectBrief {
  brandNameAr: string;
  brandNameEn: string;
  productName: string;
  targetAudience: string;
  objective: string;
  dialect: ArabicDialect;
  toneAdjectives: string;
  format: VideoFormat;
  fps: 24 | 30 | 60;
  quality: ExportQuality;
  totalDurationSec: number;
  callToAction: string;
  accentColor: string;
  arabicTitleFont: ArabicFontFamily;
  arabicBodyFont: ArabicFontFamily;
  enableVoiceover: boolean;
  enableMusicBed: boolean;
  enableWordCaptions: boolean;
}

export interface CreativeConcept {
  conceptTitle: string;
  creativeInsight: string;
  bigIdea: string;
  emotionalArc: string;
  toneMatrixCell: string;
  motionPersonality: MotionPersonality;
  colorGradeNotes: string;
  bannedCliches: string[];
}

export interface ScriptLine {
  id: string;
  beat: 'hook' | 'story' | 'proof' | 'cta';
  spokenText: string;
  onScreenText: string;
  durationSec: number;
  deliveryNote: string;
}

export interface ScriptPackage {
  dialectLabel: string;
  headline: string;
  fullVoiceover: string;
  lines: ScriptLine[];
}

export interface StoryboardScene {
  id: string;
  order: number;
  title: string;
  durationSec: number;
  visualDescription: string;
  cameraAngle: string;
  cameraMovement: CameraMotionType;
  cameraMovementLabel: string;
  lighting: string;
  composition: string;
  headlineAr: string;
  sublineAr: string;
  voiceoverAr: string;
  transitionOut: TransitionType;
  sfxCue: string;
  imageUrl: string;
  scrimOpacity: number;
}

export interface VisualDirection {
  primaryColor: string;
  surfaceColor: string;
  accentColor: string;
  inkColor: string;
  titleFont: ArabicFontFamily;
  bodyFont: ArabicFontFamily;
  contrastGrade: string;
  warmthGrade: string;
  hierarchyRule: string;
}

export interface MotionSpec {
  personality: MotionPersonality;
  easingIn: string;
  easingOut: string;
  baseUnitSec: number;
  transitionFamily: string;
  staggerWordMs: number;
  holdRuleSec: number;
  arabicAnimationRule: string;
}

export interface VoiceoverAsset {
  url: string;
  mimeType: string;
  durationSec: number;
  model: string;
  voice: string;
  language: string;
  generatedAt: string;
}

export interface ProductionProject {
  id: string;
  updatedAt: string;
  brief: ProjectBrief;
  concept: CreativeConcept;
  script: ScriptPackage;
  scenes: StoryboardScene[];
  visual: VisualDirection;
  motion: MotionSpec;
  voiceover?: VoiceoverAsset;
  hyperframesDir?: string;
  lastRenderJobId?: string;
}

export interface ArabicValidationIssue {
  severity: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  suggestion: string;
}

export interface ArabicValidationResult {
  input: string;
  formattedAss: string;
  hasArabic: boolean;
  hasLatin: boolean;
  hasDigits: boolean;
  isMixedBidi: boolean;
  normalizedPunctuation: string;
  wordCount: number;
  safeAnimationMode: 'word_or_line_only' | 'char_or_word';
  passed: boolean;
  issues: ArabicValidationIssue[];
}

export interface ArabicTestCaseResult {
  id: string;
  label: string;
  input: string;
  formattedAss: string;
  passed: boolean;
  imageUrl?: string;
  validation: ArabicValidationResult;
  engineLog: string;
}

export interface QAProbeMetrics {
  width: number;
  height: number;
  aspectRatio: string;
  fps: number;
  durationSec: number;
  videoCodec: string;
  audioCodec: string | null;
  audioSampleRate: number | null;
  audioChannels: number | null;
  fileSizeBytes: number;
  bitrateKbps: number;
}

export interface QACheckItem {
  id: string;
  category: 'arabic' | 'video' | 'audio' | 'continuity' | 'subtitles';
  label: string;
  status: 'pass' | 'warning' | 'fail';
  detail: string;
}

export interface QAReport {
  checkedAt: string;
  overallStatus: 'pass' | 'warning' | 'fail';
  metrics: QAProbeMetrics;
  checks: QACheckItem[];
  contactSheetUrl?: string;
  frameUrls: Array<{ label: string; timeSec: number; url: string }>;
}

export interface RenderJob {
  id: string;
  projectId: string;
  projectTitle: string;
  status: 'queued' | 'preparing' | 'rendering_scenes' | 'mixing_audio' | 'burning_arabic' | 'probing_qa' | 'completed' | 'failed';
  progress: number;
  currentStep: string;
  format: VideoFormat;
  fps: number;
  quality: ExportQuality;
  createdAt: string;
  updatedAt: string;
  durationSec: number;
  outputUrl?: string;
  assSubtitleUrl?: string;
  hyperframesIndexUrl?: string;
  error?: string;
  logs: string[];
  qa?: QAReport;
  engine: 'ffmpeg_harfbuzz_libass' | 'hyperframes_webgl' | 'remotion';
}

export interface SkillEntry {
  name: string;
  source: 'hyperframes' | 'motion-skills' | 'ad-video-skills' | 'kinetic-typography-skills';
  description: string;
  fileCount: number;
  hasReferences: boolean;
  hasScripts: boolean;
  hasTemplates: boolean;
  path: string;
}

export interface SystemHealth {
  ffmpegAvailable: boolean;
  ffmpegVersion: string;
  ffprobeAvailable: boolean;
  harfbuzzEnabled: boolean;
  fribidiEnabled: boolean;
  libassEnabled: boolean;
  arabicFonts: string[];
  geminiConfigured: boolean;
  hyperframesCliCached: boolean;
  skillsCount: number;
  gitConnected: boolean;
  browserBinaryFound: boolean;
}
