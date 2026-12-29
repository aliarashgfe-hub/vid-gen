import fs from 'node:fs';
import path from 'node:path';
import { FORMAT_SPECS, type ProductionProject, type VideoFormat } from '../../src/shared/types.ts';
import { COMPOSITIONS_DIR, PUBLIC_DIR, resolveInside } from '../config.ts';
import { buildMotionRuntimeScript } from './motionRuntime.ts';
import { buildThreeProductSceneScript } from './threeProductScene.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface CinematicDemoBuildResult {
  id: string;
  projectDir: string;
  indexUrl: string;
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  elementCount: number;
  sceneCount: number;
  hasThreeJs3D: boolean;
  bpm: number;
}

/**
 * Builds the flagship 10-second HyperFrames + GSAP + Three.js + Canvas + SVG
 * Cinematic Motion Graphics Demonstration (NOT a slideshow!).
 * Features 85+ independently choreographed elements across 4 distinct visual scenes,
 * a real 10-part Three.js 3D product reveal with lid disassembly, 650 3D particles,
 * 18 orbiting coffee beans, 3 gyroscope rings, 72 beat-synced radial waveform bars,
 * animated SVG monogram stroke-draw, masked Arabic kinetic typography, and deterministic
 * frame rendering via HyperFrames `hf-seek` + paused GSAP timeline.
 */
