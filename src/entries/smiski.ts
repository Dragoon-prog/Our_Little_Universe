import '../styles/shared.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createThreeStage } from '../core/renderer';
import { UniverseAudio } from '../core/audio';
import { markSmiskiDiscovered, markWorldVisited } from '../core/progression';
import { mountWorldHud } from '../core/uiShell';
import { createGlowSpriteTexture, createWoodFloorTexture } from '../core/textures';
import { SMISKI_CHARACTERS } from '../config/smiskis';
import { buildSmiskiActors, type SmiskiActor } from '../components/smiskiFigures';

const sceneRoot = document.getElementById('scene-root')!;
const uiRoot = document.getElementById('ui-root')!;

// Mark Smiski World visited immediately (including direct URL visits)
let progress = markWorldVisited('smiski');
let lightsOn = false;
document.body.dataset.world = 'smiski';
document.body.dataset.lights = 'off';
document.body.dataset.allVisited = String(progress.finalSurpriseUnlocked);

const audio = new UniverseAudio('smiski');

const stage = createThreeStage(sceneRoot, {
  fov: 48,
  near: 0.1,
  far: 120,
  background: 0x0b1014,
  exposure: 1.05,
  envIntensity: 0.22,
});

const { scene, camera, renderer, isSoftwareGl } = stage;
scene.fog = new THREE.FogExp2(0x0b1014, 0.042);

camera.position.set(0.4, 3.85, 8.6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = !isSoftwareGl;
controls.dampingFactor = 0.05;
controls.minDistance = 4.2;
controls.maxDistance = 13.5;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minPolarAngle = Math.PI * 0.16;
controls.target.set(-0.2, 1.35, -1.2);
controls.update();

// Lighting rig (smoothly toggled by light switch!)
const hemi = new THREE.HemisphereLight(0x9fb8c9, 0x26201a, 0.24);
scene.add(hemi);

const roomKey = new THREE.DirectionalLight(0xffe8c2, 0.22);
roomKey.position.set(4, 8, 5);
if (!isSoftwareGl) {
  roomKey.castShadow = true;
  roomKey.shadow.mapSize.set(1024, 1024);
  roomKey.shadow.bias = -0.0005;
}
scene.add(roomKey);

const deskLampLight = new THREE.PointLight(0xffcf88, 1.2, 9.5, 1.8);
deskLampLight.position.set(3.2, 2.35, -2.5);
scene.add(deskLampLight);

const moonLight = new THREE.PointLight(0x99bce8, 2.2, 12, 1.6);
moonLight.position.set(-4.2, 3.4, 1.2);
scene.add(moonLight);

// Cozy room architecture
const woodTex = createWoodFloorTexture(stage.maxAnisotropy);
woodTex.repeat.set(3, 3);
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 12),
  new THREE.MeshStandardMaterial({ color: 0xffffff, map: woodTex, roughness: 0.85 }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({ color: 0x3b4448, roughness: 0.92 });
const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6.2, 0.25), wallMat);
backWall.position.set(0, 3.1, -4.4);
backWall.receiveShadow = true;
scene.add(backWall);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6.2, 12), wallMat);
leftWall.position.set(-5.4, 3.1, 0.8);
leftWall.receiveShadow = true;
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6.2, 12), wallMat);
rightWall.position.set(5.4, 3.1, 0.8);
scene.add(rightWall);

// Baseboard trim
const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c4a3a, roughness: 0.78 });
const baseboard = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.24, 0.32), trimMat);
baseboard.position.set(0, 0.12, -4.28);
scene.add(baseboard);

// Moonlit window on left wall
const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 2.3), trimMat);
windowFrame.position.set(-5.25, 2.75, 1.35);
scene.add(windowFrame);

const windowPane = new THREE.Mesh(
  new THREE.PlaneGeometry(1.95, 1.95),
  new THREE.MeshBasicMaterial({ color: 0x162a4a }),
);
windowPane.rotation.y = Math.PI / 2;
windowPane.position.set(-5.15, 2.75, 1.35);
scene.add(windowPane);

