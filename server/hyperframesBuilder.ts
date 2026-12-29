import fs from 'node:fs';
import path from 'node:path';
import { FORMAT_SPECS, type ProductionProject } from '../src/shared/types.ts';
import { COMPOSITIONS_DIR, execFileAsync, resolveAssetPath, resolveInside } from './config.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeId(raw: string): string {
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'project';
}

export interface HyperFramesBuildResult {
  projectDir: string;
  indexUrl: string;
  indexHtml: string;
  specMd: string;
  sceneFiles: Array<{ id: string; filename: string; content: string }>;
  totalDurationSec: number;
}

/**
 * Emits a real HyperFrames composition project adhering to .agents/skills/hyperframes/SKILL.md
 * and references/format.md + references/motion.md (including strict Arabic RTL word/line animation safety).
 */
export function buildHyperFramesProject(project: ProductionProject): HyperFramesBuildResult {
  const format = FORMAT_SPECS[project.brief.format];
  const folderId = sanitizeId(project.id);
  const projectDir = resolveInside(COMPOSITIONS_DIR, folderId);
  const scenesDir = path.join(projectDir, 'compositions');
  const assetsDir = path.join(projectDir, 'assets');
  fs.mkdirSync(scenesDir, { recursive: true });
  fs.mkdirSync(assetsDir, { recursive: true });

  const transitionOverlap = 0.5;
  let cursor = 0;

  const sceneEntries = project.scenes.map((scene, idx) => {
    const start = Number(cursor.toFixed(2));
    const dur = Number(scene.durationSec.toFixed(2));
    cursor += dur - (idx < project.scenes.length - 1 ? transitionOverlap : 0);

    // Copy real asset file into composition assets/ so relative paths satisfy HyperFrames Contract #10
    let localAssetRel = '';
    try {
      const srcPath = resolveAssetPath(scene.imageUrl);
      const ext = path.extname(srcPath) || '.jpg';
      const destName = `scene-${String(idx + 1).padStart(2, '0')}${ext}`;
      fs.copyFileSync(srcPath, path.join(assetsDir, destName));
      localAssetRel = `assets/${destName}`;
    } catch {
      localAssetRel = '';
    }

    const compId = `scene-${String(idx + 1).padStart(2, '0')}`;
    const filename = `compositions/${compId}.html`;
    const isLast = idx === project.scenes.length - 1;
    const headlineWords = scene.headlineAr.trim().split(/\s+/).filter(Boolean);

    // Arabic-safe rule from hyperframes/references/motion.md: never split Arabic into letters.
    const wordSpans = headlineWords
      .map(
        (w, wi) =>
          `<span class="hf-word" id="${compId}-w-${wi}" style="display:inline-block;margin-inline-start:0.2em;">${escapeHtml(w)}</span>`,
      )
      .join('');

    const kenBurnsFrom =
      scene.cameraMovement === 'zoom_out'
        ? '{ scale: 1.09, x: 0 }'
        : scene.cameraMovement === 'pan_left'
          ? '{ scale: 1.07, x: 24 }'
          : scene.cameraMovement === 'pan_right'
            ? '{ scale: 1.07, x: -24 }'
            : '{ scale: 1.0, x: 0 }';

    const kenBurnsTo =
      scene.cameraMovement === 'zoom_out'
        ? '{ scale: 1.0, x: 0 }'
        : scene.cameraMovement === 'pan_left'
          ? '{ scale: 1.07, x: -24 }'
          : scene.cameraMovement === 'pan_right'
            ? '{ scale: 1.07, x: 24 }'
            : scene.cameraMovement === 'static'
              ? '{ scale: 1.02, x: 0 }'
              : '{ scale: 1.08, x: 0 }';

    const sceneHtml = `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: ${escapeHtml(project.visual.primaryColor)};
      color: ${escapeHtml(project.visual.inkColor)};
      font-family: '${escapeHtml(project.visual.bodyFont)}', 'Noto Sans Arabic', sans-serif;
      direction: rtl;
    }
    #${compId}-media-wrap {
      position: absolute;
      inset: 0;
      transform-origin: center center;
    }
    #${compId}-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    #${compId}-scrim {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(11,13,16,0.55) 0%, rgba(11,13,16,${scene.scrimOpacity}) 48%, rgba(11,13,16,0.82) 100%);
    }
    #${compId}-copy {
      position: absolute;
      inset-inline: 8%;
      top: ${format.id === '9:16' ? '38%' : '36%'};
      text-align: center;
      z-index: 3;
    }
    #${compId}-headline {
      margin: 0;
      font-family: '${escapeHtml(project.visual.titleFont)}', 'Noto Kufi Arabic', sans-serif;
      font-size: ${format.titleSize}px;
      font-weight: 700;
      line-height: 1.32;
      color: ${escapeHtml(project.visual.inkColor)};
      text-wrap: balance;
    }
    #${compId}-subline {
      margin: 22px auto 0;
      font-size: ${format.subtitleSize}px;
      font-weight: 400;
      color: #D8D3C9;
      max-width: 82%;
    }
    #${compId}-cta {
      position: absolute;
      inset-inline: 10%;
      bottom: ${format.id === '9:16' ? '26%' : '18%'};
      text-align: center;
      font-family: '${escapeHtml(project.visual.titleFont)}', 'Noto Kufi Arabic', sans-serif;
      font-size: ${Math.round(format.subtitleSize * 1.05)}px;
      font-weight: 700;
      color: ${escapeHtml(project.visual.accentColor)};
      z-index: 4;
    }
  </style>
  <div id="root" data-composition-id="${compId}" data-width="${format.width}" data-height="${format.height}" dir="rtl">
    <div id="${compId}-media-wrap" class="clip" data-start="0" data-duration="${dur}">
      ${localAssetRel ? `<img id="${compId}-img" src="${localAssetRel}" alt="${escapeHtml(scene.title)}" />` : ''}
    </div>
    <div id="${compId}-scrim"></div>
    <div id="${compId}-copy" class="clip" data-start="0.15" data-duration="${Math.max(0.6, dur - 0.25)}">
      <h1 id="${compId}-headline" dir="rtl">${wordSpans}</h1>
      <p id="${compId}-subline" dir="rtl">${escapeHtml(scene.sublineAr)}</p>
    </div>
    ${isLast && project.brief.callToAction ? `<div id="${compId}-cta" class="clip" data-start="0.6" data-duration="${Math.max(0.6, dur - 0.7)}" dir="rtl">${escapeHtml(project.brief.callToAction)}</div>` : ''}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    // Continuous camera movement on wrapper (compositor-only transforms)
    tl.fromTo("#${compId}-media-wrap", ${kenBurnsFrom}, { ...${kenBurnsTo}, duration: ${dur}, ease: "power1.inOut" }, 0);
    // Arabic-safe word-level entrance (never per-character split)
    tl.fromTo("#${compId}-headline .hf-word",
      { opacity: 0, filter: "blur(6px)", y: 10 },
      { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.36, stagger: ${(project.motion.staggerWordMs / 1000).toFixed(2)}, ease: "${project.motion.easingOut}" },
      0.22
    );
    tl.fromTo("#${compId}-subline",
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.42, ease: "${project.motion.easingOut}" },
      0.48
    );
    ${
      isLast && project.brief.callToAction
        ? `tl.fromTo("#${compId}-cta", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.42, ease: "${project.motion.easingOut}" }, 0.7);`
        : ''
    }
    // Clean exit before clip end
    tl.to("#${compId}-copy", { opacity: 0, filter: "blur(4px)", duration: 0.22, ease: "${project.motion.easingIn}" }, ${Math.max(0.8, dur - 0.35).toFixed(2)});
    window.__timelines["${compId}"] = tl;
  </script>
</template>
`;

    fs.writeFileSync(path.join(projectDir, filename), sceneHtml, 'utf8');
    return { compId, filename, start, dur, content: sceneHtml };
  });

  const totalDurationSec = Number(Math.max(3, cursor).toFixed(2));
  const variablesJson = JSON.stringify([
    { id: 'brandAr', type: 'string', label: 'Brand (AR)', default: project.brief.brandNameAr },
    { id: 'brandEn', type: 'string', label: 'Brand (EN)', default: project.brief.brandNameEn },
    { id: 'cta', type: 'string', label: 'Call to Action', default: project.brief.callToAction },
    { id: 'accent', type: 'color', label: 'Accent', default: project.brief.accentColor },
  ]);

  const hostTags = sceneEntries
    .map(
      (s) => `      <div
        id="${s.compId}"
        data-composition-id="${s.compId}"
        data-composition-src="${s.filename}"
        data-start="${s.start}"
        data-duration="${s.dur}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="${format.width}"
        data-height="${format.height}"
      ></div>`,
    )
    .join('\n');

  const indexHtml = `<!doctype html>
<html lang="ar" dir="rtl" data-composition-variables='${escapeHtml(variablesJson)}'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(project.brief.brandNameAr)} — HyperFrames Composition</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;700&display=swap" rel="stylesheet" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>
    <style>
      html, body {
        margin: 0;
        padding: 0;
        background: ${escapeHtml(project.visual.primaryColor)};
        overflow: hidden;
      }
      #root {
        position: relative;
        width: ${format.width}px;
        height: ${format.height}px;
        overflow: hidden;
        background: ${escapeHtml(project.visual.primaryColor)};
      }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="${totalDurationSec}"
      data-width="${format.width}"
      data-height="${format.height}"
    >
${hostTags}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;

  fs.writeFileSync(path.join(projectDir, 'index.html'), indexHtml, 'utf8');

  const specMd = `# ${project.brief.brandNameAr} (${project.brief.brandNameEn}) — Production SPEC