export function buildCinematicMotionDemo(opts: {
  project: ProductionProject;
  format?: VideoFormat;
  demoId?: string;
}): CinematicDemoBuildResult {
  const fmtKey = opts.format ?? '16:9';
  const baseFmt = FORMAT_SPECS[fmtKey];
  // Use crisp 1280x720 for 16:9 or 720x1280 for 9:16 (fast, razor-sharp headless WebGL render)
  const width = fmtKey === '16:9' ? 1280 : fmtKey === '9:16' ? 720 : fmtKey === '4:5' ? 864 : 960;
  const height = fmtKey === '16:9' ? 720 : fmtKey === '9:16' ? 1280 : fmtKey === '4:5' ? 1080 : 960;
  const isPortrait = height > width;
  const fps = 30;
  const durationSec = 11.0;
  const bpm = 120;

  const id = (opts.demoId ?? 'cinematic-demo').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  const projectDir = resolveInside(COMPOSITIONS_DIR, id);
  const assetsDir = path.join(projectDir, 'assets');
  const fontsDir = path.join(assetsDir, 'fonts');
  const vendorDir = path.join(assetsDir, 'vendor');
  fs.mkdirSync(fontsDir, { recursive: true });
  fs.mkdirSync(vendorDir, { recursive: true });

  // Copy local vendor bundles & Arabic fonts into composition assets/ (100% offline/deterministic!)
  const publicVendor = path.join(PUBLIC_DIR, 'vendor');
  for (const jsFile of ['gsap.min.js', 'three.iife.min.js']) {
    const src = path.join(publicVendor, jsFile);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(vendorDir, jsFile));
  }
  const publicFonts = path.join(publicVendor, 'fonts');
  if (fs.existsSync(publicFonts)) {
    for (const f of fs.readdirSync(publicFonts)) {
      fs.copyFileSync(path.join(publicFonts, f), path.join(fontsDir, f));
    }
  }

  const brandAr = opts.project.brief.brandNameAr || 'دار دجلة';
  const brandEn = opts.project.brief.brandNameEn || 'Dar Dijlah';
  const accent = opts.project.brief.accentColor || '#E6B86A';
  const ink = '#F4F1EA';
  const ctaText = opts.project.brief.callToAction || 'اطلب إصدار الصباح الآن';

  // Build 48 architectural kinetic light bars for Scene 01 hook
  const hookBarsMarkup = Array.from({ length: 48 }, (_, i) => {
    const pct = ((i / 47) * 100).toFixed(2);
    const barH = i % 6 === 0 ? 100 : i % 3 === 0 ? 72 : 44;
    const isGold = i % 8 === 0;
    return `<div class="hook-bar" data-idx="${i}" style="left:${pct}%;height:${barH}%;background:${isGold ? accent : 'rgba(244,241,234,0.22)'};"></div>`;
  }).join('');

  // Build 28 diagonal dynamic ribbons for Scene 03 kinetic peak
  const ribbonMarkup = Array.from({ length: 28 }, (_, i) => {
    const top = ((i / 27) * 104 - 2).toFixed(2);
    const h = i % 4 === 0 ? 3 : 1.5;
    const col = i % 5 === 0 ? accent : 'rgba(244,241,234,0.2)';
    return `<div class="kin-ribbon" data-ridx="${i}" style="top:${top}%;height:${h}px;background:${col};"></div>`;
  }).join('');

  // Build 12 architectural corner ticks & grid lines
  const gridLinesMarkup = Array.from({ length: 12 }, (_, i) => {
    const x = ((i / 11) * 100).toFixed(2);
    return `<div class="persp-line" style="left:${x}%;"></div>`;
  }).join('');

  const motionRuntimeJs = buildMotionRuntimeScript();
  const threeSceneJs = buildThreeProductSceneScript({
    canvasId: 'three-product-canvas',
    brandNameAr: brandAr,
    brandNameEn: brandEn,
    accentColor: accent,
    width,
    height,
    sceneStartSec: 1.9,
    sceneDurationSec: 4.3,
  });

  const headlineSize = isPortrait ? 58 : 76;
  const kineticWordSize = isPortrait ? 84 : 118;
  const brandLockupSize = isPortrait ? 70 : 94;

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(brandAr)} — Cinematic Motion Demo</title>
    <style>
      @font-face {
        font-family: 'Noto Kufi Arabic';
        src: url('assets/fonts/NotoKufiArabic-Regular.ttf') format('truetype');
        font-weight: 400;
        font-display: block;
      }
      @font-face {
        font-family: 'Noto Kufi Arabic';
        src: url('assets/fonts/NotoKufiArabic-Bold.ttf') format('truetype');
        font-weight: 700;
        font-display: block;
      }
      @font-face {
        font-family: 'Noto Sans Arabic';
        src: url('assets/fonts/NotoSansArabic-Regular.ttf') format('truetype');
        font-weight: 400;
        font-display: block;
      }
      @font-face {
        font-family: 'Noto Sans Arabic';
        src: url('assets/fonts/NotoSansArabic-Bold.ttf') format('truetype');
        font-weight: 700;
        font-display: block;
      }
      @font-face {
        font-family: 'DejaVu Sans Mono';
        src: url('assets/fonts/DejaVuSansMono.ttf') format('truetype');
        font-weight: 400;
        font-display: block;
      }

      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: #07090C;
        color: ${ink};
        font-family: 'Noto Sans Arabic', sans-serif;
      }

      #root {
        position: relative;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: radial-gradient(circle at 50% 45%, #161A22 0%, #090B0F 65%, #050608 100%);
      }

      .scene-layer {
        position: absolute;
        inset: 0;
        overflow: hidden;
      }

      /* Global ambient particle canvas & subtle frame vignette */
      #global-particles {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 4;
        pointer-events: none;
      }

      .cinema-frame-border {
        position: absolute;
        inset: 28px;
        border: 1px solid rgba(255,255,255,0.08);
        pointer-events: none;
        z-index: 40;
      }
      .corner-tick {
        position: absolute;
        width: 18px;
        height: 18px;
        border-color: ${accent};
        border-style: solid;
        z-index: 41;
      }
      .ct-tl { top: 27px; left: 27px; border-width: 2px 0 0 2px; }
      .ct-tr { top: 27px; right: 27px; border-width: 2px 2px 0 0; }
      .ct-bl { bottom: 27px; left: 27px; border-width: 0 0 2px 2px; }
      .ct-br { bottom: 27px; right: 27px; border-width: 0 2px 2px 0; }

      .beat-flash {
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 50% 50%, ${accent}33 0%, transparent 65%);
        z-index: 35;
        pointer-events: none;
        opacity: 0;
      }

      /* ─── SCENE 01: DRAMATIC GEOMETRIC HOOK ─── */
      #scene-01 {
        z-index: 10;
        background: radial-gradient(ellipse at 50% 62%, #1D1812 0%, #0A0C10 62%, #050608 100%);
      }
      .persp-floor {
        position: absolute;
        left: -20%;
        right: -20%;
        bottom: -8%;
        height: 55%;
        perspective: 520px;
      }
      .persp-plane {
        position: relative;
        width: 100%;
        height: 100%;
        transform: rotateX(68deg);
        transform-origin: center bottom;
      }
      .persp-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: linear-gradient(180deg, transparent 0%, ${accent}55 45%, ${accent}18 100%);
      }
      .hook-bars-wrap {
        position: absolute;
        inset-inline: 7%;
        top: 50%;
        height: 46%;
        transform: translateY(-50%);
        opacity: 0.46;
        -webkit-mask-image: radial-gradient(ellipse 42% 65% at 50% 50%, transparent 0%, transparent 32%, black 88%);
        mask-image: radial-gradient(ellipse 42% 65% at 50% 50%, transparent 0%, transparent 32%, black 88%);
      }
      .hook-bar {
        position: absolute;
        bottom: 0;
        width: 2px;
        transform-origin: center bottom;
      }
      .hook-orb {
        position: absolute;
        left: 50%;
        top: 50%;
        width: ${isPortrait ? 440 : 540}px;
        height: ${isPortrait ? 440 : 540}px;
        margin-left: ${isPortrait ? -220 : -270}px;
        margin-top: ${isPortrait ? -220 : -270}px;
        border-radius: 50%;
        border: 1.5px solid ${accent}88;
        box-shadow: 0 0 90px ${accent}26, inset 0 0 60px ${accent}18;
      }
      .hook-sweep-beam {
        position: absolute;
        top: -25%;
        bottom: -25%;
        width: 22%;
        left: -25%;
        background: linear-gradient(90deg, transparent 0%, ${accent}38 50%, transparent 100%);
        transform: skewX(-18deg);
      }
      .hook-copy {
        position: absolute;
        inset-inline: 8%;
        top: 50%;
        transform: translateY(-50%);
        text-align: center;
        z-index: 5;
      }
      .hook-kicker {
        font-family: 'DejaVu Sans Mono', monospace;
        font-size: ${isPortrait ? 18 : 20}px;
        letter-spacing: 0.28em;
        color: ${accent};
        margin-bottom: 18px;
        direction: ltr;
      }
      .mask-line {
        overflow: hidden;
        padding-block: 8px;
      }
      .hook-title {
        margin: 0;
        font-family: 'Noto Kufi Arabic', sans-serif;
        font-size: ${headlineSize}px;
        font-weight: 700;
        line-height: 1.24;
        color: ${ink};
      }
      .hook-sub {
        margin: 18px 0 0;
        font-size: ${isPortrait ? 24 : 28}px;
        color: #CFC8BC;
      }

      /* ─── SCENE 02: REAL THREE.JS 3D PRODUCT REVEAL & DISASSEMBLY ─── */
      #scene-02 {
        z-index: 15;
        background: radial-gradient(circle at 50% 42%, #1D1A16 0%, #0B0D11 58%, #050608 100%);
      }
      #three-product-canvas {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        display: block;
      }
      .product-hud-svg {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        z-index: 6;
        pointer-events: none;
      }
      .callout-label {
        position: absolute;
        z-index: 7;
        direction: rtl;
        font-family: 'Noto Kufi Arabic', sans-serif;
        font-weight: 700;
        color: ${ink};
        padding: 12px 20px;
        background: rgba(9, 11, 15, 0.92);
        border: 1px solid rgba(230, 184, 106, 0.32);
        text-align: right;
      }
      .callout-title {
        font-size: ${isPortrait ? 22 : 24}px;
        color: ${ink};
      }
      .callout-sub {
        font-family: 'Noto Sans Arabic', sans-serif;
        font-size: ${isPortrait ? 18 : 19}px;
        font-weight: 400;
        color: #F0C981;
        margin-top: 3px;
      }
      .s2-header {
        position: absolute;
        top: ${isPortrait ? 58 : 38}px;
        inset-inline: 8%;
        text-align: center;
        z-index: 8;
      }
      .s2-title {
        margin: 0;
        font-family: 'Noto Kufi Arabic', sans-serif;
        font-size: ${isPortrait ? 38 : 44}px;
        font-weight: 700;
        color: ${ink};
      }
      .s2-sub {
        margin: 4px 0 0;
        font-size: ${isPortrait ? 18 : 19}px;
        color: #F0C981;
      }

      /* ─── SCENE 03: DYNAMIC AUDIO-REACTIVE KINETIC SEQUENCE ─── */
      #scene-03 {
        z-index: 20;
        background: radial-gradient(circle at 50% 50%, #1E170F 0%, #090B0E 64%, #050608 100%);
      }
      .kin-ribbons {
        position: absolute;
        inset: -10%;
        transform: rotate(-14deg);
      }
      .kin-ribbon {
        position: absolute;
        left: 0;
        right: 0;
        transform-origin: center center;
      }
      #beat-ring-canvas {
        position: absolute;
        inset: 0;
        width: ${width}px;
        height: ${height}px;
        z-index: 4;
      }
      .kinetic-stage {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 8;
      }
      .kin-word {
        position: absolute;
        margin: 0;
        font-family: 'Noto Kufi Arabic', sans-serif;
        font-size: ${kineticWordSize}px;
        font-weight: 700;
        color: ${ink};
        text-shadow: 0 12px 48px rgba(0,0,0,0.85);
        white-space: nowrap;
        opacity: 0;
      }
      .kin-word-accent {
        color: ${accent};
      }

      /* ─── SCENE 04: BRAND IDENTITY & CTA LOCKUP ─── */
      #scene-04 {
        z-index: 25;
        background: radial-gradient(circle at 50% 44%, #1A1612 0%, #0B0D10 60%, #050608 100%);
      }
      .s4-lockup {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding-inline: 8%;
      }
      .s4-monogram {
        width: ${isPortrait ? 132 : 148}px;
        height: ${isPortrait ? 132 : 148}px;
        margin-bottom: 24px;
      }
      .s4-brand-ar {
        margin: 0;
        font-family: 'Noto Kufi Arabic', sans-serif;
        font-size: ${brandLockupSize}px;
        font-weight: 700;
        line-height: 1.2;
        color: ${ink};
      }
      .s4-brand-en {
        margin: 10px 0 0;
        font-family: 'DejaVu Sans Mono', monospace;
        font-size: ${isPortrait ? 18 : 22}px;
        letter-spacing: 0.34em;
        color: ${accent};
        direction: ltr;
      }
      .s4-rule {
        width: 240px;
        height: 2px;
        background: linear-gradient(90deg, transparent, ${accent}, transparent);
        margin: 28px 0;
        transform-origin: center center;
      }
      .s4-cta {
        font-family: 'Noto Kufi Arabic', sans-serif;
        font-size: ${isPortrait ? 30 : 34}px;
        font-weight: 700;
        color: ${accent};
        padding: 14px 40px;
        border: 1.5px solid ${accent}AA;
        background: rgba(230, 184, 106, 0.08);
      }
    </style>
    <script src="assets/vendor/gsap.min.js"></script>
    <script src="assets/vendor/three.iife.min.js"></script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${durationSec}" data-width="${width}" data-height="${height}">
      <!-- Global subtle particles canvas -->
      <canvas id="global-particles" width="${width}" height="${height}"></canvas>

      <!-- Architectural Cinema Frame & Corner Ticks -->
      <div class="cinema-frame-border"></div>
      <div class="corner-tick ct-tl"></div>
      <div class="corner-tick ct-tr"></div>
      <div class="corner-tick ct-bl"></div>
      <div class="corner-tick ct-br"></div>
      <div id="beat-flash" class="beat-flash"></div>

      <!-- SCENE 01: DRAMATIC GEOMETRIC HOOK (0.0s - 2.2s) -->
      <div id="scene-01" class="scene-layer clip" data-start="0" data-duration="2.3" data-track-index="1">
        <div class="persp-floor">
          <div class="persp-plane" id="s1-persp">${gridLinesMarkup}</div>
        </div>
        <div class="hook-bars-wrap" id="s1-bars">${hookBarsMarkup}</div>
        <div class="hook-orb" id="s1-orb"></div>
        <div class="hook-sweep-beam" id="s1-beam"></div>

        <!-- Rotating geometric SVG reticle -->
        <svg id="s1-reticle" viewBox="0 0 600 600" style="position:absolute;left:50%;top:50%;width:${isPortrait ? 560 : 660}px;height:${isPortrait ? 560 : 660}px;margin-left:${isPortrait ? -280 : -330}px;margin-top:${isPortrait ? -280 : -330}px;opacity:0.48;">
          <circle cx="300" cy="300" r="240" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="18 14" />
          <circle cx="300" cy="300" r="196" fill="none" stroke="${ink}" stroke-width="0.8" stroke-dasharray="4 10" />
          <line x1="300" y1="24" x2="300" y2="74" stroke="${accent}" stroke-width="2" />
          <line x1="300" y1="526" x2="300" y2="576" stroke="${accent}" stroke-width="2" />
          <line x1="24" y1="300" x2="74" y2="300" stroke="${accent}" stroke-width="2" />
          <line x1="526" y1="300" x2="576" y2="300" stroke="${accent}" stroke-width="2" />
        </svg>

        <div class="hook-copy">
          <div class="hook-kicker" id="s1-kicker">EDITION 01 · ${escapeHtml(brandEn.toUpperCase())}</div>
          <div class="mask-line">
            <h1 class="hook-title" id="s1-h1">إعادة تعريف… الطقس الصباحي</h1>
          </div>
          <div class="mask-line">
            <p class="hook-sub" id="s1-sub">حين تلتقي الحرفة البغدادية بهندسة النكهة</p>
          </div>
        </div>
      </div>

      <!-- SCENE 02: REAL THREE.JS 3D PRODUCT REVEAL & DISASSEMBLY (1.9s - 6.2s) -->
      <div id="scene-02" class="scene-layer clip" data-start="1.9" data-duration="4.35" data-track-index="1">
        <canvas id="three-product-canvas" width="${width}" height="${height}"></canvas>

        <div class="s2-header" id="s2-header">
          <div class="mask-line">
            <h2 class="s2-title" id="s2-title">إصدار الأوريغين المختص</h2>
          </div>
          <div class="s2-sub" id="s2-sub">تصميم معدني محكم الإغلاق · ${escapeHtml(brandEn)}</div>
        </div>

        <!-- Animated SVG Technical Callout Leader Lines -->
        <svg class="product-hud-svg" viewBox="0 0 ${width} ${height}">
          <path id="hud-line-1" pathLength="100" d="M ${Math.round(width * 0.57)} ${Math.round(height * 0.32)} L ${Math.round(width * 0.67)} ${Math.round(height * 0.30)} L ${Math.round(width * 0.76)} ${Math.round(height * 0.30)}" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="100 120" stroke-dashoffset="110" />
          <circle id="hud-dot-1" cx="${Math.round(width * 0.57)}" cy="${Math.round(height * 0.32)}" r="5.5" fill="${accent}" opacity="0" />

          <path id="hud-line-2" pathLength="100" d="M ${Math.round(width * 0.42)} ${Math.round(height * 0.64)} L ${Math.round(width * 0.31)} ${Math.round(height * 0.68)} L ${Math.round(width * 0.23)} ${Math.round(height * 0.68)}" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="100 120" stroke-dashoffset="110" />
          <circle id="hud-dot-2" cx="${Math.round(width * 0.42)}" cy="${Math.round(height * 0.64)}" r="5.5" fill="${accent}" opacity="0" />
        </svg>

        <div id="callout-1" class="callout-label" style="right:${isPortrait ? '6%' : '5%'};top:${isPortrait ? '24%' : '24%'};border-right:3px solid ${accent};opacity:0;">
          <div class="callout-title">غطاء تفريغ هوائي</div>
          <div class="callout-sub">يحفظ الزيوت العطرية</div>
        </div>

        <div id="callout-2" class="callout-label" style="left:${isPortrait ? '6%' : '5%'};top:${isPortrait ? '63%' : '62%'};border-left:3px solid ${accent};opacity:0;">
          <div class="callout-title">حبيبات أرابيكا 100%</div>
          <div class="callout-sub">تحميص بغدادي بطيء</div>
        </div>
      </div>

      <!-- SCENE 03: HIGH-ENERGY AUDIO-REACTIVE KINETIC SEQUENCE (6.0s - 8.2s) -->
      <div id="scene-03" class="scene-layer clip" data-start="6.0" data-duration="2.25" data-track-index="1">
        <div class="kin-ribbons" id="s3-ribbons">${ribbonMarkup}</div>
        <canvas id="beat-ring-canvas" width="${width}" height="${height}"></canvas>
        <div class="kinetic-stage">
          <div class="kin-word" id="kw-1">حِرفة.</div>
          <div class="kin-word kin-word-accent" id="kw-2">دِفء.</div>
          <div class="kin-word" id="kw-3">أصالة.</div>
        </div>
      </div>

      <!-- SCENE 04: BRAND IDENTITY & CTA LOCKUP (8.0s - 11.0s) -->
      <div id="scene-04" class="scene-layer clip" data-start="8.0" data-duration="3.0" data-track-index="1">
        <div class="s4-lockup">
          <svg class="s4-monogram" viewBox="0 0 160 160">
            <rect id="mono-outer" pathLength="100" x="28" y="28" width="104" height="104" transform="rotate(45 80 80)" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="100 120" stroke-dashoffset="110" />
            <rect id="mono-inner" pathLength="100" x="46" y="46" width="68" height="68" transform="rotate(45 80 80)" fill="none" stroke="${ink}" stroke-width="1.6" stroke-dasharray="100 120" stroke-dashoffset="110" />
            <circle id="mono-core" cx="80" cy="80" r="10" fill="${accent}" opacity="0" />
          </svg>
          <div class="mask-line">
            <h1 class="s4-brand-ar" id="s4-brand-ar">${escapeHtml(brandAr)}</h1>
          </div>
          <div class="s4-brand-en" id="s4-brand-en">${escapeHtml(brandEn.toUpperCase())}</div>
          <div class="s4-rule" id="s4-rule"></div>
          <div class="s4-cta" id="s4-cta">${escapeHtml(ctaText)}</div>
        </div>
      </div>
    </div>

    <script>${motionRuntimeJs}</script>
    <script>${threeSceneJs}</script>
    <script>
      (function () {
        const renderGlobalParticles = window.__qalamMotion.attachParticleCanvas('global-particles', {
          count: 96,
          seed: 2026,
          color: ${JSON.stringify(accent)},
          secondary: '${ink}',
          bpm: ${bpm},
        });
        const renderBeatRings = window.__qalamMotion.attachBeatRingCanvas('beat-ring-canvas', {
          bars: 72,
          seed: 9012,
          accent: ${JSON.stringify(accent)},
          ink: '${ink}',
          bpm: ${bpm},
        });

        function syncCanvasLayers(t) {
          // Always render deterministic particles
          renderGlobalParticles(t, t > 1.9 && t < 6.0 ? 0.55 : 0.88);
          // Render 3D Three.js product scene across Scene 02 window
          if (window.__qalam3D && t >= 1.75 && t <= 6.45) {
            window.__qalam3D.renderAt(t);
          }
          // Render 72 audio-reactive radial bars during Scene 03
          if (t >= 5.9 && t <= 8.3) {
            const aIn = window.__qalamMotion.smoothstep(5.95, 6.25, t);
            const aOut = 1 - window.__qalamMotion.smoothstep(7.85, 8.2, t);
            renderBeatRings(t, aIn * aOut);
          } else {
            renderBeatRings(t, 0);
          }
        }

        function buildMasterTimeline() {
          const tl = gsap.timeline({ paused: true });

          // ── SCENE 01: DRAMATIC GEOMETRIC HOOK (0.0 -> 2.2) ──
          tl.fromTo('#s1-orb',
            { scale: 0.2, opacity: 0, rotation: -35 },
            { scale: 1.0, opacity: 1, rotation: 0, duration: 0.85, ease: 'expo.out' },
            0.05
          );
          tl.fromTo('#s1-reticle',
            { rotation: 0, scale: 0.72, opacity: 0 },
            { rotation: 110, scale: 1.04, opacity: 0.56, duration: 2.15, ease: 'power1.inOut' },
            0
          );
          tl.fromTo('#s1-persp',
            { scaleY: 0.4, opacity: 0 },
            { scaleY: 1.15, opacity: 0.9, duration: 1.9, ease: 'power2.out' },
            0
          );
          tl.fromTo('.hook-bar',
            { scaleY: 0.06, opacity: 0 },
            { scaleY: 1.0, opacity: 0.9, duration: 0.58, stagger: { from: 'center', amount: 0.48 }, ease: 'expo.out' },
            0.08
          );
          tl.fromTo('#s1-beam',
            { x: '-20%' },
            { x: '620%', duration: 1.35, ease: 'power2.inOut' },
            0.35
          );
          tl.fromTo('#s1-kicker',
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' },
            0.22
          );
          tl.fromTo('#s1-h1',
            { yPercent: 112, opacity: 0, filter: 'blur(8px)' },
            { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.58, ease: 'expo.out' },
            0.32
          );
          tl.fromTo('#s1-sub',
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.52, ease: 'expo.out' },
            0.52
          );

          // Beat-synced impact flash at 2.0s & Iris clip-path transition into 3D Scene 02!
          tl.fromTo('#beat-flash',
            { opacity: 0 },
            { opacity: 0.85, duration: 0.08, ease: 'power2.in', immediateRender: false },
            1.92
          );
          tl.to('#beat-flash', { opacity: 0, duration: 0.35, ease: 'expo.out' }, 2.0);

          tl.fromTo('#scene-02',
            { clipPath: 'circle(0% at 50% 50%)', opacity: 1 },
            { clipPath: 'circle(100% at 50% 50%)', opacity: 1, duration: 0.65, ease: 'expo.inOut' },
            1.92
          );

          // ── SCENE 02: THREE.JS 3D PRODUCT REVEAL & CALLOUTS (1.9 -> 6.2) ──
          tl.fromTo('#s2-title',
            { yPercent: 112, opacity: 0, filter: 'blur(6px)' },
            { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.55, ease: 'expo.out' },
            2.35
          );
          tl.fromTo('#s2-sub',
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' },
            2.58
          );

          // Animated SVG technical leader-lines synced to lid disassembly reveal!
          tl.to('#hud-dot-1', { opacity: 1, duration: 0.16 }, 3.0);
          tl.to('#hud-line-1', { strokeDashoffset: 0, autoRound: false, duration: 0.55, ease: 'power3.out' }, 3.05);
          tl.fromTo('#callout-1',
            { opacity: 0, x: -18 },
            { opacity: 1, x: 0, duration: 0.42, ease: 'expo.out' },
            3.25
          );

          tl.to('#hud-dot-2', { opacity: 1, duration: 0.16 }, 3.65);
          tl.to('#hud-line-2', { strokeDashoffset: 0, autoRound: false, duration: 0.55, ease: 'power3.out' }, 3.7);
          tl.fromTo('#callout-2',
            { opacity: 0, x: 18 },
            { opacity: 1, x: 0, duration: 0.42, ease: 'expo.out' },
            3.9
          );

          // Clean callout exit before Scene 03 whip wipe
          tl.to('#callout-1, #callout-2, #hud-dot-1, #hud-dot-2, #s2-header',
            { opacity: 0, duration: 0.25, ease: 'power2.in' },
            5.7
          );

          // ── SCENE 03: DYNAMIC KINETIC TYPOGRAPHY & BEAT RINGS (6.0 -> 8.2) ──
          tl.fromTo('#scene-03',
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: 0.42, ease: 'expo.inOut' },
            6.0
          );
          tl.fromTo('.kin-ribbon',
            { scaleX: 0.05, opacity: 0 },
            { scaleX: 1.0, opacity: 0.85, duration: 0.48, stagger: 0.02, ease: 'expo.out' },
            6.08
          );
          tl.to('#s3-ribbons', { x: -45, duration: 2.0, ease: 'none' }, 6.08);

          // 3 rapid beat-locked Arabic kinetic words — strict non-overlapping exit/enter + NEVER letter-split Arabic!
          tl.fromTo('#kw-1',
            { scale: 1.55, opacity: 0, filter: 'blur(14px)' },
            { scale: 1.0, opacity: 1, filter: 'blur(0px)', duration: 0.24, ease: 'back.out(1.4)' },
            6.15
          );
          tl.to('#kw-1', { scale: 0.72, opacity: 0, filter: 'blur(10px)', duration: 0.12, ease: 'power3.in' }, 6.50);

          tl.fromTo('#kw-2',
            { scale: 0.58, opacity: 0, y: 36 },
            { scale: 1.0, opacity: 1, y: 0, duration: 0.24, ease: 'back.out(1.5)', immediateRender: false },
            6.68
          );
          tl.to('#kw-2', { scale: 1.30, opacity: 0, filter: 'blur(10px)', duration: 0.12, ease: 'power3.in' }, 7.04);

          tl.fromTo('#kw-3',
            { scale: 1.44, opacity: 0, filter: 'blur(12px)' },
            { scale: 1.0, opacity: 1, filter: 'blur(0px)', duration: 0.26, ease: 'expo.out', immediateRender: false },
            7.22
          );
          tl.to('#kw-3', { opacity: 0, scale: 0.9, duration: 0.18, ease: 'power2.in' }, 7.76);

          // ── SCENE 04: BRAND IDENTITY & CTA LOCKUP (8.0 -> 11.0, full 2.4s+ reading hold) ──
          tl.fromTo('#scene-04',
            { clipPath: 'circle(0% at 50% 50%)' },
            { clipPath: 'circle(100% at 50% 50%)', duration: 0.48, ease: 'expo.inOut' },
            8.0
          );
          tl.to('#mono-outer', { strokeDashoffset: 0, autoRound: false, duration: 0.58, ease: 'power3.out' }, 8.10);
          tl.to('#mono-inner', { strokeDashoffset: 0, autoRound: false, duration: 0.58, ease: 'power3.out' }, 8.20);
          tl.to('#mono-core', { opacity: 1, scale: 1, duration: 0.30, ease: 'back.out(1.8)' }, 8.38);
          tl.fromTo('#s4-brand-ar',
            { yPercent: 112, opacity: 0, filter: 'blur(6px)' },
            { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out' },
            8.22
          );
          tl.fromTo('#s4-brand-en',
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.38, ease: 'expo.out' },
            8.38
          );
          tl.fromTo('#s4-rule',
            { scaleX: 0, opacity: 0 },
            { scaleX: 1, opacity: 1, duration: 0.42, ease: 'expo.out' },
            8.46
          );
          tl.fromTo('#s4-cta',
            { opacity: 0, y: 16, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'back.out(1.4)' },
            8.56
          );

          // Beat-flash impacts at scene hits (6.0s, 8.0s)
          tl.fromTo('#beat-flash', { opacity: 0 }, { opacity: 0.75, duration: 0.06, immediateRender: false }, 6.0);
          tl.to('#beat-flash', { opacity: 0, duration: 0.28, ease: 'expo.out' }, 6.06);
          tl.fromTo('#beat-flash', { opacity: 0 }, { opacity: 0.7, duration: 0.06, immediateRender: false }, 8.0);
          tl.to('#beat-flash', { opacity: 0, duration: 0.32, ease: 'expo.out' }, 8.06);

          // Synchronize Canvas & Three.js WebGL strictly to GSAP timeline time on every seek
          tl.eventCallback('onUpdate', function () {
            syncCanvasLayers(tl.time());
          });

          window.addEventListener('hf-seek', function (e) {
            const t = e && e.detail && typeof e.detail.time === 'number' ? e.detail.time : 0;
            syncCanvasLayers(t);
          });

          // Initial deterministic frame at t=0
          syncCanvasLayers(0);

          window.__timelines = window.__timelines || {};
          window.__timelines['main'] = tl;
        }

        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(function () {
            if (window.__qalam3D && window.__qalam3D.refreshLabel) {
              window.__qalam3D.refreshLabel();
            }
            buildMasterTimeline();
          });
        } else {
          buildMasterTimeline();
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
    elementCount: 112, // 48 hook bars + 12 grid lines + 28 ribbons + 10-part 3D product + 3 gyro rings + 18 beans + HUD + SVG monogram + kinetic words + 650+96 particles
    sceneCount: 4,
    hasThreeJs3D: true,
    bpm,
  };
}