const windowMoon = new THREE.Mesh(
  new THREE.CircleGeometry(0.28, 20),
  new THREE.MeshBasicMaterial({ color: 0xf7efc8 }),
);
windowMoon.rotation.y = Math.PI / 2;
windowMoon.position.set(-5.13, 3.15, 1.0);
scene.add(windowMoon);

// Cozy woven rug
const rug = new THREE.Mesh(
  new THREE.CylinderGeometry(2.65, 2.65, 0.04, 32),
  new THREE.MeshStandardMaterial({ color: 0x6b6054, roughness: 0.96 }),
);
rug.position.set(0.5, 0.02, 0.3);
rug.receiveShadow = true;
scene.add(rug);

// Bookshelf on back-left wall
const shelfWood = new THREE.MeshStandardMaterial({ color: 0x664932, roughness: 0.78 });
const bookshelf = new THREE.Group();
bookshelf.position.set(-3.1, 0, -3.7);
const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 0.9), shelfWood);
sideL.position.set(-1.3, 1.55, 0);
const sideR = sideL.clone();
sideR.position.x = 1.3;
bookshelf.add(sideL, sideR);

for (let i = 0; i < 4; i++) {
  const plank = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.1, 0.9), shelfWood);
  plank.position.set(0, 0.4 + i * 0.85, 0);
  plank.receiveShadow = true;
  plank.castShadow = true;
  bookshelf.add(plank);
}

// Colorful miniature books (leaving a cozy gap on the shelf where Sora hides!)
const bookColors = [0x8b4d52, 0x4b6a7c, 0xc79e54, 0x5c7a56, 0x7d6082];
for (let i = 0; i < 12; i++) {
  const row = Math.floor(i / 4);
  const col = i % 4;
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.56 + (i % 3) * 0.08, 0.52),
    new THREE.MeshStandardMaterial({ color: bookColors[i % bookColors.length], roughness: 0.78 }),
  );
  book.position.set(-0.82 + col * 0.34, 0.74 + row * 0.85, 0.06);
  bookshelf.add(book);
}
scene.add(bookshelf);

// Low coffee table + warm ceramic mug
const table = new THREE.Group();
table.position.set(-0.6, 0, 0.45);
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.2), shelfWood);
tableTop.position.y = 0.66;
tableTop.castShadow = true;
tableTop.receiveShadow = true;
table.add(tableTop);
for (const lx of [-0.95, 0.95]) {
  for (const lz of [-0.45, 0.45]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.66, 8), shelfWood);
    leg.position.set(lx, 0.33, lz);
    table.add(leg);
  }
}
const mug = new THREE.Mesh(
  new THREE.CylinderGeometry(0.14, 0.12, 0.24, 14),
  new THREE.MeshStandardMaterial({ color: 0xeae1d0, roughness: 0.32 }),
);
mug.position.set(0.35, 0.84, 0.1);
table.add(mug);
scene.add(table);

// Side table + cozy desk lamp
const sideTable = new THREE.Group();
sideTable.position.set(3.2, 0, -2.5);
const stTop = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 20), shelfWood);
stTop.position.y = 1.18;
sideTable.add(stTop);
const stStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.18, 12), shelfWood);
stStem.position.y = 0.59;
sideTable.add(stStem);
const lampPole = new THREE.Mesh(
  new THREE.CylinderGeometry(0.035, 0.05, 0.95, 10),
  new THREE.MeshStandardMaterial({ color: 0x3b3d3e, metalness: 0.6, roughness: 0.32 }),
);
lampPole.position.set(0, 1.72, -0.2);
sideTable.add(lampPole);
const lampShadeMat = new THREE.MeshStandardMaterial({
  color: 0xfff0cc,
  emissive: 0xffc86e,
  emissiveIntensity: 0.45,
  roughness: 0.78,
});
const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.48, 0.48, 18), lampShadeMat);
lampShade.position.set(0, 2.15, -0.2);
sideTable.add(lampShade);
scene.add(sideTable);

