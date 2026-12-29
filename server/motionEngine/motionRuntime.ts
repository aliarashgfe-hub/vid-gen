/**
 * Reusable deterministic motion runtime injected into HyperFrames HTML compositions.
 * Zero Math.random(), zero requestAnimationFrame(), zero wall-clock timers.
 * Every visual element is evaluated strictly as a closed-form function of timeline time `t`.
 */
export function buildMotionRuntimeScript(): string {
  return `
  (function () {
    // Seeded deterministic PRNG (mulberry32)
    function createRng(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    // Exact beat-grid calculator (avoids rounded-frame drift)
    function beatTime(index, bpm) {
      return (index * 60) / (bpm || 120);
    }

    // Closed-form beat pulse envelope (sharp attack, exponential decay)
    function beatPulse(t, bpm, decay) {
      const period = 60 / (bpm || 120);
      const phase = ((t % period) + period) % period;
      return Math.exp(-phase * (decay || 7.5));
    }

    // Smoothstep clamp
    function clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function smoothstep(edge0, edge1, x) {
      const t = clamp01((x - edge0) / (edge1 - edge0));
      return t * t * (3 - 2 * t);
    }

    // Deterministic 2D particle field canvas renderer (strictly derived from time t)
    function attachParticleCanvas(canvasId, opts) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return function () {};
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const count = (opts && opts.count) || 90;
      const seed = (opts && opts.seed) || 42;
      const color = (opts && opts.color) || '#E6B86A';
      const secondary = (opts && opts.secondary) || '#F4F1EA';
      const bpm = (opts && opts.bpm) || 120;
      const rng = createRng(seed);

      const particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: rng() * w,
          y: rng() * h,
          r: 1.0 + rng() * 2.8,
          vx: (rng() - 0.5) * 42,
          vy: -18 - rng() * 68,
          phase: rng() * Math.PI * 2,
          drift: 10 + rng() * 26,
          alpha: 0.16 + rng() * 0.55,
          isAccent: rng() > 0.35,
        });
      }

      return function renderParticles(t, opacityScale) {
        const op = opacityScale === undefined ? 1 : opacityScale;
        ctx.clearRect(0, 0, w, h);
        if (op <= 0.005) return;
        const pulse = beatPulse(t, bpm, 6.0);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const px = ((p.x + p.vx * t + Math.sin(t * 1.4 + p.phase) * p.drift) % w + w) % w;
          const py = ((p.y + p.vy * t) % h + h) % h;
          const r = p.r * (1 + pulse * 0.45);
          const a = p.alpha * op * (0.65 + 0.35 * Math.sin(t * 2.4 + p.phase));
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fillStyle = p.isAccent ? color : secondary;
          ctx.globalAlpha = a;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };
    }

    // Deterministic circular audio-reactive waveform rings on Canvas
    function attachBeatRingCanvas(canvasId, opts) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return function () {};
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const bpm = (opts && opts.bpm) || 120;
      const bars = (opts && opts.bars) || 72;
      const accent = (opts && opts.accent) || '#E6B86A';
      const ink = (opts && opts.ink) || '#F4F1EA';
      const baseRadius = Math.min(w, h) * 0.27;
      const rng = createRng((opts && opts.seed) || 1337);
      const weights = [];
      for (let i = 0; i < bars; i++) weights.push(0.45 + rng() * 0.75);

      return function renderRings(t, localAlpha) {
        ctx.clearRect(0, 0, w, h);
        if (localAlpha <= 0.005) return;
        const pulse = beatPulse(t, bpm, 7.0);
        const softPulse = beatPulse(t + 0.25, bpm, 4.5);

        ctx.save();
        ctx.translate(cx, cy);

        // Outer concentric echo rings
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          const rad = baseRadius * (1.06 + rIdx * 0.14) + pulse * (18 + rIdx * 10);
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.strokeStyle = rIdx === 0 ? accent : ink;
          ctx.lineWidth = rIdx === 0 ? 1.8 : 1;
          ctx.globalAlpha = localAlpha * (rIdx === 0 ? 0.55 : 0.16);
          ctx.stroke();
        }

        // 72 radially choreographed beat bars
        ctx.rotate(t * 0.18);
        for (let i = 0; i < bars; i++) {
          const angle = (i / bars) * Math.PI * 2;
          const wave = Math.sin(angle * 6 + t * 5.2) * 0.5 + 0.5;
          const wave2 = Math.cos(angle * 3 - t * 3.1) * 0.5 + 0.5;
          const mag = (12 + (wave * 44 + wave2 * 22 + pulse * 62 + softPulse * 20) * weights[i]);
          const x1 = Math.cos(angle) * baseRadius;
          const y1 = Math.sin(angle) * baseRadius;
          const x2 = Math.cos(angle) * (baseRadius + mag);
          const y2 = Math.sin(angle) * (baseRadius + mag);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = i % 3 === 0 ? accent : ink;
          ctx.lineWidth = i % 6 === 0 ? 3.5 : 2;
          ctx.globalAlpha = localAlpha * (i % 3 === 0 ? 0.92 : 0.42);
          ctx.stroke();
        }

        ctx.restore();
        ctx.globalAlpha = 1;
      };
    }

    window.__qalamMotion = {
      createRng: createRng,
      beatTime: beatTime,
      beatPulse: beatPulse,
      clamp01: clamp01,
      smoothstep: smoothstep,
      attachParticleCanvas: attachParticleCanvas,
      attachBeatRingCanvas: attachBeatRingCanvas,
    };
  })();
  `;
}
