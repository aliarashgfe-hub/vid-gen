import fs from 'node:fs';
import path from 'node:path';
import type { SkillEntry } from '../src/shared/types.ts';
import { SKILLS_DIR, resolveInside } from './config.ts';

const SKILL_SOURCES: Record<string, SkillEntry['source']> = {
  hyperframes: 'hyperframes',
  'hyperframes-cli': 'hyperframes',
  'hyperframes-registry': 'hyperframes',
  'media-use': 'hyperframes',
  'style-sampling': 'hyperframes',
  'motion-art-direction': 'motion-skills',
  'animation-principles': 'motion-skills',
  'animated-infographic': 'motion-skills',
  'explainer-video': 'motion-skills',
  'javascript-animation': 'motion-skills',
  'lower-thirds': 'motion-skills',
  'ad-creative-video': 'ad-video-skills',
  'launch-video': 'ad-video-skills',
  'testimonial-video': 'ad-video-skills',
  'kinetic-typography': 'kinetic-typography-skills',
};

function countFilesRecursive(dir: string): number {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += countFilesRecursive(full);
    } else {
      count += 1;
    }
  }
  return count;
}

function parseFrontmatterDescription(skillMd: string): string {
  const fmMatch = skillMd.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!fmMatch) return '';
  const fm = fmMatch[1];
  const single = fm.match(/^description:\s*(.+)$/m);
  if (single && single[1] !== '>' && single[1] !== '|') {
    return single[1].replace(/^["']|["']$/g, '').trim();
  }
  const block = fm.match(/^description:\s*[>|]-?\s*\n((?:[ \t]+.+\n?)+)/m);
  if (block) {
    return block[1].replace(/^[ \t]+/gm, '').replace(/\n+/g, ' ').trim();
  }
  return '';
}

export function listInstalledSkills(): SkillEntry[] {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  const entries: SkillEntry[] = [];

  for (const dirent of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue;
    const skillPath = path.join(SKILLS_DIR, dirent.name);
    const skillMdPath = path.join(skillPath, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) continue;

    const md = fs.readFileSync(skillMdPath, 'utf8');
    const description = parseFrontmatterDescription(md) || `Installed skill package: ${dirent.name}`;
    entries.push({
      name: dirent.name,
      source: SKILL_SOURCES[dirent.name] ?? 'motion-skills',
      description: description.slice(0, 260),
      fileCount: countFilesRecursive(skillPath),
      hasReferences: fs.existsSync(path.join(skillPath, 'references')),
      hasScripts: fs.existsSync(path.join(skillPath, 'scripts')),
      hasTemplates: fs.existsSync(path.join(skillPath, 'templates')),
      path: `.agents/skills/${dirent.name}`,
    });
  }

  return entries.sort((a, b) => a.source.localeCompare(b.source) || a.name.localeCompare(b.name));
}

export function readSkillDetail(skillName: string): {
  skill: SkillEntry;
  content: string;
  references: string[];
  scripts: string[];
} | null {
  if (!/^[a-z0-9-]+$/i.test(skillName)) return null;
  const skillDir = resolveInside(SKILLS_DIR, skillName);
  const mdPath = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(mdPath)) return null;

  const entry = listInstalledSkills().find((s) => s.name === skillName);
  if (!entry) return null;

  const refsDir = path.join(skillDir, 'references');
  const scriptsDir = path.join(skillDir, 'scripts');

  const references = fs.existsSync(refsDir)
    ? fs.readdirSync(refsDir).filter((f) => f.endsWith('.md')).slice(0, 20)
    : [];
  const scripts = fs.existsSync(scriptsDir)
    ? fs.readdirSync(scriptsDir).slice(0, 20)
    : [];

  return {
    skill: entry,
    content: fs.readFileSync(mdPath, 'utf8').slice(0, 14000),
    references,
    scripts,
  };
}

/**
 * Loads concise, grounded excerpts from the installed HyperFrames and motion-design skills
 * so the AI Creative, Script, Storyboard, and Visual Directors actually follow them.
 */
export function getDirectorSkillGrounding(): string {
  const names = ['motion-art-direction', 'ad-creative-video', 'kinetic-typography'];
  const snippets: string[] = [];
  for (const name of names) {
    const mdPath = path.join(SKILLS_DIR, name, 'SKILL.md');
    if (fs.existsSync(mdPath)) {
      const content = fs.readFileSync(mdPath, 'utf8').replace(/^---[\s\S]*?---\s*/, '');
      snippets.push(`[Skill: ${name}]\n${content.slice(0, 900)}`);
    }
  }
  snippets.push(
    `[Arabic Motion Safety Rule from hyperframes/references/motion.md]\nNever animate Arabic, Persian, or Urdu per-letter because letters join only inside one element. Always split by word or animate the whole line with subtle opacity/blur/translate settles.`,
  );
  return snippets.join('\n\n');
}