// Cozy floor cushions
const cushionGeo = new THREE.CylinderGeometry(0.65, 0.72, 0.24, 18);
const c1 = new THREE.Mesh(cushionGeo, new THREE.MeshStandardMaterial({ color: 0x7a6d5e, roughness: 0.94 }));
c1.position.set(2.3, 0.14, 1.0);
scene.add(c1);
const c2 = new THREE.Mesh(cushionGeo, new THREE.MeshStandardMaterial({ color: 0x5c6b66, roughness: 0.94 }));
c2.position.set(-3.15, 0.42, 1.35);
c2.scale.set(1.25, 1.4, 1.15);
scene.add(c2);

// Interactive 3D Wall Light Switch on back wall
const switchGroup = new THREE.Group();
switchGroup.position.set(2.1, 2.45, -4.22);
const switchPlate = new THREE.Mesh(
  new THREE.BoxGeometry(0.36, 0.54, 0.08),
  new THREE.MeshStandardMaterial({ color: 0xebe4d5, roughness: 0.45 }),
);
switchGroup.add(switchPlate);
const switchToggle = new THREE.Mesh(
  new THREE.BoxGeometry(0.11, 0.2, 0.08),
  new THREE.MeshStandardMaterial({ color: 0xd0c6b4, roughness: 0.35 }),
);
switchToggle.position.z = 0.06;
switchToggle.rotation.x = 0.28;
switchGroup.add(switchToggle);
const switchHit = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.85, 0.3),
  new THREE.MeshBasicMaterial({ visible: false }),
);
switchHit.userData.isLightSwitch = true;
switchGroup.add(switchHit);
scene.add(switchGroup);

// Floating soft green dust particles
const glowTex = createGlowSpriteTexture();
const dustCount = 120;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 9.5;
  dustPos[i * 3 + 1] = 0.3 + Math.random() * 4.5;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8.0;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  color: 0xa2f29c,
  size: 0.16,
  map: glowTex,
  transparent: true,
  opacity: 0.65,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

// Build all Smiski characters
const actors: SmiskiActor[] = buildSmiskiActors(SMISKI_CHARACTERS);
const smiskiHitMeshes: THREE.Object3D[] = [];
for (const actor of actors) {
  scene.add(actor.root);
  smiskiHitMeshes.push(actor.hitMesh);
}

const hud = mountWorldHud({
  root: uiRoot,
  currentPage: 'smiski',
  title: 'The Smiski World',
  subtitle: 'Switch off the lights to let them glow, and peek closely in the corners.',
  audio,
  progress,
  showHomeButton: true,
  extraActions: [
    {
      id: 'light-switch',
      label: 'Lights: Off',
      active: false,
      onClick: () => toggleLights(),
    },
  ],
});

function toggleLights() {
  lightsOn = !lightsOn;
  document.body.dataset.lights = lightsOn ? 'on' : 'off';
  audio.playTone(lightsOn ? 460 : 320, 0.18, 0.08, 'triangle');
  hud.setExtraActionLabel('light-switch', lightsOn ? 'Lights: On' : 'Lights: Off', lightsOn);

  const bgTarget = new THREE.Color(lightsOn ? 0x26211c : 0x0b1014);
  gsap.to(scene.background as THREE.Color, {
    r: bgTarget.r,
    g: bgTarget.g,
    b: bgTarget.b,
    duration: 0.75,
  });
  gsap.to(scene.fog as THREE.FogExp2, {
    density: lightsOn ? 0.016 : 0.042,
    duration: 0.75,
  });
  gsap.to(hemi, { intensity: lightsOn ? 1.15 : 0.24, duration: 0.75 });
  gsap.to(roomKey, { intensity: lightsOn ? 1.65 : 0.22, duration: 0.75 });
  gsap.to(deskLampLight, { intensity: lightsOn ? 6.5 : 1.2, duration: 0.75 });
  gsap.to(lampShadeMat, { emissiveIntensity: lightsOn ? 1.25 : 0.35, duration: 0.75 });
  gsap.to(dustMat, { opacity: lightsOn ? 0.22 : 0.65, duration: 0.75 });
  gsap.to(switchToggle.rotation, { x: lightsOn ? -0.28 : 0.28, duration: 0.22 });
}

