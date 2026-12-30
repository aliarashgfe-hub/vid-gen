import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RABIIYAT_HEIGHT,
  RABIIYAT_WIDTH,
  type ShotSpec,
  createSeededRng,
} from './theme.ts';

interface WebGLKnotEngineProps {
  timeSec: number;
  activeShot: ShotSpec;
  shotProgress: number;
}

const _lookTarget = new THREE.Vector3(0, 0, 0);

/**
 * Real Three.js / WebGL 3D procedural sculpture: "The Unclosed Ledger Knot".
 * Driven deterministically by Remotion's time index + a paused GSAP timeline
 * so headless rendering produces silky-smooth zero-jitter camera choreography.
 */
export const WebGLKnotEngine: React.FC<WebGLKnotEngineProps> = ({
  timeSec,
  activeShot,
  shotProgress,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    mainGroup: THREE.Group;
    slabs: THREE.Mesh[];
    knotGroup: THREE.Group;
    outerRing: THREE.Mesh;
    innerRing: THREE.Mesh;
    gapGlow: THREE.Mesh;
    counterweight: THREE.Group;
    tethers: THREE.Mesh[];
    breathPoints: THREE.Points;
    basePositions: Float32Array;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.PointLight;
    gsapState: { twist: number; gapOpen: number; spread: number; pulse: number };
    tl: gsap.core.Timeline;
  } | null>(null);

  // Initialize Three.js WebGL scene once on mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(Math.round(RABIIYAT_WIDTH * 0.5), Math.round(RABIIYAT_HEIGHT * 0.5), false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0c);
    scene.fog = new THREE.FogExp2(0x0a0a0c, 0.068);

    // Studio environment map for crisp metallic brass/gold reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, RABIIYAT_WIDTH / RABIIYAT_HEIGHT, 0.1, 120);

    // Balanced warm/cool museum chiaroscuro lighting
    const hemi = new THREE.HemisphereLight(0x8a92a2, 0x16120c, 0.34);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe6bd, 2.15);
    keyLight.position.set(5.5, 8.2, 6.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x525a68, 0.52);
    fillLight.position.set(-6.0, -2.5, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xc8a96b, 6.2, 26, 1.3);
    rimLight.position.set(0, 2.4, 0.8);
    scene.add(rimLight);

    // Shared PBR materials — deep matte obsidian so brushed gold gleams heroically
    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x0f1014,
      roughness: 0.92,
      metalness: 0.12,
    });
    const slabEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x3b352b,
      roughness: 0.55,
      metalness: 0.52,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9ab6e,
      roughness: 0.22,
      metalness: 0.94,
      clearcoat: 0.42,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: 0xd9cbb2,
      roughness: 0.46,
      metalness: 0.22,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xffecc9,
      transparent: true,
      opacity: 0.92,
    });

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Flanking Obsidian Architectural Monolith Slabs ("حشا الأيام") — kept strictly out of center sightline!
    const slabs: THREE.Mesh[] = [];
    const slabGeo = new THREE.BoxGeometry(3.8, 0.36, 2.4);
    const frameGeo = new THREE.BoxGeometry(3.84, 0.035, 2.44);
    for (let i = 0; i < 14; i++) {
      const pair = new THREE.Group();
      const slab = new THREE.Mesh(slabGeo, basaltMat);
      const trim = new THREE.Mesh(frameGeo, slabEdgeMat);
      trim.position.y = 0.19;
      pair.add(slab, trim);

      const z = -14 + i * 0.95; // deep corridor behind the hero ring!
      const side = i % 2 === 0 ? -1 : 1;
      pair.position.set(side * 4.4, -3.6 + (i % 5) * 1.65, z);
      pair.rotation.y = side * 0.22;
      mainGroup.add(pair);
      slabs.push(pair as unknown as THREE.Mesh);
    }

    // 2. Hero Sculpture: Fractured 312° Brass Ring + Unclosed Gap + Counterweight ("العقدة المفكوكة")
    const knotGroup = new THREE.Group();
    mainGroup.add(knotGroup);

    // Main outer fractured torus arc (leaves a deliberate 48° open gap!)
    const outerArcGeo = new THREE.TorusGeometry(2.15, 0.115, 24, 128, Math.PI * 1.73);
    const outerRing = new THREE.Mesh(outerArcGeo, brassMat);
    outerRing.rotation.z = Math.PI * 0.635;
    knotGroup.add(outerRing);

    // Secondary tilted ivory/charcoal meridian arc
    const innerArcGeo = new THREE.TorusGeometry(1.52, 0.045, 18, 96, Math.PI * 1.82);
    const innerRing = new THREE.Mesh(innerArcGeo, ivoryMat);
    innerRing.rotation.set(0.48, 0.3, -Math.PI * 0.41);
    knotGroup.add(innerRing);

    // Subtle hairline horizon orbit ring
    const haloGeo = new THREE.TorusGeometry(2.9, 0.012, 8, 128);
    const haloRing = new THREE.Mesh(haloGeo, slabEdgeMat);
    haloRing.rotation.x = Math.PI * 0.5;
    knotGroup.add(haloRing);

    // Glowing vertical filament slicing directly through the unclosed top gap
    const gapGeo = new THREE.CylinderGeometry(0.018, 0.018, 3.8, 12);
    const gapGlow = new THREE.Mesh(gapGeo, glowMat);
    gapGlow.position.set(0, 1.85, 0);
    knotGroup.add(gapGlow);

    // Suspended composite counterweight ("رهينة")
    const counterweight = new THREE.Group();
    const corePoly = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 1), basaltMat);
    const coreBand = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.028, 12, 48), brassMat);
    coreBand.rotation.x = Math.PI * 0.35;
    const coreTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), ivoryMat);
    coreTip.position.y = -0.78;
    coreTip.rotation.x = Math.PI;
    counterweight.add(corePoly, coreBand, coreTip);
    counterweight.position.set(0, -0.35, 0);
    knotGroup.add(counterweight);

    // 4 taut golden tension tether cables pulling the counterweight from ring edges
    const tethers: THREE.Mesh[] = [];
    const tetherGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.0, 8);
    const anchorPts = [
      new THREE.Vector3(-1.35, 1.65, 0),
      new THREE.Vector3(1.35, 1.65, 0),
      new THREE.Vector3(-1.85, -0.9, 0.35),
      new THREE.Vector3(1.85, -0.9, -0.35),
    ];
    for (let i = 0; i < anchorPts.length; i++) {
      const m = new THREE.Mesh(tetherGeo, brassMat);
      m.userData.anchor = anchorPts[i];
      knotGroup.add(m);
      tethers.push(m);
    }

    // 3. Breathing Atmosphere Dust Particles ("تلوذ بها الأنفاس")
    const rng = createSeededRng(4207);
    const count = 220;
    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (rng() - 0.5) * 14;
      const y = (rng() - 0.5) * 18;
      const z = (rng() - 0.5) * 18;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xdfd1b8,
      size: 0.055,
      transparent: true,
      opacity: 0.62,
      sizeAttenuation: true,
    });
    const breathPoints = new THREE.Points(pGeo, pMat);
    scene.add(breathPoints);

    // Paused GSAP master choreography timeline scrubbed strictly by Remotion frame
    const gsapState = { twist: 0, gapOpen: 0.12, spread: 1.0, pulse: 0 };
    const tl = gsap.timeline({ paused: true });
    tl.to(gsapState, { twist: Math.PI * 0.28, gapOpen: 0.35, duration: 4.5, ease: 'power3.out' }, 0)
      .to(gsapState, { spread: 1.65, twist: Math.PI * 0.85, duration: 5.7, ease: 'expo.inOut' }, 4.5)
      .to(gsapState, { twist: -Math.PI * 0.55, gapOpen: 0.72, duration: 7.8, ease: 'power2.inOut' }, 10.2)
      .to(gsapState, { spread: 0.72, twist: Math.PI * 0.2, duration: 5.6, ease: 'power3.inOut' }, 18.0)
      .to(gsapState, { spread: 0.72, twist: Math.PI * 0.2, duration: 1.65, ease: 'none' }, 23.6) // dramatic freeze!
      .to(gsapState, { gapOpen: 0.16, spread: 1.05, twist: 0, duration: 2.35, ease: 'power4.out' }, 25.25)
      .to(gsapState, { spread: 2.85, twist: Math.PI * 0.12, gapOpen: 0.42, duration: 6.4, ease: 'expo.out' }, 27.6)
      .to(gsapState, { spread: 2.65, twist: 0.04, duration: 6.0, ease: 'sine.inOut' }, 34.0);

    stateRef.current = {
      renderer,
      scene,
      camera,
      mainGroup,
      slabs,
      knotGroup,
      outerRing,
      innerRing,
      gapGlow,
      counterweight,
      tethers,
      breathPoints,
      basePositions,
      keyLight,
      rimLight,
      gsapState,
      tl,
    };

    return () => {
      tl.kill();
      renderer.dispose();
      slabGeo.dispose();
      frameGeo.dispose();
      outerArcGeo.dispose();
      innerArcGeo.dispose();
      haloGeo.dispose();
      gapGeo.dispose();
      tetherGeo.dispose();
      pGeo.dispose();
      basaltMat.dispose();
      slabEdgeMat.dispose();
      brassMat.dispose();
      ivoryMat.dispose();
      glowMat.dispose();
      pMat.dispose();
      stateRef.current = null;
    };
  }, []);

  // Render exact deterministic state for every single Remotion frame
  useEffect(() => {
    const st = stateRef.current;
    if (!st || !activeShot.showWebGL) return;

    const t = timeSec;
    const p = Math.max(0, Math.min(1, shotProgress));
    st.tl.time(t);

    // 1. Update flanking obsidian architectural slabs (delayed phase wave — "غرم مؤجل")
    const freezeDamp = activeShot.mode === 'l2_silence' ? 0.08 : 1.0;
    for (let i = 0; i < st.slabs.length; i++) {
      const slab = st.slabs[i];
      const side = i % 2 === 0 ? -1 : 1;
      const breath = Math.sin(t * 2.15 - i * 0.42) * 0.42 * freezeDamp;
      const spreadX =
        activeShot.mode === 'l2_stretch'
          ? 4.6 + p * 2.4
          : activeShot.mode === 'l1_grid'
            ? 3.8 + Math.sin(t * 2.6 - i * 0.6) * 0.65
            : 3.6 + st.gsapState.spread * 0.72;
      slab.position.x = side * (spreadX + breath);
      slab.scale.x = activeShot.mode === 'l2_stretch' ? 1 + p * 0.9 : 1;
    }

    // 2. Hero unclosed ring & tethered counterweight kinematics
    st.knotGroup.rotation.y = st.gsapState.twist + (activeShot.mode === 'l2_silence' ? 0 : Math.sin(t * 0.7) * 0.14);
    st.outerRing.rotation.x = Math.sin(t * 0.55) * 0.08 * freezeDamp;
    st.innerRing.rotation.y = -t * 0.52 * freezeDamp;
    st.gapGlow.scale.y = 0.75 + st.gsapState.gapOpen * 1.65;
    (st.gapGlow.material as THREE.MeshBasicMaterial).opacity =
      activeShot.mode === 'l2_silence'
        ? 0.65 + Math.sin(t * 14) * 0.25
        : activeShot.mode === 'l2_stretch'
          ? 1.0
          : 0.72 + Math.sin(t * 3.2) * 0.18;

    const swingX = activeShot.mode === 'l2_silence' ? 0 : Math.sin(t * 1.85) * 0.24;
    const swingY = -0.35 + (activeShot.mode === 'l2_silence' ? Math.sin(t * 6) * 0.025 : Math.cos(t * 1.4) * 0.16);
    st.counterweight.position.set(swingX, swingY, Math.cos(t * 1.2) * 0.14);
    st.counterweight.rotation.y = t * 0.6 * freezeDamp;

    // Keep the 4 golden tether cables dynamically anchored between ring edges and counterweight
    const up = new THREE.Vector3(0, 1, 0);
    for (const tether of st.tethers) {
      const anchor = tether.userData.anchor as THREE.Vector3;
      const mid = anchor.clone().add(st.counterweight.position).multiplyScalar(0.5);
      const dir = anchor.clone().sub(st.counterweight.position);
      const len = dir.length();
      tether.position.copy(mid);
      tether.scale.y = len;
      tether.quaternion.setFromUnitVectors(up, dir.normalize());
    }

    // 3. Breathing mist dust motes ("تلوذ بها الأنفاس")
    const posAttr = st.breathPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = st.basePositions[i];
      const by = st.basePositions[i + 1];
      const bz = st.basePositions[i + 2];
      const converge = activeShot.mode === 'l2_breathe' ? 0.55 - p * 0.25 : 1.0;
      arr[i] = bx * converge + Math.sin(t * 0.6 + i) * 0.18 * freezeDamp;
      arr[i + 1] = ((by + t * (activeShot.mode === 'l2_breathe' ? 0.95 : 0.35) + 9) % 18) - 9;
      arr[i + 2] = bz;
    }
    posAttr.needsUpdate = true;

    // 4. Radical Camera Angle Choreography — distinct framing on EVERY shot!
    let camRoll = 0;
    _lookTarget.set(0, 0, 0);

    switch (activeShot.mode) {
      case 'hook_gap':
        st.camera.position.set(0.35 - p * 0.35, 1.9 - p * 0.35, 5.2 - p * 0.8);
        _lookTarget.set(0, 1.45, 0);
        camRoll = -0.05;
        break;
      case 'hook_knot':
        st.camera.position.set(4.1 - p * 1.4, 2.0 - p * 0.8, 6.2);
        _lookTarget.set(0, 0.2, 0);
        camRoll = 0.07;
        break;
      case 'l1_crash':
        st.camera.position.set(Math.sin(p * Math.PI) * 1.2, -0.4, 9.2 - p * 4.2);
        _lookTarget.set(0, 0, -1.0);
        break;
      case 'l1_grid':
        st.camera.position.set(0, 8.2 - p * 1.6, 4.6);
        _lookTarget.set(0, -0.2, -0.8);
        camRoll = 0.04;
        break;
      case 'l1_whip_up':
        st.camera.position.set(-2.6 + p * 3.8, -3.0 + p * 4.0, 6.8);
        _lookTarget.set(0, 0.9, 0);
        camRoll = -0.14 + p * 0.14;
        break;
      case 'l1_split':
        st.camera.position.set(-5.6, 0.2, 5.0);
        _lookTarget.set(0.2, 0.1, 0);
        break;
      case 'l1_dutch':
        st.camera.position.set(0.6, 0.4, 6.8 - p * 0.9);
        camRoll = -0.3 + p * 0.56; // Extreme Dutch tilt -17° -> +15° ("والدهر أحول")!
        break;
      case 'l1_double':
        st.camera.position.set(1.8 - p * 3.6, 0.6, 5.8);
        camRoll = 0.14;
        break;
      case 'l1_snap':
        st.camera.position.set(0, 1.85, 4.0 + p * 0.6);
        _lookTarget.set(0, 1.6, 0);
        break;
      case 'l2_breathe':
        st.camera.position.set(0, -3.0 + p * 2.1, 7.8 - p * 1.2);
        _lookTarget.set(0, 0.8, 0);
        break;
      case 'l2_cage': {
        const ang = p * Math.PI * 0.85;
        st.camera.position.set(Math.sin(ang) * 6.4, 0.4 + Math.sin(ang * 2) * 0.8, Math.cos(ang) * 6.4);
        _lookTarget.set(0, -0.1, 0);
        break;
      }
      case 'l2_silence':
        st.camera.position.set(0, 0.35, 6.8);
        _lookTarget.set(0, 0.2, 0);
        break;
      case 'l2_gap_macro':
        st.camera.position.set(0.15, 2.05, 3.6 - p * 0.6);
        _lookTarget.set(0, 1.8, 0);
        break;
      case 'l2_pullback':
        st.camera.position.set(-0.6 + p * 0.6, 0.6 + p * 0.8, 4.4 + p * 7.2);
        _lookTarget.set(0, 0, -1.6);
        break;
      case 'l2_stretch':
        st.camera.position.set(0, 0.2, 10.6 + p * 3.2);
        _lookTarget.set(0, 0.15, 0);
        break;
      case 'cta_frame':
      case 'cta_lock':
        st.camera.position.set(Math.sin(t * 0.25) * 0.45, 0.3, 12.2);
        _lookTarget.set(0, 0.1, 0);
        break;
      default:
        st.camera.position.set(0, 0.5, 6.8);
    }

    st.camera.lookAt(_lookTarget);
    st.camera.rotation.z += camRoll;

    // Accent rim light flare on climax ("أطول")
    st.rimLight.intensity =
      activeShot.mode === 'l2_stretch'
        ? 6.5 + Math.sin(t * 2.2) * 1.2
        : activeShot.mode === 'l2_gap_macro'
          ? 7.2
          : 4.5;

    st.renderer.render(st.scene, st.camera);
  }, [timeSec, activeShot, shotProgress]);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: RABIIYAT_WIDTH,
        height: RABIIYAT_HEIGHT,
      }}
    />
  );
};
