import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_DIR } from '../config.ts';
import { buildCamelPoemMasterAudio } from './camelPoemAudio.ts';

export async function ensurePoemAudio(): Promise<string> {
  const target = path.join(AUDIO_DIR, 'camel-poem', 'master_audio.wav');
  if (fs.existsSync(target) && fs.statSync(target).size > 100_000) {
    return target;
  }
  return buildCamelPoemMasterAudio();
}

export async function buildCamelPoemAudioIfNeeded(): Promise<string> {
  return ensurePoemAudio();
}
