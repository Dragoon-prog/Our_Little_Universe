import '../styles/shared.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createThreeStage } from '../core/renderer';
import { UniverseAudio } from '../core/audio';
import {
  markWorldVisited,
  setAllFlowerStates,
  setFlowerState,
  type FlowerBloomState,
} from '../core/progression';
import { mountWorldHud } from '../core/uiShell';
import {
  createGlowSpriteTexture,
  createMeadowGrassTexture,
  createSunflowerDiskTexture,
} from '../core/textures';
import { FLOWER_MESSAGES } from '../config/messages';
import { buildBloomingSunflower, type BloomingFlowerHandle } from '../components/sunflowerBloom';
import { buildBloomingPeony } from '../components/peonyBloom';

const sceneRoot = document.getElementById('scene-root')!;
const uiRoot = document.getElementById('ui-root')!;

// Mark Sunflower Garden visited immediately (including direct URL visits)
const progress = markWorldVisited('sunflower');
document.body.dataset.world = 'sunflower';
document.body.dataset.allVisited = String(progress.finalSurpriseUnlocked);

const audio = new UniverseAudio('sunflower');

const stage = createThreeStage(sceneRoot, {
  fov: 46,
  near: 0.1,
  far: 240,
  background: 0xeed9a8,
  exposure: 1.08,
  envIntensity: 0.72,
});

const { scene, camera, renderer, isSoftwareGl } = stage;
scene.fog = new THREE.FogExp2(0xefd9ab, 0.0175);

camera.position.set(0, 4.15, 7.6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = !isSoftwareGl;
controls.dampingFactor = 0.05;
controls.minDistance = 4.2;
controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minPolarAngle = Math.PI * 0.15;
controls.target.set(0, 2.25, -0.2);
controls.update();

// Golden hour lighting
const hemi = new THREE.HemisphereLight(0xffe9b5, 0x5c7536, 1.05);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight(0xfff1c9, 2.35);
sunLight.position.set(10, 16, 10);
if (!isSoftwareGl) {
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -8;
  sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 8;
  sunLight.shadow.camera.bottom = -8;
  sunLight.shadow.bias = -0.0005;
}
scene.add(sunLight);

const warmRim = new THREE.DirectionalLight(0xffcf78, 0.9);
warmRim.position.set(-10, 6, -12);
scene.add(warmRim);

// Subtle golden sky dome gradient
const skyCanvas = document.createElement('canvas');
skyCanvas.width = 16;
skyCanvas.height = 256;
const sctx = skyCanvas.getContext('2d')!;
const sGrad = sctx.createLinearGradient(0, 0, 0, 256);
sGrad.addColorStop(0, '#6ba4d9');
sGrad.addColorStop(0.45, '#b8d7e8');
sGrad.addColorStop(0.75, '#f5d89e');
sGrad.addColorStop(1, '#ecc172');
sctx.fillStyle = sGrad;
sctx.fillRect(0, 0, 16, 256);
const skyTex = new THREE.CanvasTexture(skyCanvas);
skyTex.colorSpace = THREE.SRGBColorSpace;
const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(120, 24, 16),
  new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }),
);
scene.add(skyDome);

// Rolling meadow terrain
const grassTex = createMeadowGrassTexture(stage.maxAnisotropy);
grassTex.repeat.set(16, 16);
const groundGeo = new THREE.PlaneGeometry(140, 140, 24, 24);
groundGeo.rotateX(-Math.PI / 2);
const gPos = groundGeo.attributes.position;
for (let i = 0; i < gPos.count; i++) {
  const x = gPos.getX(i);
  const z = gPos.getZ(i);
  const d = Math.hypot(x, z);
  const hill = d < 4.5 ? 0 : Math.sin(x * 0.08) * Math.cos(z * 0.07) * 1.15;
  gPos.setY(i, hill);
}
groundGeo.computeVertexNormals();
const ground = new THREE.Mesh(
  groundGeo,
  new THREE.MeshStandardMaterial({ color: 0xffffff, map: grassTex, roughness: 0.94 }),
);
ground.receiveShadow = true;
scene.add(ground);

// Background field of swaying sunflowers (InstancedMesh stems & blooms)
const fieldCount = 72;
const bgStemGeo = new THREE.CylinderGeometry(0.055, 0.075, 2.35, 6);
bgStemGeo.translate(0, 1.175, 0);
const bgStemMat = new THREE.MeshStandardMaterial({ color: 0x45732b, roughness: 0.8 });
const bgHeadGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.07, 14);
bgHeadGeo.rotateX(Math.PI / 2);
const bgCenterGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.09, 12);
bgCenterGeo.rotateX(Math.PI / 2);
bgCenterGeo.translate(0, 0, 0.045);
const bgPetalMat = new THREE.MeshStandardMaterial({ color: 0xf0be32, roughness: 0.58 });
const bgCenterMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  map: createSunflowerDiskTexture(stage.maxAnisotropy),
  roughness: 0.9,
});

