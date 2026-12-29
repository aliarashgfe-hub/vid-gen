/**
 * Generates a self-contained, deterministic Three.js WebGL 3D Studio Product Scene.
 * Built as a composite 10+ part luxury specialty coffee canister + lid disassembly assembly
 * with PBR brushed obsidian & champagne-bronze materials, procedural label textures,
 * 3 counter-rotating precision gyroscope rings, 18 orbiting roasted coffee beans (InstancedMesh),
 * 650 deterministic rising golden steam/aroma particles, 3-point + moving rim studio lighting,
 * and camera choreography evaluated strictly as a function of time `t` via `hf-seek`.
 */
export function buildThreeProductSceneScript(opts: {
  canvasId: string;
  brandNameAr: string;
  brandNameEn: string;
  accentColor: string;
  width: number;
  height: number;
  sceneStartSec: number;
  sceneDurationSec: number;
}): string {
  const brandArEsc = JSON.stringify(opts.brandNameAr);
  const brandEnEsc = JSON.stringify(opts.brandNameEn || 'DAR DIJLAH');
  const accentEsc = JSON.stringify(opts.accentColor || '#E6B86A');

  return `
  (function () {
    const canvas = document.getElementById(${JSON.stringify(opts.canvasId)});
    if (!canvas || typeof THREE === 'undefined') return;

    const WIDTH = ${opts.width};
    const HEIGHT = ${opts.height};
    const SCENE_START = ${opts.sceneStartSec};
    const SCENE_DUR = ${opts.sceneDurationSec};
    const ACCENT_HEX = ${accentEsc};
    const BRAND_AR = ${brandArEsc};
    const BRAND_EN = ${brandEnEsc};

    const isSoftwareGl = (function () {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.shadowMap.enabled = !isSoftwareGl;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0c10, 0.055);

    const camera = new THREE.PerspectiveCamera(32, WIDTH / HEIGHT, 0.1, 100);
    camera.position.set(0, 2.2, 9.6);
    camera.lookAt(0, 1.55, 0);

    // Procedural brushed metal bump texture & luxury embossed label texture
    function makeBrushedTexture() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#181b21';
      ctx.fillRect(0, 0, 512, 512);
      const rng = window.__qalamMotion.createRng(991);
      for (let y = 0; y < 512; y++) {
        const v = Math.floor(20 + rng() * 24);
        ctx.fillStyle = 'rgb(' + v + ',' + (v + 2) + ',' + (v + 6) + ')';
        ctx.fillRect(0, y, 512, 1);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function paintCanisterLabel(ctx) {
      ctx.fillStyle = '#13161b';
      ctx.fillRect(0, 0, 1024, 512);

      // Horizontal brushed bronze accent lines
      ctx.fillStyle = ACCENT_HEX;
      ctx.fillRect(0, 86, 1024, 5);
      ctx.fillRect(0, 422, 1024, 5);
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, 100, 1024, 1.5);
      ctx.fillRect(0, 410, 1024, 1.5);
      ctx.globalAlpha = 1;

      // Subtle architectural diamond emblem (Baghdad mashrabiya inspired)
      ctx.save();
      ctx.translate(512, 190);
      ctx.strokeStyle = ACCENT_HEX;
      ctx.lineWidth = 4;
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-32, -32, 64, 64);
      ctx.lineWidth = 2;
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.restore();

      // Brand lockup rendered with loaded Noto Kufi Arabic font
      ctx.fillStyle = '#F4F1EA';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      ctx.font = '700 62px "Noto Kufi Arabic", sans-serif';
      ctx.fillText(BRAND_AR, 512, 290);

      ctx.direction = 'ltr';
      ctx.fillStyle = ACCENT_HEX;
      ctx.font = '600 22px "DejaVu Sans Mono", monospace';
      ctx.fillText(BRAND_EN.toUpperCase() + '  ·  BAGHDAD ROASTERY', 512, 355);
    }

    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 1024;
    labelCanvas.height = 512;
    const labelCtx = labelCanvas.getContext('2d');
    paintCanisterLabel(labelCtx);

    const brushedTex = makeBrushedTexture();
    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    labelTex.anisotropy = 4;

    // PBR Materials with deliberate roughness/metalness contrast (>= 0.25 delta)
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x1a1d24,
      map: brushedTex,
      roughness: 0.44,
      metalness: 0.62,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(ACCENT_HEX),
      roughness: 0.19,
      metalness: 0.94,
    });
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.52,
      metalness: 0.28,
    });
    const innerChamberMat = new THREE.MeshStandardMaterial({
      color: 0x2b1c12,
      roughness: 0.85,
      metalness: 0.05,
    });
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x3b2314,
      roughness: 0.36,
      metalness: 0.08,
    });
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x101318,
      roughness: 0.28,
      metalness: 0.55,
    });

    // Studio Ground Plane & Beveled Pedestal (y = 0)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({
      color: 0x090b0e,
      roughness: 0.55,
      metalness: 0.3,
    }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.18;
    scene.add(floor);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.38, 0.22, 64), pedestalMat);
    pedestal.position.y = -0.11;
    scene.add(pedestal);

    const pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(2.17, 0.022, 16, 96), bronzeMat);
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -0.01;
    scene.add(pedestalRing);

    // Subtle secondary floor echo ring
    const floorEchoRing = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.012, 12, 96), new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT_HEX),
      transparent: true,
      opacity: 0.35,
    }));
    floorEchoRing.rotation.x = Math.PI / 2;
    floorEchoRing.position.y = -0.16;
    scene.add(floorEchoRing);

    // ─── COMPOSITE HERO PRODUCT: DAR DIJLAH SPECIALTY COFFEE CANISTER (10+ parts) ───
    const productGroup = new THREE.Group();
    scene.add(productGroup);

    // 1. Machined base plinth
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.18, 64), bronzeMat);
    basePlinth.position.y = 0.09;
    productGroup.add(basePlinth);

    // 2. Sculpted LatheGeometry main obsidian canister body
    const bodyPoints = [
      new THREE.Vector2(0.01, 0.18),
      new THREE.Vector2(1.04, 0.18),
      new THREE.Vector2(1.06, 0.26),
      new THREE.Vector2(1.06, 2.02),
      new THREE.Vector2(1.02, 2.12),
      new THREE.Vector2(0.95, 2.16),
      new THREE.Vector2(0.92, 2.16),
    ];
    const bodyGeo = new THREE.LatheGeometry(bodyPoints, 72);
    const bodyMesh = new THREE.Mesh(bodyGeo, obsidianMat);
    productGroup.add(bodyMesh);

    // 3. Curved wrap-around embossed label band facing camera (+Z via rotation.y = Math.PI)
    const labelGeo = new THREE.CylinderGeometry(1.068, 1.068, 1.24, 72, 1, true);
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 1.15;
    labelMesh.rotation.y = Math.PI;
    productGroup.add(labelMesh);

    // 4 & 5. Lower & upper precision brushed-bronze collar rings
    const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(1.072, 0.028, 20, 96), bronzeMat);
    lowerRing.rotation.x = Math.PI / 2;
    lowerRing.position.y = 0.52;
    productGroup.add(lowerRing);

    const upperRing = new THREE.Mesh(new THREE.TorusGeometry(1.072, 0.028, 20, 96), bronzeMat);
    upperRing.rotation.x = Math.PI / 2;
    upperRing.position.y = 1.78;
    productGroup.add(upperRing);

    // 6. Inner rim seal & roasted coffee bed visible when lid lifts!
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.04, 16, 72), bronzeMat);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.y = 2.16;
    productGroup.add(innerRim);

    const innerFill = new THREE.Mesh(new THREE.CylinderGeometry(0.91, 0.91, 0.14, 48), innerChamberMat);
    innerFill.position.y = 2.04;
    productGroup.add(innerFill);

    // 7. Animated Lid Sub-Assembly (lifts & rotates during disassembly beat!)
    const lidGroup = new THREE.Group();
    lidGroup.position.y = 2.17;
    productGroup.add(lidGroup);

    const lidPoints = [
      new THREE.Vector2(0.01, 0.42),
      new THREE.Vector2(0.45, 0.42),
      new THREE.Vector2(0.78, 0.36),
      new THREE.Vector2(1.02, 0.24),
      new THREE.Vector2(1.07, 0.14),
      new THREE.Vector2(1.07, 0.0),
      new THREE.Vector2(0.93, 0.0),
    ];
    const lidCap = new THREE.Mesh(new THREE.LatheGeometry(lidPoints, 72), obsidianMat);
    lidGroup.add(lidCap);

    const lidBand = new THREE.Mesh(new THREE.TorusGeometry(1.074, 0.026, 20, 96), bronzeMat);
    lidBand.rotation.x = Math.PI / 2;
    lidBand.position.y = 0.08;
    lidGroup.add(lidBand);

    // Sculpted bronze top handle finial
    const finialStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.14, 36), bronzeMat);
    finialStem.position.y = 0.48;
    lidGroup.add(finialStem);
    const finialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.1, 36), bronzeMat);
    finialKnob.position.y = 0.57;
    lidGroup.add(finialKnob);

    // 8. Three precision orbital gyroscope rings angled horizontally so they frame — never slash across — the Arabic label
    const orbitRings = [];
    const ringConfigs = [
      { rad: 1.95, tube: 0.013, y: 0.36, tiltX: 0.16, tiltZ: 0.10, color: ACCENT_HEX, op: 0.56 },
      { rad: 2.38, tube: 0.009, y: 1.52, tiltX: -0.14, tiltZ: -0.12, color: '#F4F1EA', op: 0.24 },
      { rad: 2.75, tube: 0.008, y: 2.25, tiltX: 0.12, tiltZ: -0.08, color: ACCENT_HEX, op: 0.22 },
    ];
    for (const rc of ringConfigs) {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(rc.rad, rc.tube, 12, 128),
        new THREE.MeshBasicMaterial({ color: rc.color, transparent: true, opacity: rc.op })
      );
      m.position.y = rc.y;
      m.rotation.set(Math.PI / 2 + rc.tiltX, 0, rc.tiltZ);
      scene.add(m);
      orbitRings.push(m);
    }

    // 9. 18 Orbiting Roasted Coffee Beans (InstancedMesh)
    const beanCount = 18;
    const beanGeo = new THREE.SphereGeometry(0.11, 16, 12);
    beanGeo.scale(1.0, 0.68, 1.45);
    const beanInst = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
    const beanRng = window.__qalamMotion.createRng(404);
    const beanSeeds = [];
    for (let i = 0; i < beanCount; i++) {
      beanSeeds.push({
        angle: (i / beanCount) * Math.PI * 2 + beanRng() * 0.2,
        rad: 1.55 + beanRng() * 1.15,
        yBase: 0.55 + beanRng() * 2.25,
        speed: 0.45 + beanRng() * 0.5,
        spinX: (beanRng() - 0.5) * 3.0,
        spinY: (beanRng() - 0.5) * 3.0,
        scale: 0.72 + beanRng() * 0.62,
      });
    }
    scene.add(beanInst);
    const dummy = new THREE.Object3D();

    // 10. 650 Deterministic Golden Aroma / Steam Particles (THREE.Points)
    const pCount = 650;
    const pBasePos = new Float32Array(pCount * 3);
    const pLivePos = new Float32Array(pCount * 3);
    const pSpeed = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    const pRng = window.__qalamMotion.createRng(777);
    for (let i = 0; i < pCount; i++) {
      const ang = pRng() * Math.PI * 2;
      const rad = i < 360 ? pRng() * 0.75 : 1.3 + pRng() * 4.2;
      pBasePos[i * 3 + 0] = Math.cos(ang) * rad;
      pBasePos[i * 3 + 1] = i < 360 ? pRng() * 3.2 : pRng() * 4.8 - 0.3;
      pBasePos[i * 3 + 2] = Math.sin(ang) * rad;
      pSpeed[i] = i < 360 ? 0.55 + pRng() * 1.1 : 0.14 + pRng() * 0.32;
      pPhase[i] = pRng() * Math.PI * 2;
    }
    // Soft radial bokeh glow sprite texture so particles look like luxury golden embers & steam, never square pixels
    const sparkCanvas = document.createElement('canvas');
    sparkCanvas.width = 64;
    sparkCanvas.height = 64;
    const sCtx = sparkCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sGrad.addColorStop(0.0, 'rgba(255,244,218,1.0)');
    sGrad.addColorStop(0.28, 'rgba(230,184,106,0.85)');
    sGrad.addColorStop(0.65, 'rgba(230,184,106,0.20)');
    sGrad.addColorStop(1.0, 'rgba(230,184,106,0.0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 64, 64);
    const sparkTex = new THREE.CanvasTexture(sparkCanvas);

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pLivePos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffffff,
      map: sparkTex,
      size: 0.14,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      alphaTest: 0.01,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // ─── DRAMATIC 3-POINT + TRAVELING RIM STUDIO LIGHTING ───
    const hemi = new THREE.HemisphereLight(0xd9e1ee, 0x261a10, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.6);
    keyLight.position.set(4.5, 6.2, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(ACCENT_HEX), 2.8);
    rimLight.position.set(-4.8, 3.8, -3.5);
    scene.add(rimLight);

    const sweepLight = new THREE.PointLight(0xffdfb0, 9.5, 16, 1.5);
    sweepLight.position.set(2.8, 2.0, 2.8);
    scene.add(sweepLight);

    // Render helper driven exclusively by timeline time globalT
    function render3DAt(globalT) {
      const lt = Math.max(0, Math.min(SCENE_DUR, globalT - SCENE_START));
      const p = lt / SCENE_DUR;
      const sm = window.__qalamMotion.smoothstep;
      const pulse = window.__qalamMotion.beatPulse(globalT, 120, 6.5);

      // Camera orbit choreography: pulled back for full heroic framing (entire canister + lifted lid + pedestal + header room)
      const orbitAngle = -0.44 + p * 0.88;
      const camRadius = 9.8 - sm(0.0, 0.35, p) * 0.95 + sm(0.75, 1.0, p) * 0.65;
      const camY = 2.05 + Math.sin(p * Math.PI) * 0.72 + sm(0.30, 0.65, p) * 0.35;
      camera.position.set(Math.sin(orbitAngle) * camRadius, camY, Math.cos(orbitAngle) * camRadius);
      camera.lookAt(0, 2.15 + sm(0.28, 0.62, p) * 0.16, 0);

      // Product gentle yaw so embossed Arabic label stays luminous & front-and-center
      productGroup.rotation.y = 0.14 - p * 0.28;

      // Disassembly: lid lifts smoothly upward & spins slightly from p=0.18..0.95
      const lidOpen = sm(0.18, 0.42, p) * (1 - sm(0.82, 0.98, p));
      lidGroup.position.y = 2.17 + lidOpen * 0.82 + Math.sin(lt * 2.4) * 0.025 * lidOpen;
      lidGroup.rotation.y = lidOpen * 0.55;
      lidGroup.rotation.z = Math.sin(lt * 1.7) * 0.025 * lidOpen;

      // Traveling specular key highlight sweeping across brushed obsidian & bronze
      sweepLight.position.set(
        Math.cos(lt * 1.55) * 3.6,
        1.8 + Math.sin(lt * 2.1) * 0.9,
        Math.sin(lt * 1.55) * 3.6
      );

      // Counter-rotating gyroscope rings synchronized with beat pulse (tilted gently around horizontal plane)
      orbitRings[0].rotation.z = lt * 0.65;
      orbitRings[0].scale.setScalar(1 + pulse * 0.03);
      orbitRings[1].rotation.z = -lt * 0.48;
      orbitRings[1].rotation.x = Math.PI / 2 - 0.14 + Math.sin(lt * 0.9) * 0.06;
      orbitRings[2].rotation.z = lt * 0.35;
      floorEchoRing.scale.setScalar(1 + pulse * 0.07);

      // Orbiting roasted coffee beans expand outward as lid opens
      const spread = 0.82 + lidOpen * 0.55;
      for (let i = 0; i < beanCount; i++) {
        const b = beanSeeds[i];
        const a = b.angle + lt * b.speed;
        dummy.position.set(
          Math.cos(a) * b.rad * spread,
          b.yBase + Math.sin(lt * 1.8 + b.angle) * 0.25 + lidOpen * 0.35,
          Math.sin(a) * b.rad * spread
        );
        dummy.rotation.set(lt * b.spinX, lt * b.spinY, b.angle);
        dummy.scale.setScalar(b.scale * (0.45 + 0.55 * sm(0.0, 0.25, p)));
        dummy.updateMatrix();
        beanInst.setMatrixAt(i, dummy.matrix);
      }
      beanInst.instanceMatrix.needsUpdate = true;

      // 650 rising golden aroma/steam particles (closed-form function of lt)
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < pCount; i++) {
        const bx = pBasePos[i * 3 + 0];
        const by = pBasePos[i * 3 + 1];
        const bz = pBasePos[i * 3 + 2];
        const sp = pSpeed[i];
        const ph = pPhase[i];
        if (i < 360) {
          // Rising steam vortex emerging from inside the open canister
          const yLoop = ((by + lt * sp * 1.35) % 3.8);
          const swirl = lt * 1.4 + yLoop * 1.1 + ph;
          const expand = 0.35 + (yLoop / 3.8) * (0.95 + lidOpen * 0.75);
          arr[i * 3 + 0] = bx * expand + Math.cos(swirl) * 0.14;
          arr[i * 3 + 1] = 2.0 + yLoop * (0.35 + 0.65 * lidOpen);
          arr[i * 3 + 2] = bz * expand + Math.sin(swirl) * 0.14;
        } else {
          // Ambient studio dust motes
          arr[i * 3 + 0] = bx + Math.sin(lt * 0.45 + ph) * 0.28;
          arr[i * 3 + 1] = ((by + lt * sp) % 5.0) - 0.3;
          arr[i * 3 + 2] = bz + Math.cos(lt * 0.38 + ph) * 0.28;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
      pMat.opacity = 0.45 + lidOpen * 0.42 + pulse * 0.12;

      renderer.render(scene, camera);
    }

    window.__qalam3D = {
      renderAt: render3DAt,
      refreshLabel: function () {
        paintCanisterLabel(labelCtx);
        labelTex.needsUpdate = true;
      },
    };
    render3DAt(SCENE_START + 1.4);
  })();
  `;
}
