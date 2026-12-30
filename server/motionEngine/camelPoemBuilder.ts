import fs from 'node:fs';
import path from 'node:path';
import { COMPOSITIONS_DIR, PUBLIC_DIR, resolveInside } from '../config.ts';

export interface CamelPoemBuildResult {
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
 * Builds the 24.5s 9:16 vertical Full HD (1080x1920) animated Arabic poem film:
 * "أبو الحظّ" — elevated using official Saudi Ministry of Culture
 * "The Year of the Camel" (خط عام الإبل) OpenType fonts, articulated cloaked
 * hero character rigs, Canvas 2D deterministic FX (forge sparks, dust, confetti,
 * comet trail, starlight bokeh), 11 distinct handcrafted cinematic shots, and
 * millisecond-locked timing synchronized to the real Gemini Arabic poetry voiceover
 * and Maqam Hijaz Oud + cello score.
 */
export function buildCamelPoemComposition(demoId = 'camel-poem-master'): CamelPoemBuildResult {
  const width = 1080;
  const height = 1920;
  const fps = 30;
  const durationSec = 24.5;

  const id = demoId.replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  const projectDir = resolveInside(COMPOSITIONS_DIR, id);
  const assetsDir = path.join(projectDir, 'assets');
  const fontsDir = path.join(assetsDir, 'fonts');
  const vendorDir = path.join(assetsDir, 'vendor');
  fs.mkdirSync(fontsDir, { recursive: true });
  fs.mkdirSync(vendorDir, { recursive: true });

  // Bundle GSAP + ALL 5 official Year of the Camel weights offline for 100% deterministic rendering
  const gsapSrc = path.join(PUBLIC_DIR, 'vendor', 'gsap.min.js');
  if (fs.existsSync(gsapSrc)) fs.copyFileSync(gsapSrc, path.join(vendorDir, 'gsap.min.js'));

  const fontSrcDir = path.join(PUBLIC_DIR, 'vendor', 'fonts');
  const camelWeights = [
    'theyearofthecamel-light.otf',
    'theyearofthecamel-regular.otf',
    'theyearofthecamel-medium.otf',
    'theyearofthecamel-bold.otf',
    'theyearofthecamel-extrabold.otf',
  ];
  for (const wf of camelWeights) {
    const src = path.join(fontSrcDir, wf);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(fontsDir, wf));
  }

  // Generate 7x11 cartographer dot grid for Shot 04 (Labyrinth)
  const mazeDots = Array.from({ length: 77 }, (_, i) => {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const cx = 135 + col * 135;
    const cy = 220 + row * 128;
    return `<circle cx="${cx}" cy="${cy}" r="4.5" fill="#F6F1E7" opacity="0.22" />`;
  }).join('');

  // Generate 10 concentric acoustic rings for Shot 03 (The Call) — centered at (0,0) inside translate(540,830)
  const callRings = Array.from({ length: 10 }, (_, i) => {
    const sw = Math.max(1.4, 4.4 - i * 0.28);
    return `<circle class="call-ring" cx="0" cy="0" r="100" fill="none" stroke="#FFF4E0" stroke-width="${sw.toFixed(1)}" opacity="0" />`;
  }).join('');

  // Generate 18 radial sunburst rays for Shot 10 (Summit Triumph) — centered at (0,0) inside translate(540,1120)
  const sunburstRays = Array.from({ length: 18 }, (_, i) => {
    const a1 = (i * 20 * Math.PI) / 180;
    const a2 = ((i * 20 + 10) * Math.PI) / 180;
    const R = 1650;
    const x1 = (Math.cos(a1) * R).toFixed(1);
    const y1 = (Math.sin(a1) * R).toFixed(1);
    const x2 = (Math.cos(a2) * R).toFixed(1);
    const y2 = (Math.sin(a2) * R).toFixed(1);
    return `<polygon points="0,0 ${x1},${y1} ${x2},${y2}" fill="#F6DCA0" opacity="0.55" />`;
  }).join('');

  // Generate 12 hourglass dial star dots for Shot 09B
  const dialTicks = Array.from({ length: 12 }, (_, i) => {
    const ang = ((i * 30 - 90) * Math.PI) / 180;
    const x = (540 + Math.cos(ang) * 356).toFixed(1);
    const y = (830 + Math.sin(ang) * 356).toFixed(1);
    const isCard = i % 3 === 0;
    return `<circle cx="${x}" cy="${y}" r="${isCard ? 10 : 5.5}" fill="${isCard ? '#F6F1E7' : '#0C1A2A'}" opacity="${isCard ? 0.92 : 0.72}" />`;
  }).join('');

  // Generate architectural fluted pillar carvings for Shot 02
  const flutes = Array.from({ length: 5 }, (_, i) => {
    const x = 36 + i * 52;
    return `<rect x="${x}" y="0" width="12" height="1920" rx="6" fill="rgba(255,255,255,0.035)" />`;
  }).join('');

  // Reusable Saudi geometric Sadu hairline divider SVG for Shot 01 & Shot 11
  const saduDiamondDivider = `
    <svg viewBox="0 0 600 44" style="width:520px;height:38px;display:block;margin:0 auto;">
      <line x1="20" y1="22" x2="262" y2="22" stroke="#E5A93C" stroke-width="2" stroke-opacity="0.7" />
      <line x1="338" y1="22" x2="580" y2="22" stroke="#E5A93C" stroke-width="2" stroke-opacity="0.7" />
      <polygon points="300,4 322,22 300,40 278,22" fill="none" stroke="#E5A93C" stroke-width="2.5" />
      <polygon points="300,12 311,22 300,32 289,22" fill="#D95932" />
    </svg>
  `;

  // Generate 7 nested concentric portal rings for Shot 05 (Descent Within) — centered at (0,0) inside translate(540,880)
  const portalColors = ['#D95932', '#E9B44C', '#F6F1E7', '#0F4C54', '#0C1A2A', '#E5A93C', '#F6F1E7'];
  const portalCircles = portalColors.map((col, idx) => {
    const r = 1040 - idx * 145;
    return `<circle class="portal-ring" data-base-r="${r}" cx="0" cy="0" r="${r}" fill="${col}" />`;
  }).join('');

  // Generate subtle speed lines for Shot 08 (Stairs Climb)
  const stairSpeedLines = Array.from({ length: 18 }, (_, i) => {
    const y = 160 + (i * 58) % 900;
    const len = 80 + ((i * 53) % 130);
    const x = (i * 197) % 1080;
    return `<rect class="speed-streak" data-sx="${x}" data-sy="${y}" x="${x}" y="${y}" width="${len}" height="5" rx="2.5" fill="#F6F1E7" opacity="0.34" />`;
  }).join('');