const bgStems = new THREE.InstancedMesh(bgStemGeo, bgStemMat, fieldCount);
const bgPetals = new THREE.InstancedMesh(bgHeadGeo, bgPetalMat, fieldCount);
const bgCenters = new THREE.InstancedMesh(bgCenterGeo, bgCenterMat, fieldCount);
bgStems.frustumCulled = false;
bgPetals.frustumCulled = false;
bgCenters.frustumCulled = false;

interface BgFlowerMeta {
  x: number;
  z: number;
  h: number;
  phase: number;
  rotY: number;
}
const bgMeta: BgFlowerMeta[] = [];
for (let i = 0; i < fieldCount; i++) {
  const a = (i / fieldCount) * Math.PI * 2 + (i % 5) * 0.17;
  const r = 6.2 + (i % 6) * 4.5 + Math.random() * 2.5;
  // Keep camera sightline right in front clear
  const x = Math.cos(a) * r;
  let z = Math.sin(a) * r;
  if (z > 2 && Math.abs(x) < 3.6) z = -Math.abs(z) - 4;
  bgMeta.push({ x, z, h: 0.82 + (i % 4) * 0.16, phase: i * 0.7, rotY: -a * 0.3 });
}
scene.add(bgStems, bgPetals, bgCenters);

// Floating golden pollen particles
const glowTex = createGlowSpriteTexture();
const pollenCount = 190;
const pollenPos = new Float32Array(pollenCount * 3);
for (let i = 0; i < pollenCount; i++) {
  pollenPos[i * 3] = (Math.random() - 0.5) * 26;
  pollenPos[i * 3 + 1] = 0.4 + Math.random() * 7.5;
  pollenPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
}
const pollenGeo = new THREE.BufferGeometry();
pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
const pollen = new THREE.Points(
  pollenGeo,
  new THREE.PointsMaterial({
    color: 0xffe48a,
    size: 0.2,
    map: glowTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
scene.add(pollen);

// Central interactive bouquet bed (subtle moss mound framing the 5 hero flowers)
const mound = new THREE.Mesh(
  new THREE.CylinderGeometry(1.9, 2.5, 0.34, 24),
  new THREE.MeshStandardMaterial({ color: 0x4c6b2d, roughness: 0.94 }),
);
mound.position.set(0, 0.1, -0.15);
mound.receiveShadow = true;
scene.add(mound);

// Build the 5 central blooming flowers (1 Sunflower + 4 Blush-Pink Peonies)
const flowers: BloomingFlowerHandle[] = FLOWER_MESSAGES.map((cfg) =>
  cfg.species === 'sunflower'
    ? buildBloomingSunflower(cfg, stage.maxAnisotropy)
    : buildBloomingPeony(cfg),
);
const hitMeshes: THREE.Object3D[] = [];
const flowerStateMap: Record<string, FlowerBloomState> = {};
const activeTweens = new Set<string>();

for (const f of flowers) {
  scene.add(f.root);
  hitMeshes.push(f.hitMesh);
  const saved = progress.flowerStates[f.config.id];
  if (saved === 'bloomed') {
    flowerStateMap[f.config.id] = 'bloomed';
    f.setBloomProgress(1);
  } else {
    flowerStateMap[f.config.id] = 'bud';
    f.setBloomProgress(0.02);
  }
}

function bloomSingleFlower(flower: BloomingFlowerHandle, delaySec = 0) {
  const id = flower.config.id;
  if (activeTweens.has(id)) return;
  if (flowerStateMap[id] === 'bloomed') return;

  activeTweens.add(id);
  flowerStateMap[id] = 'blooming';
  const proxy = { t: flower.progress };

  gsap.to(proxy, {
    t: 1,
    duration: flower.config.species === 'sunflower' ? 3.2 : 2.6,
    delay: delaySec,
    ease: 'power2.inOut',
    onUpdate: () => {
      flower.setBloomProgress(proxy.t);
    },
    onComplete: () => {
      activeTweens.delete(id);
      flowerStateMap[id] = 'bloomed';
      setFlowerState(id, 'bloomed');
    },
  });
}

function bloomAllFlowers() {
  audio.playChime();
  flowers.forEach((f) => {
    if (flowerStateMap[f.config.id] !== 'bloomed') {
      bloomSingleFlower(f, f.config.bloomDelaySec * 0.65);
    }
  });
}

function replayAllBlooms() {
  audio.playChime();
  hud.closeInfoPanel();
  for (const f of flowers) {
    gsap.killTweensOf(f);
    activeTweens.delete(f.config.id);
    flowerStateMap[f.config.id] = 'bud';
    f.setBloomProgress(0.02);
  }
  const resetMap: Record<string, FlowerBloomState> = {};
  for (const f of flowers) resetMap[f.config.id] = 'bud';
  setAllFlowerStates(resetMap);

  flowers.forEach((f) => {
    bloomSingleFlower(f, 0.25 + f.config.bloomDelaySec);
  });
}

const hud = mountWorldHud({
  root: uiRoot,
  currentPage: 'sunflower',
  title: 'The Sunflower Garden',
  subtitle: 'Watch each bud unfold, then click a bloomed flower for its note.',
  audio,
  progress,
  showHomeButton: true,
  extraActions: [
    {
      id: 'bloom-all',
      label: 'Bloom all',
      onClick: bloomAllFlowers,
    },
    {
      id: 'replay-bloom',
      label: 'Replay bloom',
      onClick: replayAllBlooms,
    },
  ],
});

// Gently trigger initial sunflower bloom sequence if visitor has not yet bloomed it
const anyBloomed = Object.values(flowerStateMap).some((s) => s === 'bloomed');
if (!anyBloomed) {
  window.setTimeout(() => {
    flowers.forEach((f) => bloomSingleFlower(f, f.config.bloomDelaySec));
  }, 550);
}

// Raycasting
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(-10, -10);
const pointerPx = { x: 0, y: 0 };
let hoveredFlowerId: string | null = null;
let lastRaycastAt = 0;

function checkHover() {
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.flowerId as string;
    const f = flowers.find((item) => item.config.id === id);
    if (f) {
      hoveredFlowerId = id;
      renderer.domElement.style.cursor = 'pointer';
      const state = flowerStateMap[id];
      const hint =
        state === 'bloomed'
          ? 'Click to read its note'
          : state === 'blooming'
            ? 'Opening gently...'
            : 'Click to bloom';
      hud.updateTooltip(true, pointerPx.x, pointerPx.y, f.config.name, hint);
      return;
    }
  }
  hoveredFlowerId = null;
  renderer.domElement.style.cursor = 'grab';
  hud.updateTooltip(false, 0, 0, '');
}

renderer.domElement.addEventListener('pointermove', (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerPx.x = e.clientX;
  pointerPx.y = e.clientY;
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  const now = performance.now();
  if (now - lastRaycastAt > 45) {
    lastRaycastAt = now;
    checkHover();
  }
});

let downPos = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 7) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  checkHover();
  if (!hoveredFlowerId) return;

  const flower = flowers.find((f) => f.config.id === hoveredFlowerId);
  if (!flower) return;

  const state = flowerStateMap[flower.config.id];
  if (state === 'blooming') return; // prevent repeated clicks restarting ongoing animation
  if (state === 'bud') {
    audio.playChime();
    bloomSingleFlower(flower, 0);
    return;
  }

  audio.playChime();
  hud.openInfoPanel({
    kicker: flower.config.name,
    title: flower.config.title,
    description: flower.config.message,
    isPaper: true,
  });
});

