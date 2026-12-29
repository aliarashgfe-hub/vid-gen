import fs from 'node:fs';
import path from 'node:path';
import type {
  ArabicDialect,
  CreativeConcept,
  MotionSpec,
  ProjectBrief,
  ScriptPackage,
  StoryboardScene,
  VisualDirection,
  VoiceoverAsset,
} from '../src/shared/types.ts';
import { AUDIO_DIR, ai, audioAi, execFileAsync, isGeminiConfigured } from './config.ts';
import { DEFAULT_SCENE_IMAGES } from './sampleProject.ts';
import { getDirectorSkillGrounding } from './skillsRegistry.ts';

const DIALECT_INSTRUCTIONS: Record<ArabicDialect, string> = {
  iraqi:
    'Write natural, elevated Iraqi Arabic (Baghdadi prestige advertising register — warm, authentic, memorable, zero awkward slang or Egyptian/Gulf drift).',
  msa: 'Write refined Modern Standard Arabic (الفصحى الإعلانية المعاصرة — poetic, crisp, cinematic, zero stiff translation tone).',
  gulf: 'Write authentic, tasteful Gulf Arabic suited to premium GCC brand films.',
  levantine: 'Write warm, conversational Levantine Arabic suited to modern lifestyle brand films.',
  egyptian: 'Write natural, witty yet refined Egyptian Arabic with strong rhythmic flow.',
};

export interface GeneratedPipelineBundle {
  concept: CreativeConcept;
  script: ScriptPackage;
  scenes: StoryboardScene[];
  visual: VisualDirection;
  motion: MotionSpec;
}