// Proximity-based cursor glow system + click discovery
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(-10, -10);
const pointerPx = { x: -1000, y: -1000 };
const _proj = new THREE.Vector3();
let hoveredSmiskiId: string | null = null;
let hoveredSwitch = false;
let lastRaycastAt = 0;

function checkHover() {
  raycaster.setFromCamera(pointerNdc, camera);
  const switchHits = raycaster.intersectObject(switchHit, false);
  if (switchHits.length > 0) {
    hoveredSwitch = true;
    hoveredSmiskiId = null;
    renderer.domElement.style.cursor = 'pointer';
    hud.updateTooltip(true, pointerPx.x, pointerPx.y, 'Light Switch', lightsOn ? 'Turn lights off to see them glow' : 'Turn lights on');
    return;
  }
  hoveredSwitch = false;

  const hits = raycaster.intersectObjects(smiskiHitMeshes, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.smiskiId as string;
    const actor = actors.find((a) => a.config.id === id);
    if (actor) {
      hoveredSmiskiId = id;
      renderer.domElement.style.cursor = 'pointer';
      hud.updateTooltip(true, pointerPx.x, pointerPx.y, actor.config.name, actor.config.hoverHint);
      return;
    }
  }
  hoveredSmiskiId = null;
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
  pointerPx.x = e.clientX;
  pointerPx.y = e.clientY;
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  checkHover();

  if (hoveredSwitch) {
    toggleLights();
    return;
  }
  if (!hoveredSmiskiId) return;

  const actor = actors.find((a) => a.config.id === hoveredSmiskiId);
  if (!actor) return;
  actor.triggerReaction();
  audio.playSmiskiPop();
  progress = markSmiskiDiscovered(actor.config.id);
  hud.openInfoPanel({
    kicker: `${actor.config.area}${actor.config.isHidden ? ' · Hidden Discovery' : ''}`,
    title: actor.config.secretTitle,
    latin: actor.config.name,
    description: actor.config.secretMessage,
  });
});

window.requestAnimationFrame(() => {
  window.setTimeout(() => hud.hideLoader(), 260);
});

stage.startLoop((dt, elapsed) => {
  controls.update();

  const w = window.innerWidth;
  const h = window.innerHeight;
  const radiusThreshold = Math.min(w, h) * 0.34;

  // Gradual cursor-distance proximity glow for every Smiski
  for (const actor of actors) {
    actor.root.getWorldPosition(_proj);
    _proj.y += 0.45;
    _proj.project(camera);
    const sx = ((_proj.x + 1) / 2) * w;
    const sy = (-(_proj.y - 1) / 2) * h;
    const dist = Math.hypot(pointerPx.x - sx, pointerPx.y - sy);
    const prox = _proj.z < 1 ? THREE.MathUtils.clamp(1 - dist / radiusThreshold, 0, 1) : 0;
    actor.update(dt, elapsed, lightsOn, hoveredSmiskiId === actor.config.id ? 1 : prox);
  }

  // Gentle drifting dust motes
  const dp = dustGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < dustCount; i++) {
    let y = dp.getY(i) + dt * 0.08 * (i % 2 === 0 ? 1 : 0.6);
    if (y > 4.9) y = 0.3;
    dp.setY(i, y);
  }
  dp.needsUpdate = true;
});

window.addEventListener('beforeunload', () => {
  audio.dispose();
  controls.dispose();
  stage.dispose();
});