window.requestAnimationFrame(() => {
  window.setTimeout(() => hud.hideLoader(), 260);
});

const _dummy = new THREE.Object3D();

stage.startLoop((dt, elapsed) => {
  controls.update();

  for (const f of flowers) {
    f.updateIdle(elapsed, hoveredFlowerId === f.config.id);
  }

  // Gentle wind sway across background sunflower field
  for (let i = 0; i < fieldCount; i++) {
    const m = bgMeta[i];
    const sway = Math.sin(elapsed * 1.15 + m.phase) * 0.08;
    _dummy.position.set(m.x, 0, m.z);
    _dummy.rotation.set(sway * 0.6, m.rotY, sway);
    _dummy.scale.setScalar(m.h);
    _dummy.updateMatrix();
    bgStems.setMatrixAt(i, _dummy.matrix);

    const headY = 2.35 * m.h;
    _dummy.position.set(m.x + sway * headY, headY, m.z);
    _dummy.rotation.set(0.25 + sway * 0.5, m.rotY, sway);
    _dummy.scale.setScalar(m.h);
    _dummy.updateMatrix();
    bgPetals.setMatrixAt(i, _dummy.matrix);
    bgCenters.setMatrixAt(i, _dummy.matrix);
  }
  bgStems.instanceMatrix.needsUpdate = true;
  bgPetals.instanceMatrix.needsUpdate = true;
  bgCenters.instanceMatrix.needsUpdate = true;

  // Floating golden pollen drift
  const pp = pollenGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pollenCount; i++) {
    let x = pp.getX(i) + dt * 0.25;
    let y = pp.getY(i) + Math.sin(elapsed * 0.8 + i) * dt * 0.14;
    if (x > 13) x = -13;
    if (y > 8) y = 0.5;
    pp.setX(i, x);
    pp.setY(i, y);
  }
  pp.needsUpdate = true;
});

window.addEventListener('beforeunload', () => {
  audio.dispose();
  controls.dispose();
  stage.dispose();
});
