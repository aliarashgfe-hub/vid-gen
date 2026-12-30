import fs from 'node:fs';
import path from 'node:path';
import { COMPOSITIONS_DIR, PUBLIC_DIR, resolveInside } from '../config.ts';

export interface VoxBuildResult {
  id: string;
  projectDir: string;
  indexUrl: string;
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  sceneCount: number;
  fontFamily: string;
}

/**
 * Builds the 18.4s fast-paced 9:16 (1080x1920) VOX Editorial Explainer version of:
 * "أبو الحظّ" — featuring matte archival newsprint texture, halftone screens,
 * crisp ink cutouts with hard offset paper shadows, highlighter yellow swipes,
 * topographic cartography, technical diagrams, official Saudi Ministry of Culture
 * "The Year of the Camel" (خط عام الإبل) OpenType font, and STRICTLY STATIC
 * ZERO-ANIMATION typography across all 12 rapid-fire editorial beats.
 */
export function buildVoxPoemComposition(demoId = 'vox-camel-poem'): VoxBuildResult {
  const width = 1080;
  const height = 1920;
  const fps = 30;
  const durationSec = 18.4;

  const id = demoId.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  const projectDir = resolveInside(COMPOSITIONS_DIR, id);
  const assetsDir = path.join(projectDir, 'assets');
  const fontsDir = path.join(assetsDir, 'fonts');
  const vendorDir = path.join(assetsDir, 'vendor');
  fs.mkdirSync(fontsDir, { recursive: true });
  fs.mkdirSync(vendorDir, { recursive: true });

  // Copy GSAP + ALL 5 official Saudi Ministry of Culture Year of the Camel OpenType weights
  const gsapSrc = path.join(PUBLIC_DIR, 'vendor', 'gsap.min.js');
  if (fs.existsSync(gsapSrc)) fs.copyFileSync(gsapSrc, path.join(vendorDir, 'gsap.min.js'));

  const fontSrcDir = path.join(PUBLIC_DIR, 'vendor', 'fonts');
  for (const wf of [
    'theyearofthecamel-light.otf',
    'theyearofthecamel-regular.otf',
    'theyearofthecamel-medium.otf',
    'theyearofthecamel-bold.otf',
    'theyearofthecamel-extrabold.otf',
  ]) {
    const src = path.join(fontSrcDir, wf);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(fontsDir, wf));
  }

  // Beat 02 — millimeter ruler ticks on inner edges of closing compression blocks
  const rulerTicks = Array.from({ length: 24 }, (_, i) => {
    const y = 260 + i * 54;
    const w = i % 4 === 0 ? 44 : 20;
    return `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#F5D200" stroke-width="${i % 4 === 0 ? 3.5 : 2}" opacity="0.85" />`;
  }).join('');

  // Beat 03 — 28 crisp editorial oscilloscope audio bars
  const oscBars = Array.from({ length: 28 }, (_, i) => {
    const x = 152 + i * 28.5;
    return `<rect class="osc-bar" data-i="${i}" x="${x.toFixed(1)}" y="860" width="16" height="40" rx="2" fill="${i % 5 === 0 ? '#D93829' : '#12151B'}" />`;
  }).join('');

  // Beat 03 — concentric radar rings centered at (0,0) inside translate(540,880)
  const radarRings = Array.from({ length: 8 }, (_, i) => {
    return `<circle class="radar-ring" cx="0" cy="0" r="90" fill="none" stroke="${i % 2 === 0 ? '#12151B' : '#D93829'}" stroke-width="${i % 2 === 0 ? 2.5 : 3}" stroke-dasharray="${i % 2 === 0 ? 'none' : '12 10'}" opacity="0" />`;
  }).join('');

  // Beat 04 — clean cartographic street grid
  const mapGridV = Array.from({ length: 9 }, (_, i) => {
    const x = 108 * (i + 1);
    return `<line x1="${x}" y1="220" x2="${x}" y2="1460" stroke="#174B5A" stroke-width="1.5" opacity="0.18" />`;
  }).join('');
  const mapGridH = Array.from({ length: 11 }, (_, i) => {
    const y = 220 + i * 124;
    return `<line x1="60" y1="${y}" x2="1020" y2="${y}" stroke="#174B5A" stroke-width="1.5" opacity="0.18" />`;
  }).join('');

  // Beat 08 — 7 rising editorial step bars (VOX chart aesthetic)
  const stepBars = Array.from({ length: 7 }, (_, i) => {
    const x = 92 + i * 130;
    const h = 210 + i * 112;
    const y = 1430 - h;
    const fill = i === 6 ? '#D93829' : i % 2 === 0 ? '#12151B' : '#174B5A';
    return `
      <g class="step-bar-wrap" data-i="${i}">
        <rect x="${x + 12}" y="${y + 12}" width="104" height="${h}" fill="#12151B" opacity="0.12" />
        <rect class="step-bar-rect" x="${x}" y="${y}" width="104" height="${h}" fill="${fill}" />
        <rect x="${x}" y="${y}" width="104" height="12" fill="#F5D200" />
      </g>
    `;
  }).join('');

  // Beat 10 — 12 precision chronometer ticks around hourglass
  const dialTicks = Array.from({ length: 12 }, (_, i) => {
    const ang = ((i * 30 - 90) * Math.PI) / 180;
    const x1 = (Math.cos(ang) * 320).toFixed(1);
    const y1 = (Math.sin(ang) * 320).toFixed(1);
    const r = i % 3 === 0 ? 352 : 338;
    const x2 = (Math.cos(ang) * r).toFixed(1);
    const y2 = (Math.sin(ang) * r).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#12151B" stroke-width="${i % 3 === 0 ? 7 : 3}" stroke-linecap="square" />`;
  }).join('');

  // Beat 11 — 16 sharp geometric sunburst wedges centered at (0,0) inside translate(540,1040)
  const summitWedges = Array.from({ length: 16 }, (_, i) => {
    const a1 = (i * 22.5 * Math.PI) / 180;
    const a2 = ((i * 22.5 + 11.25) * Math.PI) / 180;
    const R = 1650;
    const x1 = (Math.cos(a1) * R).toFixed(1);
    const y1 = (Math.sin(a1) * R).toFixed(1);
    const x2 = (Math.cos(a2) * R).toFixed(1);
    const y2 = (Math.sin(a2) * R).toFixed(1);
    return `<polygon points="0,0 ${x1},${y1} ${x2},${y2}" fill="#F5D200" opacity="0.52" />`;
  }).join('');

  // Shared corner registration crosshairs SVG overlay (authentic print/VOX framing)
  const voxFrameMarks = `
    <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:55;">
      <g stroke="currentColor" stroke-width="2" opacity="0.28">
        <line x1="56" y1="76" x2="96" y2="76" /><line x1="76" y1="56" x2="76" y2="96" />
        <line x1="984" y1="76" x2="1024" y2="76" /><line x1="1004" y1="56" x2="1004" y2="96" />
        <line x1="56" y1="1844" x2="96" y2="1844" /><line x1="76" y1="1824" x2="76" y2="1864" />
        <line x1="984" y1="1844" x2="1024" y2="1844" /><line x1="1004" y1="1824" x2="1004" y2="1864" />
        <line x1="76" y1="138" x2="1004" y2="138" stroke-dasharray="6 10" opacity="0.45" />
      </g>
    </svg>
  `;

  // Top editorial bar helper (100% STATIC text — zero animation!)
  const topTag = (num: string, label: string, dark = false) => `
    <div class="vox-topbar" style="color:${dark ? '#F2EFE9' : '#12151B'};">
      <span class="vox-index" style="background:${dark ? '#F5D200' : '#12151B'};color:${dark ? '#12151B' : '#F2EFE9'};">${num}</span>
      <span class="vox-tag-title">${label}</span>
    </div>
  `;

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>أبو الحظّ — VOX Editorial Edition</title>
    <style>
      @font-face {
        font-family: 'The Year of the Camel';
        src: url('assets/fonts/theyearofthecamel-light.otf') format('opentype');
        font-weight: 300;
        font-display: block;
      }
      @font-face {
        font-family: 'The Year of the Camel';
        src: url('assets/fonts/theyearofthecamel-regular.otf') format('opentype');
        font-weight: 400;
        font-display: block;
      }
      @font-face {
        font-family: 'The Year of the Camel';
        src: url('assets/fonts/theyearofthecamel-medium.otf') format('opentype');
        font-weight: 500;
        font-display: block;
      }
      @font-face {
        font-family: 'The Year of the Camel';
        src: url('assets/fonts/theyearofthecamel-bold.otf') format('opentype');
        font-weight: 700;
        font-display: block;
      }
      @font-face {
        font-family: 'The Year of the Camel';
        src: url('assets/fonts/theyearofthecamel-extrabold.otf') format('opentype');
        font-weight: 800;
        font-display: block;
      }

      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: #F2EFE9;
        font-family: 'The Year of the Camel', sans-serif;
      }

      #root {
        position: relative;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: #F2EFE9;
      }

      /* Hard instant beat switching — NO text fading, NO text sliding! */
      .scene {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        visibility: hidden;
      }

      /* Tactile VOX newsprint halftone & grain canvas overlays */
      #grain-canvas {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        z-index: 62;
        pointer-events: none;
        opacity: 0.36;
        mix-blend-mode: multiply;
      }
      #fx-canvas {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        z-index: 58;
        pointer-events: none;
      }

      /* Top editorial masthead bar — 100% STATIC, clear of corner registration crosshairs */
      .vox-topbar {
        position: absolute;
        top: 58px;
        inset-inline: 128px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        z-index: 30;
      }
      .vox-index {
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 28px;
        font-weight: 800;
        padding: 6px 20px;
        letter-spacing: 0.04em;
        direction: ltr;
      }
      .vox-tag-title {
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 28px;
        font-weight: 500;
        opacity: 0.72;
      }

      /* Editorial caption plate — 100% STATIC TEXT, ZERO MOTION, MAXIMUM CLARITY */
      .vox-caption-plate {
        position: absolute;
        bottom: 175px;
        inset-inline: 76px;
        z-index: 35;
        display: flex;
        justify-content: center;
      }
      .vox-caption-box {
        display: inline-block;
        padding: 20px 54px 26px;
        background: #12151B;
        color: #F2EFE9;
        border-right: 12px solid #F5D200;
        box-shadow: 10px 10px 0 rgba(18, 21, 27, 0.22);
      }
      .vox-caption-box.light {
        background: #F2EFE9;
        color: #12151B;
        border-right: 12px solid #D93829;
        box-shadow: 10px 10px 0 rgba(0, 0, 0, 0.34);
      }
      .vox-caption-box.yellow {
        background: #F5D200;
        color: #12151B;
        border-right: 12px solid #12151B;
        box-shadow: 10px 10px 0 rgba(18, 21, 27, 0.24);
      }
      .caption-text {
        margin: 0;
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 74px;
        font-weight: 800;
        line-height: 1.32;
        direction: rtl;
        white-space: nowrap;
      }

      /* Archival backgrounds */
      .bg-paper {
        background:
          radial-gradient(circle at 50% 42%, #FAF8F3 0%, #EFEBE1 72%, #E4DDD0 100%);
      }
      .bg-grid {
        background-color: #F2EFE9;
        background-image:
          linear-gradient(to right, rgba(18,21,27,0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(18,21,27,0.06) 1px, transparent 1px);
        background-size: 72px 72px;
      }
      .bg-ink {
        background: #12151B;
      }
      .bg-teal {
        background: #174B5A;
        background-image:
          linear-gradient(to right, rgba(242,239,233,0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(242,239,233,0.06) 1px, transparent 1px);
        background-size: 72px 72px;
      }
      .bg-yellow {
        background: #F5D200;
        background-image:
          linear-gradient(to right, rgba(18,21,27,0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(18,21,27,0.06) 1px, transparent 1px);
        background-size: 72px 72px;
      }

      /* Halftone pattern class */
      .halftone-band {
        position: absolute;
        inset-inline: 0;
        height: 360px;
        background-image: radial-gradient(#12151B 2.6px, transparent 2.6px);
        background-size: 16px 16px;
        opacity: 0.085;
      }

      /* Clean static finale lockup card */
      .finale-card {
        position: absolute;
        inset-inline: 72px;
        top: 50%;
        transform: translateY(-50%);
        border: 3px solid rgba(242, 239, 233, 0.22);
        padding: 92px 48px 78px;
        background: rgba(18, 21, 27, 0.96);
        box-shadow: 18px 18px 0 #F5D200;
        text-align: center;
      }
      .poem-line {
        margin: 0;
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 62px;
        font-weight: 700;
        line-height: 1.56;
        color: #F2EFE9;
        direction: rtl;
      }
      .poem-line.gold {
        color: #F5D200;
      }
      .poem-divider {
        width: 440px;
        height: 4px;
        background: #D93829;
        margin: 46px auto;
      }
      .poem-attr {
        margin-top: 58px;
        font-size: 30px;
        font-weight: 500;
        color: rgba(242, 239, 233, 0.62);
      }
    </style>
    <script src="assets/vendor/gsap.min.js"></script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${durationSec}" data-width="${width}" data-height="${height}">

      <!-- BEAT 01 (0.00 -> 2.10s) — وَمَطْلُوبَةٍ : Halftone Target & Yellow Highlighter Swipe -->
      <div id="b01" class="scene bg-grid clip" data-start="0" data-duration="2.1" data-track-index="1" style="visibility:visible;color:#12151B;">
        ${voxFrameMarks}
        ${topTag('01 / 12', 'قصيدة مرئية')}
        <div class="halftone-band" style="top:180px;"></div>
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <defs>
            <pattern id="ht-red" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="3.4" fill="#F2EFE9" opacity="0.4" />
            </pattern>
          </defs>
          <!-- Sweeping VOX Highlighter Yellow Ribbon -->
          <rect id="b01-stripe" x="-120" y="758" width="1320" height="164" fill="#F5D200" transform="rotate(-4 540 840)" />
          <!-- Target cutout rings centered at (540,840) -->
          <g transform="translate(540, 840)">
            <circle id="b01-shadow" cx="18" cy="18" r="340" fill="#12151B" opacity="0.14" />
            <circle id="b01-r1" cx="0" cy="0" r="340" fill="#12151B" />
            <circle id="b01-r2" cx="0" cy="0" r="260" fill="#F2EFE9" />
            <circle id="b01-r3" cx="0" cy="0" r="185" fill="#174B5A" />
            <circle id="b01-r4" cx="0" cy="0" r="112" fill="#D93829" />
            <circle cx="0" cy="0" r="112" fill="url(#ht-red)" />
            <circle id="b01-dot" cx="0" cy="0" r="34" fill="#F5D200" />
            <!-- Editorial crosshair reticle lines -->
            <g id="b01-reticle" stroke="#12151B" stroke-width="3">
              <line x1="-430" y1="0" x2="-365" y2="0" />
              <line x1="365" y1="0" x2="430" y2="0" />
              <line x1="0" y1="-430" x2="0" y2="-365" />
              <line x1="0" y1="365" x2="0" y2="430" />
            </g>
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box"><h1 class="caption-text" style="font-size:88px;">وَمَطْلُوبَةٍ</h1></div>
        </div>
      </div>

      <!-- BEAT 02 (2.10 -> 4.60s) — عِنْدَ ضِيقِ الفَتَى : Architectural Compression Blueprint -->
      <div id="b02" class="scene bg-teal clip" data-start="2.1" data-duration="2.5" data-track-index="1" style="color:#F2EFE9;">
        ${voxFrameMarks}
        ${topTag('02 / 12', 'ضغط المساحة', true)}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Center clearance gauge line -->
          <line x1="540" y1="220" x2="540" y2="1500" stroke="#F5D200" stroke-width="2" stroke-dasharray="10 10" opacity="0.55" />
          <!-- Left & Right monumental ink pillars slamming inward -->
          <g id="b02-left">
            <rect x="0" y="190" width="380" height="1330" fill="#12151B" />
            <rect x="364" y="190" width="16" height="1330" fill="#D93829" />
            <g transform="translate(380, 0) scale(-1, 1)">${rulerTicks}</g>
          </g>
          <g id="b02-right">
            <rect x="700" y="190" width="380" height="1330" fill="#12151B" />
            <rect x="700" y="190" width="16" height="1330" fill="#D93829" />
            <g transform="translate(700, 0)">${rulerTicks}</g>
          </g>
          <!-- Center editorial yellow brace bar being compressed -->
          <g transform="translate(540, 860)">
            <rect id="b02-gap-bar" x="-160" y="-14" width="320" height="28" fill="#F5D200" />
            <!-- Minimalist architectural silhouette bracing firmly -->
            <circle cx="0" cy="-120" r="34" fill="#F2EFE9" />
            <rect x="-28" y="-76" width="56" height="148" rx="4" fill="#F2EFE9" />
            <path d="M -28,-62 L -152,-14 M 28,-62 L 152,-14" stroke="#F2EFE9" stroke-width="18" stroke-linecap="square" />
            <path d="M -16,72 L -24,185 M 16,72 L 24,185" stroke="#F2EFE9" stroke-width="20" stroke-linecap="square" />
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box light"><h2 class="caption-text">عِنْدَ ضِيقِ الفَتَى</h2></div>
        </div>
      </div>

      <!-- BEAT 03 (4.60 -> 6.55s) — يُنَادِي بِهَا : Editorial Audio Radar & Oscilloscope -->
      <div id="b03" class="scene bg-paper clip" data-start="4.6" data-duration="1.95" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('03 / 12', 'موجة النداء')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <rect x="0" y="760" width="1080" height="240" fill="#F5D200" opacity="0.28" />
          <g transform="translate(540, 880)">${radarRings}</g>
          ${oscBars}
          <g transform="translate(540, 880)">
            <circle cx="0" cy="0" r="88" fill="#D93829" />
            <circle cx="0" cy="0" r="64" fill="#12151B" />
            <circle cx="0" cy="0" r="24" fill="#F5D200" />
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box"><h2 class="caption-text">يُنَادِي بِهَا</h2></div>
        </div>
      </div>

      <!-- BEAT 04 (6.55 -> 8.90s) — مَنْ أَضَاعَ السَّبِيلْ : VOX Cartographic Route Map -->
      <div id="b04" class="scene bg-paper clip" data-start="6.55" data-duration="2.35" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('04 / 12', 'خريطة المسار')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <rect x="60" y="220" width="960" height="1240" fill="#EAE4D7" stroke="#12151B" stroke-width="4" />
          ${mapGridV}
          ${mapGridH}
          <!-- Topographic contour rings -->
          <g fill="none" stroke="#174B5A" stroke-width="2" opacity="0.22">
            <ellipse cx="760" cy="480" rx="180" ry="120" />
            <ellipse cx="760" cy="480" rx="120" ry="80" />
            <ellipse cx="260" cy="1180" rx="170" ry="110" />
          </g>
          <!-- Dashed dead-end false paths with bold crimson X markers (cleanly clear of main route!) -->
          <g stroke="#D93829" stroke-width="6" fill="none" stroke-dasharray="14 10" opacity="0.65">
            <path d="M 162,1088 L 162,880 L 270,880" />
            <path d="M 486,468 L 270,468 L 270,344" />
          </g>
          <g stroke="#D93829" stroke-width="7" stroke-linecap="square">
            <path d="M 254,864 L 286,896 M 286,864 L 254,896" />
            <path d="M 254,328 L 286,360 M 286,328 L 254,360" />
          </g>
          <!-- Highlighter shadow track -->
          <path id="b04-route-bg" pathLength="100"
            d="M 162,1336 L 162,1088 L 378,1088 L 378,716 L 162,716 L 162,468 L 594,468 L 594,840 L 810,840 L 810,468 L 918,468"
            fill="none" stroke="#F5D200" stroke-width="34" stroke-linecap="square" stroke-linejoin="miter"
            stroke-dasharray="100 120" stroke-dashoffset="100" />
          <!-- Primary crisp ink route -->
          <path id="b04-route" pathLength="100"
            d="M 162,1336 L 162,1088 L 378,1088 L 378,716 L 162,716 L 162,468 L 594,468 L 594,840 L 810,840 L 810,468 L 918,468"
            fill="none" stroke="#12151B" stroke-width="10" stroke-linecap="square" stroke-linejoin="miter"
            stroke-dasharray="100 120" stroke-dashoffset="100" />
          <!-- Moving tracking beacon -->
          <g id="b04-pin" transform="translate(162, 1336)">
            <circle r="32" fill="#D93829" opacity="0.28" />
            <circle r="18" fill="#D93829" stroke="#F2EFE9" stroke-width="4" />
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box"><h2 class="caption-text">مَنْ أَضَاعَ السَّبِيلْ</h2></div>
        </div>
      </div>

      <!-- BEAT 05 (8.90 -> 10.75s) — وَفِي جَوْفِهَا : Geological Cross-Section Cutout -->
      <div id="b05" class="scene bg-ink clip" data-start="8.9" data-duration="1.85" data-track-index="1" style="color:#F2EFE9;">
        ${voxFrameMarks}
        ${topTag('05 / 12', 'مقطع داخلي', true)}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g transform="translate(540, 860)">
            <circle class="b05-ring" data-base="520" cx="0" cy="0" r="520" fill="#174B5A" />
            <circle class="b05-ring" data-base="420" cx="0" cy="0" r="420" fill="#D93829" />
            <circle class="b05-ring" data-base="325" cx="0" cy="0" r="325" fill="#F2EFE9" />
            <circle class="b05-ring" data-base="225" cx="0" cy="0" r="225" fill="#F5D200" />
            <circle class="b05-ring" data-base="115" cx="0" cy="0" r="115" fill="#12151B" />
            <!-- Technical cross-section axis ticks -->
            <line x1="-540" y1="0" x2="540" y2="0" stroke="#F2EFE9" stroke-width="2" stroke-dasharray="10 12" opacity="0.4" />
            <line x1="0" y1="-540" x2="0" y2="540" stroke="#F2EFE9" stroke-width="2" stroke-dasharray="10 12" opacity="0.4" />
            <!-- Pointer line locked to core -->
            <circle cx="0" cy="0" r="18" fill="#F5D200" />
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box yellow"><h2 class="caption-text">وَفِي جَوْفِهَا</h2></div>
        </div>
      </div>

      <!-- BEAT 06 (10.75 -> 12.90s) — قَدْ ثَوَى هَادِئاً : Minimalist Editorial Horizon Print -->
      <div id="b06" class="scene bg-paper clip" data-start="10.75" data-duration="2.15" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('06 / 12', 'السكون')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <defs>
            <pattern id="ht-sun" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="9" cy="9" r="3" fill="#D93829" opacity="0.28" />
            </pattern>
          </defs>
          <!-- Editorial cut-out sun rising behind sharp layered ink waves -->
          <circle id="b06-sun" cx="540" cy="830" r="275" fill="#F5D200" />
          <circle id="b06-sun-ht" cx="540" cy="830" r="275" fill="url(#ht-sun)" />
          <!-- Razor-thin archival red datum horizon line -->
          <line id="b06-datum" x1="0" y1="1030" x2="1080" y2="1030" stroke="#D93829" stroke-width="5" />
          <!-- Parallax graphic waves -->
          <path id="b06-w1" d="M -220,1040 Q 100,985 420,1040 T 1060,1040 T 1420,1040 L 1420,1920 L -220,1920 Z" fill="#174B5A" />
          <path id="b06-w2" d="M -220,1150 Q 140,1105 500,1150 T 1220,1150 L 1220,1920 L -220,1920 Z" fill="#12151B" />
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box light"><h2 class="caption-text">قَدْ ثَوَى هَادِئاً</h2></div>
        </div>
      </div>

      <!-- BEAT 07 (12.90 -> 14.20s) — أَبُو الحَظِّ : VOX Inclined Plane Force Diagram -->
      <div id="b07" class="scene bg-yellow clip" data-start="12.9" data-duration="1.3" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('07 / 12', 'معادلة الصعود')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <defs>
            <pattern id="ht-dark" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="2.8" fill="#F2EFE9" opacity="0.26" />
            </pattern>
          </defs>
          <!-- Crisp 30° wedge slope -->
          <polygon points="0,1360 1080,736 1080,1920 0,1920" fill="#12151B" />
          <line x1="0" y1="1360" x2="1080" y2="736" stroke="#F2EFE9" stroke-width="5" />
          <!-- Parallel crimson force vector arrow positioned cleanly ABOVE the rolling sphere -->
          <g id="b07-arrow" stroke="#D93829" stroke-width="11" fill="none">
            <line x1="250" y1="680" x2="660" y2="444" />
            <polyline points="616,436 664,442 642,486" stroke-linejoin="miter" />
          </g>
          <!-- Rolling halftone crimson sphere driving uphill -->
          <g id="b07-sphere" transform="translate(460, 910)">
            <circle r="172" fill="#D93829" />
            <circle r="172" fill="url(#ht-dark)" />
            <line x1="-172" y1="0" x2="172" y2="0" stroke="#F2EFE9" stroke-width="6" opacity="0.85" />
            <line x1="0" y1="-172" x2="0" y2="172" stroke="#F2EFE9" stroke-width="6" opacity="0.85" />
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box light"><h2 class="caption-text">أَبُو الحَظِّ</h2></div>
        </div>
      </div>

      <!-- BEAT 08 (14.20 -> 15.10s) — Ascending Editorial Bar Chart (FAST!) -->
      <div id="b08" class="scene bg-grid clip" data-start="14.2" data-duration="0.9" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('08 / 12', 'التصاعد')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          ${stepBars}
          <!-- Shooting diagonal growth trend arrow -->
          <path id="b08-trend" pathLength="100" d="M 100,1140 L 960,420" fill="none" stroke="#D93829" stroke-width="14" stroke-dasharray="100 120" stroke-dashoffset="100" />
          <polygon id="b08-head" points="984,400 912,414 962,474" fill="#D93829" opacity="0" />
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box"><h2 class="caption-text">أَبُو الحَظِّ</h2></div>
        </div>
      </div>

      <!-- BEAT 09 (15.10 -> 15.80s) — Forge Impact Plate (Strike at 15.40s!) -->
      <div id="b09" class="scene bg-ink clip" data-start="15.1" data-duration="0.7" data-track-index="1" style="color:#F2EFE9;">
        ${voxFrameMarks}
        ${topTag('09 / 12', 'نقطة الصقل', true)}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Crisp geometric shockwave rings at exact anvil impact point (540, 1020) -->
          <g transform="translate(540, 1020)">
            <circle id="b09-ring" cx="0" cy="0" r="24" fill="none" stroke="#F5D200" stroke-width="9" opacity="0" />
            <circle id="b09-flash" cx="0" cy="0" r="190" fill="#FFF6C2" opacity="0" />
          </g>
          <!-- Anvil base block -->
          <polygon points="310,1040 770,1040 710,1130 620,1130 660,1290 420,1290 460,1130 370,1130" fill="#F2EFE9" />
          <rect x="405" y="1002" width="270" height="38" fill="#D93829" />
          <!-- Snapping vertical hammer ram -->
          <g id="b09-ram">
            <rect x="460" y="540" width="160" height="220" fill="#F5D200" />
            <rect x="460" y="726" width="160" height="34" fill="#F2EFE9" />
            <rect x="524" y="180" width="32" height="360" fill="#F2EFE9" opacity="0.85" />
          </g>
        </svg>
      </div>

      <!-- BEAT 10 (15.80 -> 16.65s) — يَنْتَظِرُ المُسْتَحِيلْ : Precision Technical Hourglass -->
      <div id="b10" class="scene bg-paper clip" data-start="15.8" data-duration="0.85" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('10 / 12', 'مقياس الزمن')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g transform="translate(540, 860)">
            <!-- Chronometer precision ring -->
            <circle cx="0" cy="0" r="340" fill="none" stroke="#12151B" stroke-width="4" opacity="0.18" />
            <path id="b10-arc" pathLength="100" d="M 0,-340 A 340,340 0 1 1 -0.1,-340" fill="none" stroke="#D93829" stroke-width="10" stroke-dasharray="100 120" stroke-dashoffset="100" />
            ${dialTicks}
            <!-- Technical hourglass wireframe -->
            <path d="M -150,-215 L 150,-215 L 12,0 L 150,215 L -150,215 L -12,0 Z" fill="#EAE4D7" stroke="#12151B" stroke-width="10" stroke-linejoin="miter" />
            <clipPath id="vox-top-glass"><polygon points="-142,-208 142,-208 10,-6 -10,-6" /></clipPath>
            <rect id="b10-sand-top" x="-150" y="-180" width="300" height="190" fill="#F5D200" clip-path="url(#vox-top-glass)" />
            <clipPath id="vox-bot-glass"><polygon points="-10,6 10,6 142,208 -142,208" /></clipPath>
            <line id="b10-stream" x1="0" y1="-4" x2="0" y2="206" stroke="#F5D200" stroke-width="9" clip-path="url(#vox-bot-glass)" />
            <polygon id="b10-sand-bot" points="-146,210 146,210 0,200" fill="#F5D200" clip-path="url(#vox-bot-glass)" />
            <rect x="-176" y="-242" width="352" height="28" fill="#12151B" />
            <rect x="-176" y="214" width="352" height="28" fill="#12151B" />
          </g>
        </svg>
        <div class="vox-caption-plate">
          <div class="vox-caption-box"><h2 class="caption-text" style="font-size:70px;">يَنْتَظِرُ المُسْتَحِيلْ</h2></div>
        </div>
      </div>

      <!-- BEAT 11 (16.65 -> 17.30s) — Topographic Summit Flash! -->
      <div id="b11" class="scene bg-paper clip" data-start="16.65" data-duration="0.65" data-track-index="1" style="color:#12151B;">
        ${voxFrameMarks}
        ${topTag('11 / 12', 'القمّة')}
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g transform="translate(540, 1040)"><g id="b11-wedges">${summitWedges}</g></g>
          <!-- Crisp layered archival elevation mountain -->
          <polygon points="-60,1920 540,860 1140,1920" fill="#12151B" />
          <polygon points="360,1178 540,860 720,1178 610,1212 540,1148 470,1212" fill="#174B5A" />
          <polygon points="540,860 660,1072 570,1096 540,1010" fill="#F2EFE9" opacity="0.22" />
          <!-- Bold Crimson Editorial Flag -->
          <g id="b11-flag-rig" transform="translate(540, 860)">
            <rect x="-7" y="-260" width="14" height="268" fill="#12151B" />
            <circle cx="0" cy="-266" r="14" fill="#D93829" />
            <path id="b11-flag" d="M 7,-252 L 220,-220 L 220,-102 L 7,-130 Z" fill="#D93829" />
          </g>
        </svg>
      </div>

      <!-- BEAT 12 (17.30 -> 18.40s) — Clean Static Editorial Finale Card -->
      <div id="b12" class="scene bg-ink clip" data-start="17.3" data-duration="1.1" data-track-index="1" style="color:#F2EFE9;">
        ${voxFrameMarks}
        ${topTag('12 / 12', 'أبو الحظّ', true)}
        <div class="finale-card">
          <p class="poem-line">وَمَطْلُوبَةٍ عِنْدَ ضِيقِ الفَتَى</p>
          <p class="poem-line gold">يُنَادِي بِهَا مَنْ أَضَاعَ السَّبِيلْ</p>
          <div class="poem-divider"></div>
          <p class="poem-line">وَفِي جَوْفِهَا قَدْ ثَوَى هَادِئاً</p>
          <p class="poem-line gold">أَبُو الحَظِّ يَنْتَظِرُ المُسْتَحِيلْ</p>
          <div class="poem-attr">خط عام الإبل · وزارة الثقافة</div>
        </div>
      </div>

      <!-- Global FX canvas & authentic newsprint paper grain texture -->
      <canvas id="fx-canvas" width="${width}" height="${height}"></canvas>
      <canvas id="grain-canvas" width="${width}" height="${height}"></canvas>
    </div>

    <script>
      (function () {
        // Deterministic Mulberry32 PRNG — ZERO Math.random()!
        function createRng(seed) {
          let a = seed >>> 0;
          return function () {
            a |= 0;
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        }

        const W = ${width};
        const H = ${height};

        // 1. Paint subtle deterministic archival newsprint grain once onto #grain-canvas
        const gCanvas = document.getElementById('grain-canvas');
        const gCtx = gCanvas.getContext('2d');
        const grng = createRng(8842);
        const img = gCtx.createImageData(W, H);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const n = Math.floor(215 + grng() * 38);
          d[i] = n;
          d[i + 1] = n - 2;
          d[i + 2] = n - 6;
          d[i + 3] = 36;
        }
        gCtx.putImageData(img, 0, 0);

        const fxCanvas = document.getElementById('fx-canvas');
        const ctx = fxCanvas.getContext('2d');

        // Pre-seed sharp ink/yellow spark rays for Beat 09 forge strike (15.40s)
        const sRng = createRng(1540);
        const sparks = Array.from({ length: 30 }, () => {
          const ang = -Math.PI * 0.94 + sRng() * Math.PI * 0.88;
          const speed = 420 + sRng() * 820;
          return { vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, col: sRng() > 0.3 ? '#F5D200' : '#F2EFE9' };
        });

        // Beat 04 exact cartographic route points
        const routePts = [
          [162, 1336], [162, 1088], [378, 1088], [378, 716], [162, 716], [162, 468],
          [594, 468], [594, 840], [810, 840], [810, 468], [918, 468],
        ];
        const routeLens = [0];
        let totalRoute = 0;
        for (let i = 1; i < routePts.length; i++) {
          totalRoute += Math.hypot(routePts[i][0] - routePts[i - 1][0], routePts[i][1] - routePts[i - 1][1]);
          routeLens.push(totalRoute);
        }
        function sampleRoute(u) {
          const tgt = Math.max(0, Math.min(1, u)) * totalRoute;
          for (let i = 1; i < routePts.length; i++) {
            if (tgt <= routeLens[i]) {
              const s = (tgt - routeLens[i - 1]) / (routeLens[i] - routeLens[i - 1] || 1);
              return [
                routePts[i - 1][0] + (routePts[i][0] - routePts[i - 1][0]) * s,
                routePts[i - 1][1] + (routePts[i][1] - routePts[i - 1][1]) * s,
              ];
            }
          }
          return routePts[routePts.length - 1];
        }

        // Exact hard-cut visibility windows (12 razor-sharp beats, ZERO crossfade mud!)
        const beats = [
          ['b01', 0.0, 2.1],
          ['b02', 2.1, 4.6],
          ['b03', 4.6, 6.55],
          ['b04', 6.55, 8.9],
          ['b05', 8.9, 10.75],
          ['b06', 10.75, 12.9],
          ['b07', 12.9, 14.2],
          ['b08', 14.2, 15.1],
          ['b09', 15.1, 15.8],
          ['b10', 15.8, 16.65],
          ['b11', 16.65, 17.3],
          ['b12', 17.3, 19.0],
        ];

        function easeOutExpo(x) {
          return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
        }
        function easeOutQuart(x) {
          return 1 - Math.pow(1 - x, 4);
        }

        function syncProcedural(t) {
          ctx.clearRect(0, 0, W, H);

          // Hard-cut scene switching so ALL Arabic text is instantly crisp & 100% STATIC
          for (const [id, st, en] of beats) {
            const el = document.getElementById(id);
            if (el) el.style.visibility = t >= st && t < en ? 'visible' : 'hidden';
          }

          // BEAT 01: Snappy geometric target rings & reticle lock
          if (t < 2.1) {
            const e1 = easeOutExpo(Math.min(1, t / 0.42));
            const e2 = easeOutExpo(Math.min(1, Math.max(0, t - 0.06) / 0.45));
            const r1 = document.getElementById('b01-r1');
            const sh = document.getElementById('b01-shadow');
            const r2 = document.getElementById('b01-r2');
            const r3 = document.getElementById('b01-r3');
            const r4 = document.getElementById('b01-r4');
            const ret = document.getElementById('b01-reticle');
            const st = document.getElementById('b01-stripe');
            if (r1) r1.setAttribute('r', (140 + e1 * 200).toFixed(1));
            if (sh) sh.setAttribute('r', (140 + e1 * 200).toFixed(1));
            if (r2) r2.setAttribute('r', (80 + e2 * 180).toFixed(1));
            if (r3) r3.setAttribute('r', (55 + e2 * 130).toFixed(1));
            if (r4) r4.setAttribute('r', (30 + e2 * 82).toFixed(1));
            if (ret) ret.setAttribute('transform', 'rotate(' + ((1 - e1) * 45 + t * 14).toFixed(1) + ')');
            if (st) st.setAttribute('x', (-1400 + e1 * 1280).toFixed(1));
          }

          // BEAT 02: Architectural compression pillars slamming tight
          if (t >= 2.1 && t < 4.6) {
            const p = easeOutQuart(Math.min(1, (t - 2.1) / 1.15));
            const shift = (1 - p) * 240;
            const leftP = document.getElementById('b02-left');
            const rightP = document.getElementById('b02-right');
            const bar = document.getElementById('b02-gap-bar');
            if (leftP) leftP.setAttribute('transform', 'translate(' + (-shift).toFixed(1) + ',0)');
            if (rightP) rightP.setAttribute('transform', 'translate(' + shift.toFixed(1) + ',0)');
            if (bar) {
              const bw = 320 + shift * 2;
              bar.setAttribute('x', (-bw / 2).toFixed(1));
              bar.setAttribute('width', bw.toFixed(1));
            }
          }

          // BEAT 03: Concentric radar rings + animated 28-bar oscilloscope
          if (t >= 4.6 && t < 6.55) {
            const rings = document.querySelectorAll('.radar-ring');
            rings.forEach((el, i) => {
              const loc = (t - 4.6 - i * 0.16) % 1.4;
              if (loc < 0) {
                el.setAttribute('opacity', '0');
                return;
              }
              const p = loc / 1.4;
              el.setAttribute('r', (88 + p * 540).toFixed(1));
              el.setAttribute('opacity', ((1 - p) * 0.72).toFixed(3));
            });
            const bars = document.querySelectorAll('.osc-bar');
            bars.forEach((el, i) => {
              const h = 38 + Math.abs(Math.sin(t * 14 + i * 0.55) * Math.cos(t * 7.5 + i * 0.25)) * 210;
              el.setAttribute('y', (880 - h / 2).toFixed(1));
              el.setAttribute('height', h.toFixed(1));
            });
          }

          // BEAT 04: Exact cartographic route beacon tracking
          if (t >= 6.55 && t < 8.9) {
            const p = Math.min(1, Math.max(0, (t - 6.62) / 1.72));
            const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            const [bx, by] = sampleRoute(eased);
            const pin = document.getElementById('b04-pin');
            if (pin) pin.setAttribute('transform', 'translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ')');
          }

          // BEAT 05: Laser-centered cross-section rings zooming smoothly
          if (t >= 8.9 && t < 10.75) {
            const rings = document.querySelectorAll('.b05-ring');
            rings.forEach((el, i) => {
              const base = Number(el.getAttribute('data-base') || '200');
              const p = easeOutExpo(Math.min(1, Math.max(0, (t - 8.9 - i * 0.05) / 0.7)));
              const pulse = 1 + Math.sin(t * 5 - i * 0.5) * 0.04;
              el.setAttribute('r', (base * (0.35 + p * 0.78) * pulse).toFixed(1));
            });
          }

          // BEAT 06: Minimalist editorial sun rising & razor wave parallax
          if (t >= 10.75 && t < 12.9) {
            const lt = t - 10.75;
            const rise = easeOutQuart(Math.min(1, lt / 1.0)) * 90;
            const s1 = document.getElementById('b06-sun');
            const s2 = document.getElementById('b06-sun-ht');
            const w1 = document.getElementById('b06-w1');
            const w2 = document.getElementById('b06-w2');
            if (s1) s1.setAttribute('cy', (910 - rise).toFixed(1));
            if (s2) s2.setAttribute('cy', (910 - rise).toFixed(1));
            if (w1) w1.setAttribute('transform', 'translate(' + (Math.sin(t * 2.2) * 34).toFixed(1) + ',0)');
            if (w2) w2.setAttribute('transform', 'translate(' + (Math.cos(t * 1.8) * 44).toFixed(1) + ',0)');
          }

          // BEAT 07: Inclined plane sphere rolling cleanly uphill with cross-axis spin
          if (t >= 12.9 && t < 14.2) {
            const p = easeOutQuart(Math.min(1, (t - 12.9) / 1.15));
            const sx = 320 + p * 300;
            const sy = 990 - p * 173; // exact 30° slope tangent
            const rot = p * 165;
            const sp = document.getElementById('b07-sphere');
            if (sp) sp.setAttribute('transform', 'translate(' + sx.toFixed(1) + ',' + sy.toFixed(1) + ') rotate(' + rot.toFixed(1) + ')');
          }

          // BEAT 09: Forge hydraulic ram strike EXACTLY at 15.40s + spark burst!
          if (t >= 15.1 && t < 15.8) {
            const ram = document.getElementById('b09-ram');
            let ry = 0;
            if (t < 15.26) {
              const p = (t - 15.1) / 0.16;
              ry = -120 * easeOutQuart(p); // anticipation lift
            } else if (t <= 15.40) {
              const p = (t - 15.26) / 0.14;
              ry = -120 + (242 + 120) * (p * p * p); // violent drop down onto ingot at y=1002
            } else {
              const rec = Math.min(1, (t - 15.40) / 0.18);
              ry = 242 - Math.sin(rec * Math.PI) * 24;
            }
            if (ram) ram.setAttribute('transform', 'translate(0,' + ry.toFixed(1) + ')');

            if (t >= 15.40) {
              const dt = t - 15.40;
              const fade = Math.max(0, 1 - dt / 0.36);
              const rg = document.getElementById('b09-ring');
              const fl = document.getElementById('b09-flash');
              if (rg) {
                rg.setAttribute('r', (24 + easeOutExpo(Math.min(1, dt / 0.34)) * 380).toFixed(1));
                rg.setAttribute('opacity', fade.toFixed(3));
              }
              if (fl) fl.setAttribute('opacity', Math.max(0, 0.34 - dt * 2.4).toFixed(3));

              ctx.lineCap = 'square';
              for (const s of sparks) {
                const x = 540 + s.vx * dt;
                const y = 1004 + s.vy * dt + 0.5 * 1100 * dt * dt;
                const x0 = x - s.vx * 0.038;
                const y0 = y - (s.vy + 1100 * dt) * 0.038;
                ctx.strokeStyle = s.col;
                ctx.globalAlpha = fade;
                ctx.lineWidth = 6 * fade + 1.5;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x, y);
                ctx.stroke();
              }
              ctx.globalAlpha = 1;
            }
          }

          // BEAT 10: Seamless hourglass sand mound rising flush against base cap (zero gap!)
          if (t >= 15.8 && t < 16.65) {
            const p = Math.min(1, Math.max(0, (t - 15.82) / 0.78));
            const topY = 200 - p * 110;
            const sb = document.getElementById('b10-sand-bot');
            const ss = document.getElementById('b10-stream');
            if (sb) sb.setAttribute('points', '-146,210 146,210 0,' + topY.toFixed(1));
            if (ss) ss.setAttribute('y2', (topY + 12).toFixed(1));
          }

          // BEAT 11: Concentric spinning editorial sunburst wedges & crisp flag flutter
          if (t >= 16.65 && t < 17.3) {
            const lt = t - 16.65;
            const wg = document.getElementById('b11-wedges');
            const fl = document.getElementById('b11-flag');
            if (wg) wg.setAttribute('transform', 'rotate(' + (lt * 34).toFixed(1) + ')');
            if (fl) {
              const w = Math.sin(lt * 22) * 14;
              fl.setAttribute('d', 'M 7,-252 Q 115,' + (-246 + w).toFixed(1) + ' 224,-220 L 224,-102 Q 115,' + (-122 + w).toFixed(1) + ' 7,-130 Z');
            }
          }
        }

        function buildTimeline() {
          const tl = gsap.timeline({ paused: true });

          // BEAT 04 fast ink route stroke draw (no text tween!)
          tl.to('#b04-route-bg', { strokeDashoffset: 0, autoRound: false, duration: 1.72, ease: 'power2.inOut' }, 6.62);
          tl.to('#b04-route', { strokeDashoffset: 0, autoRound: false, duration: 1.72, ease: 'power2.inOut' }, 6.62);

          // BEAT 08 rising step bars slam upward with zero text animation!
          tl.fromTo('.step-bar-wrap', { y: 360 }, { y: 0, duration: 0.42, stagger: 0.045, ease: 'expo.out' }, 14.2);
          tl.to('#b08-trend', { strokeDashoffset: 0, autoRound: false, duration: 0.45, ease: 'expo.out' }, 14.48);
          tl.to('#b08-head', { opacity: 1, duration: 0.08 }, 14.88);

          // BEAT 10 hourglass chronometer ring & top sand drain
          tl.to('#b10-arc', { strokeDashoffset: 0, autoRound: false, duration: 0.78, ease: 'power2.inOut' }, 15.82);
          tl.fromTo('#b10-sand-top', { y: 0 }, { y: 150, duration: 0.78, ease: 'none' }, 15.82);

          // Bind strictly deterministic procedural updates to timeline time + hf-seek
          tl.to({}, { duration: ${durationSec} }, 0);
          tl.eventCallback('onUpdate', function () {
            syncProcedural(tl.time());
          });
          window.addEventListener('hf-seek', function (e) {
            const t = e && e.detail && typeof e.detail.time === 'number' ? e.detail.time : 0;
            syncProcedural(t);
          });

          syncProcedural(0);
          window.__timelines = window.__timelines || {};
          window.__timelines['main'] = tl;
        }

        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(buildTimeline);
        } else {
          buildTimeline();
        }
      })();
    </script>
  </body>
</html>
`;

  fs.writeFileSync(path.join(projectDir, 'index.html'), html, 'utf8');

  return {
    id,
    projectDir,
    indexUrl: `/compositions/${id}/index.html`,
    width,
    height,
    fps,
    durationSec,
    sceneCount: 12,
    fontFamily: 'The Year of the Camel',
  };
}
