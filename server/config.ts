import { GoogleGenAI } from '@google/genai';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

export const execFileAsync = promisify(execFile);

export const APP_ROOT = process.cwd();
export const SKILLS_DIR = path.resolve(APP_ROOT, '.agents/skills');
export const PUBLIC_DIR = path.resolve(APP_ROOT, 'public');
export const RENDERS_DIR = path.resolve(PUBLIC_DIR, 'renders');
export const PROJECTS_DIR = path.resolve(APP_ROOT, 'data/projects');
export const COMPOSITIONS_DIR = path.resolve(PUBLIC_DIR, 'compositions');
export const AUDIO_DIR = path.resolve(PUBLIC_DIR, 'audio');
export const ARABIC_TESTS_DIR = path.resolve(RENDERS_DIR, 'arabic-tests');

for (const dir of [SKILLS_DIR, PUBLIC_DIR, RENDERS_DIR, PROJECTS_DIR, COMPOSITIONS_DIR, AUDIO_DIR, ARABIC_TESTS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

export function resolveInside(baseDir: string, relativePath: string): string {
  const cleaned = relativePath.replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, cleaned);
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) {
    throw new Error(`Path escapes allowed directory: ${relativePath}`);
  }
  return resolved;
}

export function resolveAssetPath(assetUrl: string): string {
  if (!assetUrl || typeof assetUrl !== 'string') {
    throw new Error('Missing asset path');
  }
  if (assetUrl.startsWith('http://') || assetUrl.startsWith('https://') || assetUrl.startsWith('data:')) {
    throw new Error('Remote or data URI asset paths are not permitted for direct server rendering');
  }
  const normalized = assetUrl.replace(/^\/+/, '');
  const allowedRoots = [
    path.resolve(APP_ROOT, 'src/assets'),
    path.resolve(APP_ROOT, 'public'),
    path.resolve(APP_ROOT, 'dist/src/assets'),
  ];
  const candidate = path.resolve(APP_ROOT, normalized);
  const isAllowed = allowedRoots.some((root) => candidate.startsWith(root + path.sep));
  if (!isAllowed || !fs.existsSync(candidate)) {
    throw new Error(`Asset not found or outside allowed directories: ${assetUrl}`);
  }
  return candidate;
}

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS & audio transcription
export const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    timeout: 120_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
}