export async function generateAdvertisingPipeline(
  brief: ProjectBrief,
): Promise<GeneratedPipelineBundle> {
  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  const skillGrounding = getDirectorSkillGrounding();
  const prompt = `You are a world-class international advertising agency team acting as:
A. Creative Director
B. Arabic Scriptwriter (${DIALECT_INSTRUCTIONS[brief.dialect]})
C. Storyboard Director
D. Visual Director
E. Motion Art Director

Follow these installed production skill guidelines strictly:
${skillGrounding}

Campaign Brief:
- Brand (Arabic): ${brief.brandNameAr}
- Brand (English): ${brief.brandNameEn || 'N/A'}
- Product: ${brief.productName}
- Target Audience: ${brief.targetAudience}
- Objective: ${brief.objective}
- Tone Adjectives: ${brief.toneAdjectives}
- Format: ${brief.format} (${brief.fps} fps)
- Target Total Duration: ${brief.totalDurationSec} seconds
- Call to Action: ${brief.callToAction}
- Accent Color: ${brief.accentColor}
- Preferred Arabic Fonts: Title=${brief.arabicTitleFont}, Body=${brief.arabicBodyFont}

Hard quality rules:
1. Create exactly 3 cohesive scenes whose durations sum to roughly ${brief.totalDurationSec + 1} seconds (accounting for 0.5s transitions).
2. Avoid generic AI ad clichés ("أفضل في العالم", "انطلق في رحلة لا تنسى", "جودة عالية وأسعار مناسبة").
3. Every Arabic line must use standard logical-order Unicode and Arabic punctuation (، ؛ ؟).
4. Remember Arabic motion rule: never split Arabic letters for animation; specify word- or line-level reveals only.
5. Output valid JSON strictly matching the requested schema.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    store: false,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          concept: {
            type: 'object',
            properties: {
              conceptTitle: { type: 'string' },
              creativeInsight: { type: 'string' },
              bigIdea: { type: 'string' },
              emotionalArc: { type: 'string' },
              toneMatrixCell: { type: 'string' },
              motionPersonality: { type: 'string', enum: ['Premium', 'Corporate', 'Playful', 'Energetic'] },
              colorGradeNotes: { type: 'string' },
              bannedCliches: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'conceptTitle',
              'creativeInsight',
              'bigIdea',
              'emotionalArc',
              'toneMatrixCell',
              'motionPersonality',
              'colorGradeNotes',
              'bannedCliches',
            ],
          },
          script: {
            type: 'object',
            properties: {
              dialectLabel: { type: 'string' },
              headline: { type: 'string' },
              fullVoiceover: { type: 'string' },
              lines: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    beat: { type: 'string', enum: ['hook', 'story', 'proof', 'cta'] },
                    spokenText: { type: 'string' },
                    onScreenText: { type: 'string' },
                    durationSec: { type: 'number' },
                    deliveryNote: { type: 'string' },
                  },
                  required: ['id', 'beat', 'spokenText', 'onScreenText', 'durationSec', 'deliveryNote'],
                },
              },
            },
            required: ['dialectLabel', 'headline', 'fullVoiceover', 'lines'],
          },
          scenes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                order: { type: 'number' },
                title: { type: 'string' },
                durationSec: { type: 'number' },
                visualDescription: { type: 'string' },
                cameraAngle: { type: 'string' },
                cameraMovement: { type: 'string', enum: ['zoom_in', 'zoom_out', 'pan_left', 'pan_right', 'static'] },
                cameraMovementLabel: { type: 'string' },
                lighting: { type: 'string' },
                composition: { type: 'string' },
                headlineAr: { type: 'string' },
                sublineAr: { type: 'string' },
                voiceoverAr: { type: 'string' },
                transitionOut: { type: 'string', enum: ['fade', 'fadeblack', 'smoothleft', 'smoothright', 'dissolve', 'circleopen'] },
                sfxCue: { type: 'string' },
                scrimOpacity: { type: 'number' },
              },
              required: [
                'id',
                'order',
                'title',
                'durationSec',
                'visualDescription',
                'cameraAngle',
                'cameraMovement',
                'cameraMovementLabel',
                'lighting',
                'composition',
                'headlineAr',
                'sublineAr',
                'voiceoverAr',
                'transitionOut',
                'sfxCue',
                'scrimOpacity',
              ],
            },
          },
          visual: {
            type: 'object',
            properties: {
              primaryColor: { type: 'string' },
              surfaceColor: { type: 'string' },
              accentColor: { type: 'string' },
              inkColor: { type: 'string' },
              contrastGrade: { type: 'string' },
              warmthGrade: { type: 'string' },
              hierarchyRule: { type: 'string' },
            },
            required: [
              'primaryColor',
              'surfaceColor',
              'accentColor',
              'inkColor',
              'contrastGrade',
              'warmthGrade',
              'hierarchyRule',
            ],
          },
          motion: {
            type: 'object',
            properties: {
              personality: { type: 'string', enum: ['Premium', 'Corporate', 'Playful', 'Energetic'] },
              easingIn: { type: 'string' },
              easingOut: { type: 'string' },
              baseUnitSec: { type: 'number' },
              transitionFamily: { type: 'string' },
              staggerWordMs: { type: 'number' },
              holdRuleSec: { type: 'number' },
              arabicAnimationRule: { type: 'string' },
            },
            required: [
              'personality',
              'easingIn',
              'easingOut',
              'baseUnitSec',
              'transitionFamily',
              'staggerWordMs',
              'holdRuleSec',
              'arabicAnimationRule',
            ],
          },
        },
        required: ['concept', 'script', 'scenes', 'visual', 'motion'],
      },
    },
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Model returned empty response while generating production pipeline.');
  }
  const parsed = JSON.parse(text) as Omit<GeneratedPipelineBundle, 'scenes' | 'visual'> & {
    scenes: Array<Omit<StoryboardScene, 'imageUrl'>>;
    visual: Omit<VisualDirection, 'titleFont' | 'bodyFont'>;
  };

  return {
    concept: parsed.concept,
    script: parsed.script,
    scenes: parsed.scenes.map((scene, idx) => ({
      ...scene,
      durationSec: Math.min(8, Math.max(2.5, Number(scene.durationSec) || 4)),
      scrimOpacity: Math.min(0.68, Math.max(0.28, Number(scene.scrimOpacity) || 0.45)),
      imageUrl: DEFAULT_SCENE_IMAGES[idx % DEFAULT_SCENE_IMAGES.length],
    })),
    visual: {
      ...parsed.visual,
      titleFont: brief.arabicTitleFont,
      bodyFont: brief.arabicBodyFont,
    },
    motion: parsed.motion,
  };
}

/**
 * Generates real Arabic voiceover audio via Gemini 3.8 Flash Lite TTS on v1beta.
 * Never fabricates audio — throws explicit errors if API fails.
 */
export async function generateArabicVoiceover(params: {
  projectId: string;
  scriptText: string;
  dialect: ArabicDialect;
  voice?: 'Kore' | 'Charon' | 'Puck' | 'Fenrir' | 'Zephyr';
  style?: string;
}): Promise<VoiceoverAsset> {
  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  const languageMap: Record<ArabicDialect, string> = {
    iraqi: 'ar-IQ',
    msa: 'ar-XA',
    gulf: 'ar-AE',
    levantine: 'ar-LB',
    egyptian: 'ar-EG',
  };

  const voice = params.voice ?? 'Charon';
  const language = languageMap[params.dialect] ?? 'ar-XA';
  const style =
    params.style ??
    'Warm, natural, cinematic commercial narrator with confident pacing and subtle emotional depth';

  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text: params.scriptText,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language,
          voice,
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error(`No audio returned by TTS model (status: ${interaction.status ?? 'unknown'})`);
  }

  const wavBuffer = Buffer.from(audio.data, 'base64');
  const safeId = params.projectId.replace(/[^a-z0-9-]+/gi, '-').slice(0, 40) || 'project';
  const filename = `vo-${safeId}-${Date.now()}.wav`;
  const outPath = path.join(AUDIO_DIR, filename);
  fs.writeFileSync(outPath, wavBuffer);

  let durationSec = 0;
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      outPath,
    ]);
    durationSec = Number(Number(stdout.trim()).toFixed(2));
  } catch {
    durationSec = 0;
  }

  return {
    url: `/audio/${filename}`,
    mimeType: audio.mime_type || 'audio/wav',
    durationSec,
    model: 'gemini-3.8-flash-lite-tts',
    voice,
    language,
    generatedAt: new Date().toISOString(),
  };
}