  // Stairs geometry (crisp cream monument steps with bevel depth shadows)
  const stairsSvg = Array.from({ length: 7 }, (_, i) => {
    const x = -40 + i * 168;
    const y = 1520 - i * 116;
    const w = 190;
    const h = 1920 - y + 40;
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#F6F1E7" />
      <rect x="${x}" y="${y}" width="${w}" height="16" fill="#FFFFFF" opacity="0.85" />
      <rect x="${x}" y="${y + 16}" width="22" height="${h}" fill="#DED6C6" />
    `;
  }).join('');

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>أبو الحظّ — خط عام الإبل</title>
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
        background: #0C1A2A;
        font-family: 'The Year of the Camel', sans-serif;
      }

      #root {
        position: relative;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: #F6F1E7;
      }

      .scene {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        opacity: 0;
      }

      #fx-canvas {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        z-index: 60;
        pointer-events: none;
      }

      .vignette {
        position: absolute;
        inset: 0;
        z-index: 55;
        pointer-events: none;
        background: radial-gradient(ellipse 82% 72% at 50% 48%, transparent 45%, rgba(8,14,22,0.28) 100%);
      }

      /* Subtle editorial frame accent */
      .editorial-frame {
        position: absolute;
        inset: 42px;
        border: 1px solid rgba(229,169,60,0.16);
        z-index: 58;
        pointer-events: none;
      }

      /* Typography caption system — official Year of the Camel font */
      .caption-box {
        position: absolute;
        inset-inline: 80px;
        bottom: 225px;
        text-align: center;
        z-index: 25;
      }
      .caption-mask {
        overflow: hidden;
        padding-block: 14px;
      }
      .caption-text {
        margin: 0;
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 76px;
        font-weight: 700;
        line-height: 1.38;
        letter-spacing: 0;
        direction: rtl;
      }
      .caption-rule {
        width: 176px;
        height: 7px;
        border-radius: 4px;
        margin: 18px auto 0;
        transform-origin: center center;
      }

      /* Shot-specific backgrounds */
      #s01 { background: radial-gradient(circle at 50% 44%, #FFFBF2 0%, #F4EDE0 64%, #E8DEC8 100%); opacity: 1; z-index: 1; }
      #s02 { background: linear-gradient(180deg, #0D5962 0%, #0A3E46 65%, #072C33 100%); z-index: 2; }
      #s03 { background: radial-gradient(circle at 50% 44%, #EF7448 0%, #D95932 58%, #B23E1E 100%); z-index: 3; }
      #s04 { background: radial-gradient(circle at 50% 38%, #152A44 0%, #0C1A2A 62%, #07101B 100%); z-index: 4; }
      #s05 { background: #0C1A2A; z-index: 5; }
      #s06 { background: linear-gradient(180deg, #FAF4E8 0%, #F4E9D2 55%, #EAD8B7 100%); z-index: 6; }
      #s07 { background: linear-gradient(180deg, #F1BE59 0%, #E5A93C 62%, #D49027 100%); z-index: 7; }
      #s08 { background: linear-gradient(180deg, #0F535C 0%, #0A3D45 75%, #082F36 100%); z-index: 8; }
      #s09a { background: radial-gradient(circle at 58% 66%, #2C211E 0%, #101C2C 52%, #08111D 100%); z-index: 9; }
      #s09b { background: radial-gradient(circle at 50% 44%, #EA6B40 0%, #D95932 60%, #AE3D1D 100%); z-index: 10; }
      #s10 { background: radial-gradient(circle at 50% 54%, #FFF3D1 0%, #F6E6BD 58%, #EED59D 100%); z-index: 11; }
      #s11 { background: radial-gradient(circle at 50% 46%, #14273E 0%, #0C1A2A 62%, #07101A 100%); z-index: 12; }

      .s01-lattice {
        position: absolute;
        inset: 0;
        opacity: 0.14;
        background-image:
          linear-gradient(45deg, transparent 48%, #0F4C54 49%, #0F4C54 51%, transparent 52%),
          linear-gradient(-45deg, transparent 48%, #0F4C54 49%, #0F4C54 51%, transparent 52%);
        background-size: 96px 96px;
      }

      .s05-plate {
        position: absolute;
        left: 50%;
        bottom: 185px;
        transform: translateX(-50%);
        width: 820px;
        padding: 30px 44px 36px;
        border-radius: 36px;
        background: rgba(12, 26, 42, 0.94);
        border: 2px solid rgba(229, 169, 60, 0.35);
        box-shadow: 0 32px 72px rgba(0,0,0,0.42);
        text-align: center;
      }

      .finale-wrap {
        position: absolute;
        inset-inline: 76px;
        top: 50%;
        transform: translateY(-50%);
        text-align: center;
        z-index: 10;
      }
      .poem-line {
        margin: 0;
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 62px;
        font-weight: 700;
        line-height: 1.56;
        color: #F6F1E7;
        direction: rtl;
      }
      .poem-line-gold {
        color: #EBB64F;
      }
      .poem-line-light {
        font-weight: 500;
      }
      .poem-divider-wrap {
        margin: 46px auto;
        transform-origin: center center;
      }
      .poem-attribution {
        margin-top: 66px;
        font-family: 'The Year of the Camel', sans-serif;
        font-size: 32px;
        font-weight: 400;
        color: rgba(246,241,231,0.58);
        letter-spacing: 0.02em;
      }
    </style>
    <script src="assets/vendor/gsap.min.js"></script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${durationSec}" data-width="${width}" data-height="${height}">

      <!-- SHOT 01: OPENING PORTAL (0.0 -> 2.85s) — وَمَطْلُوبَةٍ -->
      <div id="s01" class="scene clip" data-start="0" data-duration="2.9" data-track-index="1">
        <div class="s01-lattice"></div>
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g id="s01-portal" transform="translate(540, 820)">
            <circle id="s01-compass" r="468" fill="none" stroke="#0F4C54" stroke-width="2" stroke-dasharray="6 18" opacity="0.4" />
            <circle id="s01-ring-outer" r="410" fill="none" stroke="#0F4C54" stroke-width="78" />
            <circle id="s01-ring-mid" r="270" fill="none" stroke="#EBB64F" stroke-width="64" />
            <circle id="s01-ring-trim" r="345" fill="none" stroke="#E5A93C" stroke-width="2.5" stroke-dasharray="140 50" />
            <circle id="s01-core" r="142" fill="#D95932" />
            <circle id="s01-core-glow" r="96" fill="#F07D52" opacity="0.35" />
          </g>
        </svg>
        <div class="caption-box" style="bottom:280px;">
          <div class="caption-mask">
            <h1 id="c01-text" class="caption-text" style="font-size:94px;color:#0F4C54;font-weight:800;">وَمَطْلُوبَةٍ</h1>
          </div>
          <div id="c01-rule" class="caption-rule" style="background:#D95932;width:220px;"></div>
        </div>
      </div>

      <!-- SHOT 02: NARROWING PILLARS (2.65 -> 5.65s) — عِنْدَ ضِيقِ الفَتَى -->
      <div id="s02" class="scene clip" data-start="2.65" data-duration="3.05" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Soft vertical light beam behind the traveler -->
          <polygon points="340,0 740,0 640,1920 440,1920" fill="#187682" opacity="0.28" />
          <!-- Ground plane -->
          <rect x="0" y="1380" width="1080" height="540" fill="#06252B" />

          <!-- Articulated Cloaked Hero bracing against the closing pillars -->
          <g transform="translate(540, 1080)"><g id="hero-brace">
            <!-- Ground contact shadow -->
            <ellipse cx="0" cy="306" rx="92" ry="18" fill="#031215" opacity="0.55" />
            <!-- Back flowing scarf & regal bisht cloak -->
            <path id="s02-cloak" d="M -38,-72 L -62,174 L 62,174 L 38,-72 Z" fill="#0C1A2A" />
            <path id="s02-scarf" d="M 10,-118 Q 76,-96 92,-38 Q 62,-44 26,-62 Z" fill="#D95932" />
            <!-- Refined grounded legs -->
            <path d="M -18,128 L -32,216 L -28,298" fill="none" stroke="#F6F1E7" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 18,128 L 32,216 L 28,298" fill="none" stroke="#EDE5D5" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M -42,298 L -14,298" fill="none" stroke="#F6F1E7" stroke-width="14" stroke-linecap="round" />
            <path d="M 14,298 L 42,298" fill="none" stroke="#EDE5D5" stroke-width="14" stroke-linecap="round" />
            <!-- Torso -->
            <path d="M -40,-78 L 40,-78 L 28,132 L -28,132 Z" fill="#F6F1E7" />
            <path d="M -6,-78 L 6,-78 L 4,132 L -4,132 Z" fill="#E5DEC9" opacity="0.55" />
            <!-- Shoulders & bracing arms pressing palms firmly against the pillar rims (±244px) -->
            <g id="s02-arm-l">
              <path d="M -36,-62 L -134,-98 L -230,-116" fill="none" stroke="#F6F1E7" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" />
              <rect x="-244" y="-142" width="16" height="52" rx="8" fill="#F6F1E7" />
            </g>
            <g id="s02-arm-r">
              <path d="M 36,-62 L 134,-98 L 230,-116" fill="none" stroke="#EDE5D5" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" />
              <rect x="228" y="-142" width="16" height="52" rx="8" fill="#EDE5D5" />
            </g>
            <!-- Head with stylized Arabian ghutra/hood & subtle gold agal -->
            <circle cx="0" cy="-136" r="44" fill="#F6F1E7" />
            <path d="M -42,-138 C -44,-176 44,-176 42,-138 C 34,-150 -34,-150 -42,-138 Z" fill="#0C1A2A" />
            <rect x="-34" y="-162" width="68" height="9" rx="4.5" fill="#E5A93C" />
          </g></g>

          <!-- Monumental Fluted Stone Pillars Closing In -->
          <g id="pillar-left">
            <rect x="0" y="0" width="296" height="1920" fill="#0C1A2A" />
            ${flutes}
            <rect x="280" y="0" width="16" height="1920" fill="#E5A93C" opacity="0.32" />
          </g>
          <g transform="translate(784, 0)"><g id="pillar-right">
            <rect x="0" y="0" width="296" height="1920" fill="#0C1A2A" />
            ${flutes}
            <rect x="0" y="0" width="16" height="1920" fill="#E5A93C" opacity="0.32" />
          </g></g>
        </svg>

        <div class="caption-box" style="bottom:235px;">
          <div class="caption-mask">
            <h2 id="c02-text" class="caption-text" style="color:#F6F1E7;">عِنْدَ ضِيقِ الفَتَى</h2>
          </div>
          <div id="c02-rule" class="caption-rule" style="background:#EBB64F;"></div>
        </div>
      </div>

      <!-- SHOT 03: THE CALL (5.45 -> 7.65s) — يُنَادِي بِهَا -->
      <div id="s03" class="scene clip" data-start="5.45" data-duration="2.25" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g transform="translate(540, 830)">${callRings}</g>
          <!-- Radiant Hero calling skyward in regal tailored Arabian bisht -->
          <g transform="translate(540, 990)"><g id="hero-call">
            <ellipse cx="0" cy="306" rx="92" ry="17" fill="#7D2912" opacity="0.4" />
            <!-- Flowing wind-swept scarf tail -->
            <path id="s03-scarf" d="M -16,-116 C -76,-126 -118,-96 -146,-62 C -106,-78 -62,-88 -20,-80 Z" fill="#EBB64F" />
            <!-- Sleek geometric bisht cape flanking legs -->
            <path id="s03-cloak" d="M -46,-76 L 46,-76 L 68,186 L 26,186 L 18,128 L -18,128 L -26,186 L -68,186 Z" fill="#0C1A2A" />
            <!-- Subtle gold trim along bisht lapel -->
            <path d="M -12,-76 L -20,128" fill="none" stroke="#EBB64F" stroke-width="3.5" opacity="0.45" />
            <path d="M 12,-76 L 20,128" fill="none" stroke="#EBB64F" stroke-width="3.5" opacity="0.45" />
            <!-- Grounded heroic legs -->
            <path d="M -22,126 L -30,224 L -26,298" fill="none" stroke="#0C1A2A" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 22,126 L 30,224 L 26,298" fill="none" stroke="#0C1A2A" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" />
            <!-- Arms soaring skyward -->
            <path id="s03-arm-l" d="M -38,-68 L -106,-178 L -132,-276" fill="none" stroke="#0C1A2A" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" />
            <path id="s03-arm-r" d="M 38,-68 L 106,-178 L 132,-276" fill="none" stroke="#0C1A2A" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" />
            <!-- Head tilted upward with warm golden rim -->
            <circle cx="0" cy="-148" r="44" fill="#0C1A2A" />
            <path d="M -36,-176 A 44 44 0 0 1 36 -176" fill="none" stroke="#FFF4E0" stroke-width="4" opacity="0.72" />
          </g></g>
        </svg>

        <div class="caption-box" style="bottom:255px;">
          <div class="caption-mask">
            <h2 id="c03-text" class="caption-text" style="color:#FFF8EC;font-size:84px;">يُنَادِي بِهَا</h2>
          </div>
          <div id="c03-rule" class="caption-rule" style="background:#FFF8EC;"></div>
        </div>
      </div>

      <!-- SHOT 04: THE LOST LABYRINTH (7.45 -> 10.35s) — مَنْ أَضَاعَ السَّبِيلْ -->
      <div id="s04" class="scene clip" data-start="7.45" data-duration="2.95" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          ${mazeDots}
          <!-- Faint ghost false paths to emphasize lost wandering -->
          <path d="M 135,1120 L 135,860 L 405,860 L 405,1248 L 675,1248" fill="none" stroke="#E5A93C" stroke-width="6" opacity="0.14" stroke-linejoin="round" />
          <path d="M 405,476 L 135,476 L 135,348 L 540,348" fill="none" stroke="#F6F1E7" stroke-width="5" opacity="0.12" stroke-linejoin="round" />

          <!-- Hero animated labyrinth path -->
          <path id="maze-path" pathLength="100"
            d="M 135,1248 L 135,1120 L 270,1120 L 270,860 L 135,860 L 135,732 L 405,732 L 405,988 L 675,988 L 675,604 L 405,604 L 405,476 L 810,476 L 810,732 L 945,732"
            fill="none" stroke="#EBB64F" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"
            stroke-dasharray="100 120" stroke-dashoffset="100" />

          <!-- Guiding glowing compass beacon node (moved cleanly along exact polyline coordinates) -->
          <g id="maze-beacon" transform="translate(135, 1248)">
            <circle r="48" fill="#D95932" opacity="0.28" />
            <circle r="30" fill="#D95932" />
            <circle r="13" fill="#FFF8EC" />
          </g>

          <!-- Destination Star -->
          <g transform="translate(945, 732)"><g id="maze-goal" opacity="0">
            <circle r="36" fill="#EBB64F" opacity="0.28" />
            <polygon points="0,-24 6,-6 24,0 6,6 0,24 -6,6 -24,0 -6,-6" fill="#FFF8EC" />
          </g></g>
        </svg>

        <div class="caption-box" style="bottom:250px;">
          <div class="caption-mask">
            <h2 id="c04-text" class="caption-text" style="color:#F6F1E7;">مَنْ أَضَاعَ السَّبِيلْ</h2>
          </div>
          <div id="c04-rule" class="caption-rule" style="background:#EBB64F;"></div>
        </div>
      </div>

      <!-- SHOT 05: THE DESCENT WITHIN (10.15 -> 12.25s) — وَفِي جَوْفِهَا -->
      <div id="s05" class="scene clip" data-start="10.15" data-duration="2.15" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g id="portal-tunnel" transform="translate(540, 880)">${portalCircles}</g>
        </svg>
        <div class="s05-plate" id="c05-plate">
          <div class="caption-mask">
            <h2 id="c05-text" class="caption-text" style="color:#F6F1E7;font-size:80px;">وَفِي جَوْفِهَا</h2>
          </div>
          <div id="c05-rule" class="caption-rule" style="background:#EBB64F;margin-top:12px;"></div>
        </div>
      </div>

      <!-- SHOT 06: SERENITY AT THE CORE (12.05 -> 15.05s) — قَدْ ثَوَى هَادِئاً -->
      <div id="s06" class="scene clip" data-start="12.05" data-duration="3.05" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Golden sun & radiant soft corona -->
          <circle id="sun-corona-2" cx="540" cy="840" r="370" fill="#EBB64F" opacity="0.14" />
          <circle id="sun-corona-1" cx="540" cy="840" r="305" fill="#EBB64F" opacity="0.22" />
          <circle id="sun-disc" cx="540" cy="840" r="245" fill="#EBB64F" />

          <!-- Subtle graceful soaring birds silhouettes -->
          <g id="birds-group" opacity="0.55" fill="none" stroke="#0F4C54" stroke-width="5" stroke-linecap="round">
            <path d="M 280,580 Q 304,558 324,578 Q 344,558 368,580" />
            <path d="M 380,530 Q 396,515 410,528 Q 424,515 440,530" />
          </g>

          <!-- Parallax undulating desert-sea horizon waves -->
          <path id="wave-1" d="M -200,1040 Q 120,960 440,1040 T 1080,1040 T 1400,1040 L 1400,1920 L -200,1920 Z" fill="#0F4C54" />
          <path id="wave-2" d="M -200,1140 Q 180,1070 540,1140 T 1280,1140 L 1280,1920 L -200,1920 Z" fill="#0A3A42" />
          <path id="wave-3" d="M -200,1240 Q 220,1190 540,1250 T 1280,1240 L 1280,1920 L -200,1920 Z" fill="#0C1A2A" />
          <!-- Delicate gold moon-path reflection ripples -->
          <g opacity="0.32" fill="#EBB64F">
            <rect x="405" y="1090" width="270" height="8" rx="4" />
            <rect x="445" y="1142" width="190" height="7" rx="3.5" />
            <rect x="480" y="1192" width="120" height="6" rx="3" />
          </g>
        </svg>

        <div class="caption-box" style="bottom:250px;">
          <div class="caption-mask">
            <h2 id="c06-text" class="caption-text" style="color:#F6F1E7;">قَدْ ثَوَى هَادِئاً</h2>
          </div>
          <div id="c06-rule" class="caption-rule" style="background:#EBB64F;"></div>
        </div>
      </div>

      <!-- SHOT 07: CARRYING THE WEIGHT / BOULDER (14.85 -> 16.55s) — أَبُو الحَظِّ -->
      <div id="s07" class="scene clip" data-start="14.85" data-duration="1.75" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Sharp diagonal mountain slope -->
          <polygon points="0,1360 1080,680 1080,1920 0,1920" fill="#0C1A2A" />
          <line x1="0" y1="1360" x2="1080" y2="680" stroke="#E5A93C" stroke-width="5" opacity="0.4" />

          <!-- Moving uphill assembly (Hero + Rotating Cratered Boulder) -->
          <g transform="translate(460, 1070) rotate(-32)"><g id="s07-push-rig">
            <!-- Rotating Terracotta Sun Boulder -->
            <g id="s07-boulder" transform="translate(155, -155)">
              <circle r="158" fill="#D95932" />
              <circle cx="-48" cy="-42" r="24" fill="#AE3D1D" opacity="0.7" />
              <circle cx="52" cy="18" r="32" fill="#AE3D1D" opacity="0.6" />
              <circle cx="-18" cy="76" r="18" fill="#AE3D1D" opacity="0.65" />
              <path d="M -90,-110 A 158 158 0 0 1 112 -96" fill="none" stroke="#F8A16E" stroke-width="8" opacity="0.4" stroke-linecap="round" />
            </g>

            <!-- Hero pushing uphill (authentic leaning drive angle + flowing scarf) -->
            <g id="hero-push" transform="translate(-52, -16)">
              <!-- Effort sweat droplets -->
              <circle id="sweat-1" cx="-46" cy="-210" r="8" fill="#FFF8EC" opacity="0.85" />
              <circle id="sweat-2" cx="-82" cy="-240" r="6" fill="#FFF8EC" opacity="0.75" />
              <circle id="sweat-3" cx="-106" cy="-205" r="5" fill="#FFF8EC" opacity="0.65" />
              <!-- Flowing scarf -->
              <path id="s07-scarf" d="M -26,-178 Q -108,-182 -148,-132 Q -96,-126 -30,-138 Z" fill="#D95932" />
              <!-- Animated legs -->
              <path id="s07-leg-back" d="M -28,-38 L -84,32 L -116,102" fill="none" stroke="#0C1A2A" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />
              <path id="s07-leg-front" d="M -18,-38 L 28,28 L 12,102" fill="none" stroke="#0C1A2A" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />
              <!-- Cloaked forward-driving torso -->
              <path d="M -42,-160 L 22,-130 L -6,-20 L -62,-46 Z" fill="#0C1A2A" />
              <!-- Arms locked driving against boulder -->
              <path d="M 14,-128 L 88,-122 L 106,-116" fill="none" stroke="#0C1A2A" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" />
              <!-- Head leaning forward -->
              <circle cx="16" cy="-188" r="38" fill="#0C1A2A" />
            </g>
          </g></g>
        </svg>

        <div class="caption-box" style="bottom:235px;">
          <div class="caption-mask">
            <h2 id="c07-text" class="caption-text" style="color:#F6F1E7;font-size:84px;">أَبُو الحَظِّ</h2>
          </div>
          <div id="c07-rule" class="caption-rule" style="background:#EBB64F;"></div>
        </div>
      </div>

      <!-- SHOT 08: ASCENDING STAIRS (16.35 -> 17.55s) -->
      <div id="s08" class="scene clip" data-start="16.35" data-duration="1.25" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Golden horizon ribbon -->
          <rect x="0" y="0" width="1080" height="170" fill="#EBB64F" />
          ${stairSpeedLines}
          ${stairsSvg}

          <!-- Articulated Running/Climbing Hero -->
          <g transform="translate(360, 1080)"><g id="hero-climb">
            <path id="s08-scarf" d="M -6,-126 C -68,-144 -138,-122 -184,-98 C -132,-104 -74,-114 -10,-104 Z" fill="#EBB64F" />
            <path id="s08-leg-l" d="M 0,10 L -48,108 L -98,176" fill="none" stroke="#B84320" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
            <path id="s08-leg-r" d="M 0,10 L 58,92 L 32,188" fill="none" stroke="#E86238" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M -28,-116 L 28,-106 L 18,24 L -26,20 Z" fill="#D95932" />
            <path id="s08-arm-l" d="M -16,-96 L -88,-52 L -120,-96" fill="none" stroke="#B84320" stroke-width="23" stroke-linecap="round" stroke-linejoin="round" />
            <path id="s08-arm-r" d="M 20,-96 L 88,-136 L 116,-196" fill="none" stroke="#E86238" stroke-width="23" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="14" cy="-168" r="39" fill="#E86238" />
          </g></g>
        </svg>
      </div>

      <!-- SHOT 09A: THE FORGE HAMMER IMPACT (17.35 -> 18.35s) -->
      <div id="s09a" class="scene clip" data-start="17.35" data-duration="1.05" data-track-index="1">
        <svg id="s09a-svg" viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <defs>
            <radialGradient id="forgeGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFE0A3" stop-opacity="0.85" />
              <stop offset="32%" stop-color="#FF7F3D" stop-opacity="0.52" />
              <stop offset="68%" stop-color="#D95932" stop-opacity="0.18" />
              <stop offset="100%" stop-color="#D95932" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="ingotCoreGrad" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stop-color="#FFF2CC" stop-opacity="1" />
              <stop offset="60%" stop-color="#FF6D2E" stop-opacity="1" />
              <stop offset="100%" stop-color="#C9411A" stop-opacity="1" />
            </radialGradient>
          </defs>
          <!-- Forge floor -->
          <rect x="0" y="1330" width="1080" height="590" fill="#132236" />
          <line x1="0" y1="1330" x2="1080" y2="1330" stroke="#E5A93C" stroke-width="2" opacity="0.24" />

          <!-- Soft radial forge bloom centered on anvil ingot impact (680, 1098) -->
          <circle id="forge-glow" cx="680" cy="1098" r="460" fill="url(#forgeGlowGrad)" opacity="0.28" />
          <circle id="forge-flash" cx="680" cy="1098" r="145" fill="#FFF7DC" opacity="0" />
          <g transform="translate(680, 1098)">
            <circle id="forge-ring" cx="0" cy="0" r="26" fill="none" stroke="#FFF4CE" stroke-width="8" opacity="0" />
          </g>

          <!-- Sculpted Ivory Anvil -->
          <g transform="translate(680, 1210)">
            <ellipse cx="0" cy="126" rx="190" ry="18" fill="#07101C" opacity="0.65" />
            <path d="M -170,-92 L 175,-92 L 138,-36 L 88,-36 L 118,98 L 156,120 L -156,120 L -118,98 L -88,-36 L -128,-36 Z" fill="#F6F1E7" />
            <path d="M -170,-92 L 175,-92 L 160,-70 L -156,-70 Z" fill="#FFFFFF" />
            <path d="M -112,96 L 112,96 L 146,116 L -146,116 Z" fill="#DDD3C0" opacity="0.65" />
            <!-- Glowing ember ingot -->
            <rect id="forge-ingot" x="-86" y="-120" width="168" height="30" rx="13" fill="url(#ingotCoreGrad)" />
          </g>

          <!-- Sculpted Blacksmith Hero + Grounded Articulated Hammer Rig -->
          <g id="hero-forge" transform="translate(312, 1030)">
            <ellipse cx="10" cy="306" rx="115" ry="18" fill="#07101C" opacity="0.62" />
            <!-- Trailing dark cape -->
            <path d="M -38,-82 C -98,-26 -112,86 -82,190 L 22,190 L 18,-82 Z" fill="#0A1624" />
            <!-- Grounded heroic stance legs -->
            <path d="M -22,126 L -48,228 L -42,298" fill="none" stroke="#1E3149" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 24,126 L 68,224 L 82,298" fill="none" stroke="#EBB64F" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />
            <!-- Golden-trimmed tunic torso & dark leather smithing apron -->
            <path d="M -42,-92 L 42,-88 L 32,136 L -38,130 Z" fill="#EBB64F" />
            <path d="M -18,-62 L 36,-58 L 30,154 L -26,148 Z" fill="#0F1F32" opacity="0.88" />
            <line x1="-18" y1="-62" x2="-34" y2="-90" stroke="#D95932" stroke-width="8" stroke-linecap="round" />
            <line x1="28" y1="-58" x2="36" y2="-86" stroke="#D95932" stroke-width="8" stroke-linecap="round" />
            <!-- Back balance arm raised from left shoulder -->
            <path d="M -38,-74 L -102,-24 L -128,-54" fill="none" stroke="#C99432" stroke-width="23" stroke-linecap="round" stroke-linejoin="round" />
            <!-- Head with stylized hood/bandana -->
            <circle cx="8" cy="-152" r="42" fill="#EBB64F" />
            <path d="M -34,-154 C -36,-194 48,-194 46,-154 C 34,-166 -24,-166 -34,-154 Z" fill="#0C1A2A" />
            <rect x="-28" y="-176" width="66" height="8" rx="4" fill="#D95932" />

            <!-- Pivoting Right Shoulder, Arm & Heavy Forged Hammer (local pivot 32,-74 -> world 372,956) -->
            <g transform="translate(32, -74)"><g id="hammer-pivot">
              <!-- Upper arm + forearm gripping handle -->
              <path d="M 0,0 L 106,-28 L 190,-62" fill="none" stroke="#EBB64F" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" />
              <!-- Shoulder cap -->
              <circle cx="0" cy="0" r="15" fill="#EBB64F" />
              <!-- Long ash-wood handle angled cleanly to mallet -->
              <line x1="176" y1="-54" x2="322" y2="-130" stroke="#F6F1E7" stroke-width="15" stroke-linecap="round" />
              <!-- Gripping hand -->
              <circle cx="192" cy="-62" r="16" fill="#EBB64F" />
              <!-- Heavy forged mallet head perpendicular to handle -->
              <g transform="translate(322, -130) rotate(-27)">
                <rect x="-32" y="-58" width="64" height="116" rx="12" fill="#D95932" stroke="#F6F1E7" stroke-width="3.5" />
                <rect x="-32" y="34" width="64" height="24" rx="8" fill="#FFF2CC" opacity="0.72" />
              </g>
            </g></g>
          </g>
        </svg>
      </div>

      <!-- SHOT 09B: THE HOURGLASS (18.15 -> 19.95s) — يَنْتَظِرُ المُسْتَحِيلْ -->
      <div id="s09b" class="scene clip" data-start="18.15" data-duration="1.85" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <!-- Orbital Sundial Ring -->
          <circle cx="540" cy="830" r="356" fill="none" stroke="rgba(255,248,236,0.22)" stroke-width="6" />
          <path id="hg-arc" pathLength="100" d="M 540,474 A 356 356 0 1 1 539.9,474" fill="none" stroke="#FFF8EC" stroke-width="10" stroke-linecap="round" stroke-dasharray="100 120" stroke-dashoffset="100" />
          ${dialTicks}

          <!-- Ornate Sculpted Hourglass -->
          <g transform="translate(540, 830)">
            <!-- Glass chambers -->
            <path d="M -160,-228 L 160,-228 L 14,0 L 160,228 L -160,228 L -14,0 Z" fill="rgba(255,248,236,0.14)" stroke="#FFF8EC" stroke-width="10" stroke-linejoin="round" />
            <!-- Top draining golden sand -->
            <clipPath id="top-glass"><polygon points="-150,-220 150,-220 10,-6 -10,-6" /></clipPath>
            <rect id="sand-top" x="-160" y="-185" width="320" height="190" fill="#EBB64F" clip-path="url(#top-glass)" />
            <!-- Falling golden sand stream (clipped inside bottom chamber & BEHIND mound) -->
            <clipPath id="bot-glass"><polygon points="-10,6 10,6 150,220 -150,220" /></clipPath>
            <line id="sand-stream" x1="0" y1="-8" x2="0" y2="218" stroke="#EBB64F" stroke-width="9" stroke-linecap="round" clip-path="url(#bot-glass)" />
            <!-- Bottom accumulating sand mound rendered ON TOP of stream (driven cleanly in syncProcedural!) -->
            <polygon id="sand-bot" points="-156,222 156,222 0,208" fill="#EBB64F" clip-path="url(#bot-glass)" />
            <!-- Subtle specular glass reflection -->
            <path d="M -112,-198 L -28,-42" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.28" stroke-linecap="round" />
            <path d="M -118,196 L -44,64" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.22" stroke-linecap="round" />
            <!-- Midnight ebony brass-trimmed caps -->
            <rect x="-188" y="-254" width="376" height="32" rx="16" fill="#0C1A2A" />
            <rect x="-188" y="222" width="376" height="32" rx="16" fill="#0C1A2A" />
          </g>
        </svg>

        <div class="caption-box" style="bottom:240px;">
          <div class="caption-mask">
            <h2 id="c09b-text" class="caption-text" style="color:#FFF8EC;font-size:74px;">يَنْتَظِرُ المُسْتَحِيلْ</h2>
          </div>
          <div id="c09b-rule" class="caption-rule" style="background:#FFF8EC;"></div>
        </div>
      </div>

      <!-- SHOT 10: SUMMIT TRIUMPH (19.75 -> 21.65s) -->
      <div id="s10" class="scene clip" data-start="19.75" data-duration="1.95" data-track-index="1">
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <g transform="translate(540, 1120)"><g id="s10-rays">${sunburstRays}</g></g>

          <!-- Monumental Mountain Peak -->
          <polygon points="-80,1960 540,960 1160,1960" fill="#0C1A2A" />
          <polygon points="366,1242 540,960 714,1242 624,1282 540,1222 452,1286" fill="#0F4C54" />
          <polygon points="540,960 660,1152 575,1176 540,1112" fill="#18707B" opacity="0.55" />

          <!-- Triumphant Hero & Billowing Banner Flag -->
          <g transform="translate(540, 825)"><g id="hero-summit">
            <!-- Flagpole & Animated Waving Banner -->
            <rect x="64" y="-175" width="14" height="330" rx="7" fill="#0C1A2A" />
            <circle cx="71" cy="-182" r="14" fill="#EBB64F" />
            <path id="summit-flag" d="M 78,-168 Q 168,-192 256,-152 L 256,-34 Q 168,-68 78,-42 Z" fill="#D95932" />
            <path d="M 145,-140 L 178,-108 L 145,-76" fill="none" stroke="#FFF8EC" stroke-width="6" stroke-linecap="round" opacity="0.7" />
            <!-- Billowing heroic cape in peak wind -->
            <path id="s10-cape" d="M -26,-86 Q -114,-34 -156,42 Q -96,30 -24,28 Z" fill="#0F4C54" />

            <!-- Hero stance with raised victory fist -->
            <path d="M -22,38 L -52,122 L -46,165" fill="none" stroke="#0C1A2A" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 18,38 L 32,118 L 28,162" fill="none" stroke="#0C1A2A" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M -36,-96 L 34,-96 L 26,48 L -28,48 Z" fill="#0C1A2A" />
            <path id="s10-arm-flag" d="M 28,-82 L 71,-104" fill="none" stroke="#0C1A2A" stroke-width="21" stroke-linecap="round" />
            <path id="s10-arm-up" d="M -30,-84 L -92,-162 L -110,-232" fill="none" stroke="#0C1A2A" stroke-width="21" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="-4" cy="-144" r="36" fill="#0C1A2A" />
          </g></g>
        </svg>
      </div>

      <!-- SHOT 11: POETIC FINALE LOCKUP (21.45 -> 24.50s) — FULL 2-VERSE POEM -->
      <div id="s11" class="scene clip" data-start="21.45" data-duration="3.05" data-track-index="1">
        <!-- Corner atmospheric circles echoing Shot 01 -->
        <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%;">
          <circle cx="0" cy="0" r="240" fill="#EBB64F" opacity="0.92" />
          <circle cx="1080" cy="1920" r="240" fill="#D95932" opacity="0.92" />
          <circle cx="540" cy="960" r="460" fill="none" stroke="#E5A93C" stroke-width="1.5" opacity="0.16" />
        </svg>

        <div class="finale-wrap">
          <div class="caption-mask">
            <p id="f-l1" class="poem-line">وَمَطْلُوبَةٍ عِنْدَ ضِيقِ الفَتَى</p>
          </div>
          <div class="caption-mask">
            <p id="f-l2" class="poem-line poem-line-gold">يُنَادِي بِهَا مَنْ أَضَاعَ السَّبِيلْ</p>
          </div>

          <div id="f-div" class="poem-divider-wrap">${saduDiamondDivider}</div>

          <div class="caption-mask">
            <p id="f-l3" class="poem-line poem-line-light">وَفِي جَوْفِهَا قَدْ ثَوَى هَادِئاً</p>
          </div>
          <div class="caption-mask">
            <p id="f-l4" class="poem-line poem-line-gold">أَبُو الحَظِّ يَنْتَظِرُ المُسْتَحِيلْ</p>
          </div>

          <div id="f-attr" class="poem-attribution">خط عام الإبل · وزارة الثقافة</div>
        </div>
      </div>

      <!-- Subtle cinema frame & vignette + global deterministic FX Canvas -->
      <div class="editorial-frame"></div>
      <div class="vignette"></div>
      <canvas id="fx-canvas" width="${width}" height="${height}"></canvas>
    </div>

    <script>
      (function () {
        // Deterministic Mulberry32 PRNG — ZERO Math.random() anywhere!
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

        function smoothstep(e0, e1, x) {
          const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1)));
          return t * t * (3 - 2 * t);
        }

        // Pre-seed all FX particles deterministically
        const fxCanvas = document.getElementById('fx-canvas');
        const ctx = fxCanvas.getContext('2d');
        const W = ${width};
        const H = ${height};

        const dustRng = createRng(101);
        const dust = Array.from({ length: 48 }, () => ({
          x: dustRng() * W,
          y: dustRng() * H,
          r: 1.5 + dustRng() * 3.8,
          sp: 18 + dustRng() * 36,
          ph: dustRng() * Math.PI * 2,
          al: 0.25 + dustRng() * 0.45,
        }));

        const sparkRng = createRng(1778);
        const sparks = Array.from({ length: 34 }, () => {
          const ang = -Math.PI * 0.92 + sparkRng() * Math.PI * 0.84;
          const speed = 380 + sparkRng() * 760;
          return {
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            len: 18 + sparkRng() * 38,
            col: sparkRng() > 0.35 ? '#FFE7A3' : '#FF7B3D',
          };
        });

        const confRng = createRng(1980);
        const confPalette = ['#EBB64F', '#D95932', '#0F4C54', '#0C1A2A', '#FFF8EC'];
        const confetti = Array.from({ length: 62 }, () => ({
          x: confRng() * W,
          yStart: 120 + confRng() * 680,
          vx: (confRng() - 0.5) * 280,
          vy: 140 + confRng() * 340,
          rot: confRng() * 360,
          rotSpd: (confRng() - 0.5) * 320,
          w: 14 + confRng() * 14,
          h: 22 + confRng() * 24,
          col: confPalette[Math.floor(confRng() * confPalette.length)],
        }));

        const starsRng = createRng(2145);
        const stars = Array.from({ length: 42 }, () => ({
          x: starsRng() * W,
          y: starsRng() * H,
          r: 1.5 + starsRng() * 3.2,
          ph: starsRng() * Math.PI * 2,
        }));

        // Maze polyline interpolation for exact glowing beacon movement
        const mazePts = [
          [135, 1248], [135, 1120], [270, 1120], [270, 860], [135, 860], [135, 732],
          [405, 732], [405, 988], [675, 988], [675, 604], [405, 604], [405, 476],
          [810, 476], [810, 732], [945, 732],
        ];
        const mazeLens = [0];
        let totalMazeLen = 0;
        for (let i = 1; i < mazePts.length; i++) {
          totalMazeLen += Math.hypot(mazePts[i][0] - mazePts[i - 1][0], mazePts[i][1] - mazePts[i - 1][1]);
          mazeLens.push(totalMazeLen);
        }
        function sampleMaze(u) {
          const target = Math.max(0, Math.min(1, u)) * totalMazeLen;
          for (let i = 1; i < mazePts.length; i++) {
            if (target <= mazeLens[i]) {
              const seg = (target - mazeLens[i - 1]) / (mazeLens[i] - mazeLens[i - 1] || 1);
              return [
                mazePts[i - 1][0] + (mazePts[i][0] - mazePts[i - 1][0]) * seg,
                mazePts[i - 1][1] + (mazePts[i][1] - mazePts[i - 1][1]) * seg,
              ];
            }
          }
          return mazePts[mazePts.length - 1];
        }

        // Dynamic SVG procedural animation & Canvas FX updated strictly from timeline time t
        function syncProcedural(t) {
          ctx.clearRect(0, 0, W, H);

          // 1. Subtle golden atmospheric dust motes across opening, pillars & serenity
          if (t < 15.2) {
            const isLightBg = t < 2.8 || (t > 12.1 && t < 15.05);
            const alpha = t < 15.05 ? 0.85 : 0;
            for (const d of dust) {
              const x = (d.x + Math.sin(t * 0.55 + d.ph) * 44 + W) % W;
              const y = ((d.y - t * d.sp) % H + H) % H;
              ctx.fillStyle = isLightBg
                ? 'rgba(15, 76, 84, ' + (d.al * 0.25 * alpha).toFixed(3) + ')'
                : 'rgba(246, 224, 166, ' + (d.al * 0.55 * alpha).toFixed(3) + ')';
              ctx.beginPath();
              ctx.arc(x, y, d.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 2. Shot 02 scarf flutter
          const scarf2 = document.getElementById('s02-scarf');
          if (scarf2 && t >= 2.5 && t <= 5.8) {
            const f = Math.sin(t * 5.2) * 14;
            scarf2.setAttribute('d', 'M 10,-118 Q ' + (76 + f * 0.4) + ',' + (-96 + f) + ' ' + (96 + f) + ',' + (-34 + f * 0.6) + ' Q 62,-44 26,-62 Z');
          }

          // 2b. Shot 03 laser-centered concentric acoustic rings (zero SVG transformOrigin quirks!)
          if (t >= 5.35 && t <= 7.75) {
            const rings = document.querySelectorAll('.call-ring');
            rings.forEach((el, i) => {
              const local = t - (5.5 + i * 0.14);
              if (local <= 0 || local >= 1.6) {
                el.setAttribute('opacity', '0');
                return;
              }
              const p = local / 1.6;
              const eased = 1 - Math.pow(1 - p, 2.2);
              const r = 110 + eased * 680;
              const op = Math.max(0, (1 - p) * 0.78);
              el.setAttribute('r', r.toFixed(1));
              el.setAttribute('opacity', op.toFixed(3));
            });
          }

          // 3. Shot 04 Maze Beacon exact polyline tracking
          const beacon = document.getElementById('maze-beacon');
          if (beacon && t >= 7.35 && t <= 10.45) {
            const u = smoothstep(7.72, 9.65, t);
            const [bx, by] = sampleMaze(u);
            beacon.setAttribute('transform', 'translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ')');
          }

          // 3b. Shot 05 laser-centered concentric portal tunnel scaling
          if (t >= 10.1 && t <= 12.35) {
            const rings = document.querySelectorAll('.portal-ring');
            rings.forEach((el, idx) => {
              const baseR = Number(el.getAttribute('data-base-r') || '400');
              const lt = Math.max(0, t - 10.18 - idx * 0.055);
              const p = Math.min(1, lt / 1.9);
              const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
              const r = baseR * (0.48 + eased * 1.18);
              el.setAttribute('r', r.toFixed(1));
            });
          }

          // 4. Shot 06 Calm Waves parallax
          const w1 = document.getElementById('wave-1');
          const w2 = document.getElementById('wave-2');
          const w3 = document.getElementById('wave-3');
          if (w1 && t >= 11.9 && t <= 15.2) {
            const dx1 = Math.sin(t * 1.05) * 48;
            const dx2 = Math.cos(t * 0.85) * 62;
            const dx3 = Math.sin(t * 0.7 + 1.1) * 40;
            w1.setAttribute('transform', 'translate(' + dx1.toFixed(1) + ',0)');
            w2.setAttribute('transform', 'translate(' + dx2.toFixed(1) + ',0)');
            w3.setAttribute('transform', 'translate(' + dx3.toFixed(1) + ',0)');
          }

          // 5. Shot 07 Boulder rotation & cyclic pushing legs + sweat puffs
          if (t >= 14.7 && t <= 16.7) {
            const lt = t - 14.85;
            const boulder = document.getElementById('s07-boulder');
            if (boulder) {
              boulder.setAttribute('transform', 'translate(155, -155) rotate(' + (lt * 95).toFixed(1) + ')');
            }
            const stride = Math.sin(lt * 7.5) * 28;
            const lb = document.getElementById('s07-leg-back');
            const lf = document.getElementById('s07-leg-front');
            if (lb && lf) {
              lb.setAttribute('d', 'M -28,-38 L ' + (-78 + stride).toFixed(1) + ',32 L ' + (-106 + stride * 1.2).toFixed(1) + ',102');
              lf.setAttribute('d', 'M -18,-38 L ' + (22 - stride).toFixed(1) + ',28 L ' + (8 - stride * 1.2).toFixed(1) + ',102');
            }
          }

          // 6. Shot 08 Stairs energetic running/climbing cycle + trailing wind scarf flutter
          if (t >= 16.25 && t <= 17.65) {
            const lt = t - 16.35;
            const ph = lt * 12.5;
            const s1 = Math.sin(ph) * 42;
            const s2 = Math.cos(ph) * 18;
            const ll = document.getElementById('s08-leg-l');
            const lr = document.getElementById('s08-leg-r');
            const al = document.getElementById('s08-arm-l');
            const ar = document.getElementById('s08-arm-r');
            const sc8 = document.getElementById('s08-scarf');
            if (ll && lr) {
              ll.setAttribute('d', 'M 0,10 L ' + (-42 + s1).toFixed(1) + ',' + (104 - s2).toFixed(1) + ' L ' + (-86 + s1 * 1.1).toFixed(1) + ',' + (176 - Math.max(0, s2)).toFixed(1));
              lr.setAttribute('d', 'M 0,10 L ' + (48 - s1).toFixed(1) + ',' + (94 + s2).toFixed(1) + ' L ' + (24 - s1 * 1.1).toFixed(1) + ',' + (182 - Math.max(0, -s2)).toFixed(1));
            }
            if (al && ar) {
              al.setAttribute('d', 'M -16,-96 L ' + (-78 - s1 * 0.6).toFixed(1) + ',-52 L ' + (-106 - s1 * 0.8).toFixed(1) + ',-96');
              ar.setAttribute('d', 'M 20,-96 L ' + (78 + s1 * 0.6).toFixed(1) + ',-132 L ' + (108 + s1 * 0.8).toFixed(1) + ',-190');
            }
            if (sc8) {
              const wf = Math.sin(ph * 1.1) * 12;
              sc8.setAttribute('d', 'M -6,-126 C -68,' + (-144 + wf * 0.5).toFixed(1) + ' -138,' + (-122 - wf).toFixed(1) + ' -188,' + (-98 + wf * 0.8).toFixed(1) + ' C -132,' + (-102 - wf * 0.5).toFixed(1) + ' -74,' + (-112 + wf * 0.3).toFixed(1) + ' -10,-104 Z');
            }
          }

          // 7. Shot 09A Hammer shoulder-locked rotation + Blazing Forge Sparks at anvil strike t = 17.78s!
          const hp = document.getElementById('hammer-pivot');
          if (hp && t >= 17.25 && t <= 18.45) {
            let deg = -24;
            if (t < 17.61) {
              const p = Math.max(0, Math.min(1, (t - 17.36) / 0.25));
              const e = 1 - Math.pow(1 - p, 2);
              deg = -24 + (-68 - -24) * e;
            } else if (t <= 17.78) {
              const p = (t - 17.61) / 0.17;
              const e = p * p * p;
              deg = -68 + (35 - -68) * e;
            } else {
              // Subtle recoil bounce after impact
              const r = Math.min(1, (t - 17.78) / 0.22);
              deg = 35 - Math.sin(r * Math.PI) * 5 * (1 - r);
            }
            hp.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ')');
          }
          if (t >= 17.78 && t <= 18.45) {
            const dt = t - 17.78;
            const fade = Math.max(0, 1 - dt / 0.62);
            // White-hot glowing impact core drawn directly on canvas
            if (dt < 0.28) {
              const glowR = 56 + dt * 620;
              const grad = ctx.createRadialGradient(680, 1096, 6, 680, 1096, glowR);
              const ga = (1 - dt / 0.28) * 0.85;
              grad.addColorStop(0, 'rgba(255, 250, 224, ' + ga.toFixed(3) + ')');
              grad.addColorStop(0.35, 'rgba(255, 168, 76, ' + (ga * 0.58).toFixed(3) + ')');
              grad.addColorStop(1, 'rgba(217, 89, 50, 0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(680, 1096, glowR, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.lineCap = 'round';
            for (const sp of sparks) {
              const x = 680 + sp.vx * dt;
              const y = 1096 + sp.vy * dt + 0.5 * 980 * dt * dt;
              const x0 = x - sp.vx * 0.048;
              const y0 = y - (sp.vy + 980 * dt) * 0.048;
              ctx.strokeStyle = sp.col;
              ctx.globalAlpha = Math.min(1, fade * 1.15);
              ctx.lineWidth = 6.2 * fade + 1.4;
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo(x, y);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }

          // 7b. Shot 09B Hourglass seamless sand mound & stream (zero gap, zero poking stick!)
          if (t >= 18.1 && t <= 20.0) {
            const p = Math.max(0, Math.min(1, (t - 18.25) / 1.55));
            const moundTopY = 212 - p * 124; // rises cleanly from base y=222 up to y=88
            const sb = document.getElementById('sand-bot');
            const ss = document.getElementById('sand-stream');
            if (sb) {
              sb.setAttribute('points', '-156,222 156,222 0,' + moundTopY.toFixed(1));
            }
            if (ss) {
              ss.setAttribute('y2', (moundTopY + 12).toFixed(1));
            }
          }

          // 8. Shot 10 Summit Flag sine-wave cloth, cape flutter, concentric sunburst rotation & confetti
          const flagEl = document.getElementById('summit-flag');
          if (flagEl && t >= 19.65 && t <= 21.75) {
            const wv = Math.sin(t * 7.8) * 16;
            const lt = t - 19.75;
            flagEl.setAttribute('d',
              'M 78,-168 Q 168,' + (-194 + wv).toFixed(1) + ' 262,' + (-152 - wv * 0.8).toFixed(1) +
              ' L 262,' + (-34 - wv * 0.8).toFixed(1) + ' Q 168,' + (-68 + wv).toFixed(1) + ' 78,-42 Z'
            );
            const cape10 = document.getElementById('s10-cape');
            if (cape10) {
              const cw = Math.sin(t * 6.5) * 14;
              cape10.setAttribute('d', 'M -26,-86 Q -114,' + (-34 + cw).toFixed(1) + ' -158,' + (42 - cw * 0.6).toFixed(1) + ' Q -96,' + (30 + cw * 0.4).toFixed(1) + ' -24,28 Z');
            }
            const rays10 = document.getElementById('s10-rays');
            if (rays10) {
              rays10.setAttribute('transform', 'rotate(' + (-10 + lt * 14).toFixed(2) + ')');
            }
            for (const c of confetti) {
              const cx = c.x + c.vx * lt * 0.55;
              const cy = c.yStart + c.vy * lt * 0.82 - 220 * Math.max(0, 0.35 - lt);
              if (cy < -40 || cy > H + 40) continue;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(((c.rot + c.rotSpd * lt) * Math.PI) / 180);
              ctx.fillStyle = c.col;
              ctx.globalAlpha = Math.max(0, Math.min(1, 1 - Math.max(0, lt - 1.45) / 0.45));
              ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
              ctx.restore();
            }
            ctx.globalAlpha = 1;
          }

          // 9. Shot 11 Celestial starlight bokeh twinkling softly behind full poem finale
          if (t >= 21.35) {
            const fi = smoothstep(21.45, 22.1, t);
            for (const st of stars) {
              const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + st.ph), 2);
              ctx.fillStyle = 'rgba(246, 224, 166, ' + (tw * 0.55 * fi).toFixed(3) + ')';
              ctx.beginPath();
              ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        function buildTimeline() {
          const tl = gsap.timeline({ paused: true });

          // ── SHOT 01: PORTAL (0.0 -> 2.85s) — وَمَطْلُوبَةٍ ──
          tl.fromTo('#s01-ring-outer', { scale: 0.35, opacity: 0, transformOrigin: 'center center' }, { scale: 1, opacity: 1, duration: 0.85, ease: 'expo.out' }, 0.05);
          tl.fromTo('#s01-ring-mid', { scale: 0.25, opacity: 0, transformOrigin: 'center center' }, { scale: 1, opacity: 1, duration: 0.82, ease: 'back.out(1.4)' }, 0.18);
          tl.fromTo('#s01-core', { scale: 0.1, opacity: 0, transformOrigin: 'center center' }, { scale: 1, opacity: 1, duration: 0.72, ease: 'back.out(1.7)' }, 0.32);
          tl.fromTo('#s01-compass', { rotation: 0, transformOrigin: 'center center' }, { rotation: 55, duration: 2.85, ease: 'none' }, 0);
          tl.fromTo('#s01-ring-trim', { rotation: -20, transformOrigin: 'center center' }, { rotation: 75, duration: 2.85, ease: 'none' }, 0);
          tl.fromTo('#c01-text', { yPercent: 115, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.62, ease: 'expo.out' }, 0.92);
          tl.fromTo('#c01-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'expo.out' }, 1.15);

          // ── SHOT 02: CLOSING PILLARS (2.65 -> 5.65s) — عِنْدَ ضِيقِ الفَتَى ──
          tl.to('#s02', { opacity: 1, duration: 0.32, ease: 'power2.inOut' }, 2.65);
          tl.fromTo('#pillar-left', { x: -240 }, { x: 0, duration: 1.45, ease: 'power3.inOut' }, 2.7);
          tl.fromTo('#pillar-right', { x: 240 }, { x: 0, duration: 1.45, ease: 'power3.inOut' }, 2.7);
          tl.fromTo('#hero-brace', { scale: 0.9, y: 22, transformOrigin: 'center center' }, { scale: 1.0, y: 0, duration: 0.8, ease: 'expo.out' }, 2.72);
          tl.fromTo('#c02-text', { yPercent: 115, opacity: 0, filter: 'blur(6px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.55, ease: 'expo.out' }, 2.95);
          tl.fromTo('#c02-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.48, ease: 'expo.out' }, 3.18);

          // ── SHOT 03: THE CALL (5.45 -> 7.65s) — يُنَادِي بِهَا ── (rings driven deterministically in syncProcedural!)
          tl.to('#s03', { opacity: 1, duration: 0.28, ease: 'power2.out' }, 5.45);
          tl.fromTo('#hero-call', { y: 46, scale: 0.92, transformOrigin: 'center center' }, { y: 0, scale: 1.02, duration: 0.85, ease: 'back.out(1.4)' }, 5.50);
          tl.fromTo('#c03-text', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.48, ease: 'expo.out' }, 5.72);
          tl.fromTo('#c03-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: 'expo.out' }, 5.92);

          // ── SHOT 04: THE LOST LABYRINTH (7.45 -> 10.35s) — مَنْ أَضَاعَ السَّبِيلْ ──
          tl.fromTo('#s04', { clipPath: 'inset(100% 0 0 0)', opacity: 1 }, { clipPath: 'inset(0% 0 0 0)', opacity: 1, duration: 0.42, ease: 'expo.inOut' }, 7.45);
          tl.to('#maze-path', { strokeDashoffset: 0, autoRound: false, duration: 1.92, ease: 'power1.inOut' }, 7.72);
          tl.to('#maze-goal', { opacity: 1, scale: 1.15, duration: 0.4, ease: 'back.out(1.8)', transformOrigin: 'center center' }, 9.55);
          tl.fromTo('#c04-text', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.52, ease: 'expo.out' }, 7.82);
          tl.fromTo('#c04-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'expo.out' }, 8.05);

          // ── SHOT 05: PORTAL TUNNEL (10.15 -> 12.25s) — وَفِي جَوْفِهَا ── (rings driven deterministically in syncProcedural!)
          tl.fromTo('#s05', { clipPath: 'circle(0% at 50% 46%)', opacity: 1 }, { clipPath: 'circle(125% at 50% 46%)', opacity: 1, duration: 0.52, ease: 'expo.inOut' }, 10.15);
          tl.fromTo('#c05-plate', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.46, ease: 'expo.out' }, 10.38);
          tl.fromTo('#c05-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'expo.out' }, 10.58);

          // ── SHOT 06: SERENITY SUN & WAVES (12.05 -> 15.05s) — قَدْ ثَوَى هَادِئاً ──
          tl.to('#s06', { opacity: 1, duration: 0.48, ease: 'power2.inOut' }, 12.05);
          tl.fromTo('#sun-disc', { y: 90, opacity: 0.6 }, { y: 0, opacity: 1, duration: 2.4, ease: 'power2.out' }, 12.1);
          tl.fromTo('#sun-corona-1, #sun-corona-2', { scale: 0.85, transformOrigin: '540px 840px' }, { scale: 1.12, duration: 2.8, ease: 'sine.inOut' }, 12.1);
          tl.fromTo('#birds-group', { x: -80, y: 20 }, { x: 140, y: -35, duration: 2.9, ease: 'none' }, 12.1);
          tl.fromTo('#c06-text', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.56, ease: 'expo.out' }, 12.32);
          tl.fromTo('#c06-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.48, ease: 'expo.out' }, 12.56);

          // ── SHOT 07: BOULDER PUSH (14.85 -> 16.55s) — أَبُو الحَظِّ ──
          tl.to('#s07', { opacity: 1, duration: 0.28, ease: 'power2.out' }, 14.85);
          tl.fromTo('#s07-push-rig', { x: -120, y: 78 }, { x: 145, y: -92, duration: 1.7, ease: 'none' }, 14.85);
          tl.fromTo('#sweat-1, #sweat-2, #sweat-3', { opacity: 0, y: 12 }, { opacity: 0.9, y: -18, duration: 0.5, stagger: 0.14, ease: 'power2.out' }, 15.1);
          tl.fromTo('#c07-text', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.44, ease: 'expo.out' }, 15.05);
          tl.fromTo('#c07-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.36, ease: 'expo.out' }, 15.22);

          // ── SHOT 08: CLIMBING STAIRS (16.35 -> 17.55s) ──
          tl.fromTo('#s08', { clipPath: 'inset(0 0 0 100%)', opacity: 1 }, { clipPath: 'inset(0 0 0 0%)', opacity: 1, duration: 0.3, ease: 'expo.out' }, 16.35);
          tl.fromTo('#hero-climb', { x: -140, y: 110 }, { x: 260, y: -185, duration: 1.2, ease: 'power1.inOut' }, 16.35);
          tl.fromTo('.speed-streak', { x: 180 }, { x: -340, duration: 1.15, ease: 'none' }, 16.35);

          // ── SHOT 09A: FORGE HAMMER IMPACT (17.35 -> 18.35s) — STRIKE AT 17.78s! ── (hammer-pivot locked via SVG transform in syncProcedural!)
          tl.to('#s09a', { opacity: 1, duration: 0.16, ease: 'power2.out' }, 17.35);
          tl.fromTo('#forge-ring', { attr: { r: 26 }, opacity: 0.95 }, { attr: { r: 295 }, opacity: 0, duration: 0.45, ease: 'expo.out', immediateRender: false }, 17.78);
          tl.fromTo('#forge-flash', { opacity: 0.92 }, { opacity: 0, duration: 0.22, ease: 'power3.out', immediateRender: false }, 17.78);
          tl.fromTo('#forge-glow', { opacity: 0.28 }, { opacity: 0.95, duration: 0.08, ease: 'power2.out', immediateRender: false }, 17.78);
          tl.to('#forge-glow', { opacity: 0.32, duration: 0.38, ease: 'power2.out' }, 17.86);
          // Micro impact camera shake
          tl.fromTo('#s09a-svg', { x: 0, y: 0 }, { x: -10, y: 12, duration: 0.04, immediateRender: false }, 17.78);
          tl.to('#s09a-svg', { x: 7, y: -7, duration: 0.05 }, 17.82);
          tl.to('#s09a-svg', { x: 0, y: 0, duration: 0.08 }, 17.87);

          // ── SHOT 09B: HOURGLASS (18.15 -> 19.95s) — يَنْتَظِرُ المُسْتَحِيلْ ── (sand-bot/stream driven seamlessly in syncProcedural!)
          tl.fromTo('#s09b', { clipPath: 'circle(0% at 50% 44%)', opacity: 1 }, { clipPath: 'circle(125% at 50% 44%)', opacity: 1, duration: 0.36, ease: 'expo.inOut' }, 18.15);
          tl.to('#hg-arc', { strokeDashoffset: 0, autoRound: false, duration: 1.45, ease: 'power1.inOut' }, 18.28);
          tl.fromTo('#sand-top', { y: 0 }, { y: 155, duration: 1.55, ease: 'none' }, 18.25);
          tl.fromTo('#c09b-text', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'expo.out' }, 18.28);
          tl.fromTo('#c09b-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.38, ease: 'expo.out' }, 18.45);

          // ── SHOT 10: SUMMIT TRIUMPH (19.75 -> 21.65s) ── (sunburst rays rotated in syncProcedural around (0,0)!)
          tl.to('#s10', { opacity: 1, duration: 0.28, ease: 'power2.out' }, 19.75);
          tl.fromTo('#hero-summit', { y: 65, scale: 0.9, transformOrigin: 'center center' }, { y: 0, scale: 1.0, duration: 0.65, ease: 'back.out(1.6)' }, 19.8);

          // ── SHOT 11: FULL POEM FINALE LOCKUP (21.45 -> 24.50s) ──
          tl.fromTo('#s11', { clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 0.56, ease: 'expo.inOut' }, 21.45);
          tl.fromTo('#f-l1', { yPercent: 115, opacity: 0, filter: 'blur(6px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.48, ease: 'expo.out' }, 21.68);
          tl.fromTo('#f-l2', { yPercent: 115, opacity: 0, filter: 'blur(6px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.48, ease: 'expo.out' }, 21.86);
          tl.fromTo('#f-div', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.45, ease: 'expo.out' }, 22.02);
          tl.fromTo('#f-l3', { yPercent: 115, opacity: 0, filter: 'blur(6px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.48, ease: 'expo.out' }, 22.14);
          tl.fromTo('#f-l4', { yPercent: 115, opacity: 0, filter: 'blur(6px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.48, ease: 'expo.out' }, 22.30);
          tl.fromTo('#f-attr', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, 22.48);

          // Bind procedural Canvas & SVG updates directly to timeline time on every seek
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
    sceneCount: 11,
    fontFamily: 'The Year of the Camel',
  };
}