- **Format**: ${format.id} (${format.width}×${format.height} @ ${project.brief.fps} fps)
- **Duration**: ${totalDurationSec}s
- **Dialect**: ${project.script.dialectLabel}
- **Concept**: ${project.concept.conceptTitle}
- **Tone Matrix Cell**: ${project.concept.toneMatrixCell}
- **Motion Personality**: ${project.motion.personality}
- **Easing**: In \`${project.motion.easingIn}\` / Out \`${project.motion.easingOut}\`
- **Transition Family**: ${project.motion.transitionFamily}
- **Arabic Typography**: Title \`${project.visual.titleFont}\` · Body \`${project.visual.bodyFont}\`
- **Arabic Motion Rule**: Word- or line-level reveals only (never per-character splitting).

## Scenes
${project.scenes
  .map(
    (s) =>
      `### ${String(s.order).padStart(2, '0')}. ${s.title} (${s.durationSec}s)
- Camera: ${s.cameraAngle} · ${s.cameraMovementLabel}
- Lighting: ${s.lighting}
- Headline: ${s.headlineAr}
- Voiceover: ${s.voiceoverAr}
- Transition Out: ${s.transitionOut}
`,
  )
  .join('\n')}
`;
  fs.writeFileSync(path.join(projectDir, 'SPEC.md'), specMd, 'utf8');

  return {
    projectDir,
    indexUrl: `/compositions/${folderId}/index.html`,
    indexHtml,
    specMd,
    sceneFiles: sceneEntries.map((s) => ({ id: s.compId, filename: s.filename, content: s.content })),
    totalDurationSec,
  };
}

export async function runHyperFramesCheck(projectDir: string): Promise<{
  ok: boolean;
  output: string;
}> {
  try {
    const { stdout, stderr } = await execFileAsync(
      'npx',
      ['-y', 'hyperframes@0.10.81', 'check', '--json'],
      { cwd: projectDir, timeout: 45_000 },
    );
    return { ok: true, output: stdout || stderr };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, output: message.slice(0, 2000) };
  }
}
