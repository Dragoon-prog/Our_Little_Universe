import '../styles/shared.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createThreeStage } from '../core/renderer';
import { UniverseAudio } from '../core/audio';
import { markWorldVisited } from '../core/progression';
import { mountWorldHud } from '../core/uiShell';
import { createGlowSpriteTexture, createOceanSandTexture } from '../core/textures';
import { OCEAN_SPECIES, type OceanSpecies } from '../config/oceanSpecies';
import { createMarineActors, type MarineActor } from '../components/oceanCreatures';

const sceneRoot = document.getElementById('scene-root')!;
const uiRoot = document.getElementById('ui-root')!;

// Mark Ocean World visited immediately (including direct URL visits)
const progress = markWorldVisited('ocean');
document.body.dataset.world = 'ocean';
document.body.dataset.allVisited = String(progress.finalSurpriseUnlocked);

const audio = new UniverseAudio('ocean');

const stage = createThreeStage(sceneRoot, {
  fov: 54,
  near: 0.2,
  far: 220,
  background: 0x072644,
  exposure: 1.05,
  envIntensity: 0.55,
});

const { scene, camera, renderer, isSoftwareGl } = stage;
scene.fog = new THREE.FogExp2(0x093155, 0.0155);

camera.position.set(0, 8.2, 34);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = !isSoftwareGl;
controls.dampingFactor = 0.05;
controls.minDistance = 8;
controls.maxDistance = 54;
controls.maxPolarAngle = Math.PI * 0.56;
controls.minPolarAngle = Math.PI * 0.12;
controls.target.set(0, 5.2, 0);
controls.update();

// Lighting — sunlit turquoise surface vs deep navy abyss
const hemi = new THREE.HemisphereLight(0x69c7ff, 0x071e36, 1.15);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight(0xaee6ff, 1.75);
sunLight.position.set(14, 38, 12);
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0x3a89c4, 0.65);
rimLight.position.set(-18, 10, -24);
scene.add(rimLight);

// Rippled sandy seabed extending softly into fog
const sandTex = createOceanSandTexture(stage.maxAnisotropy);
sandTex.repeat.set(12, 12);
const floorGeo = new THREE.PlaneGeometry(180, 180, 32, 32);
floorGeo.rotateX(-Math.PI / 2);
const floorPos = floorGeo.attributes.position;
for (let i = 0; i < floorPos.count; i++) {
  const x = floorPos.getX(i);
  const z = floorPos.getZ(i);
  const dune = Math.sin(x * 0.09) * Math.cos(z * 0.08) * 1.1 + Math.sin(x * 0.22 + z * 0.14) * 0.28;
  floorPos.setY(i, dune - 1.4);
}
floorGeo.computeVertexNormals();
const seabed = new THREE.Mesh(
  floorGeo,
  new THREE.MeshStandardMaterial({ color: 0xffffff, map: sandTex, roughness: 0.92 }),
);
scene.add(seabed);

// Subtle sunlight shafts penetrating downward from the ocean surface
const rayMat = new THREE.MeshBasicMaterial({
  color: 0x8be2ff,
  transparent: true,
  opacity: 0.055,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});
const sunRays: THREE.Mesh[] = [];
for (let i = 0; i < 5; i++) {
  const rGeo = new THREE.CylinderGeometry(1.4, 5.2, 42, 8, 1, true);
  const ray = new THREE.Mesh(rGeo, rayMat);
  ray.position.set((i - 2) * 14, 18, -14 + (i % 3) * 11);
  ray.rotation.z = -0.22 + (i % 2) * 0.06;
  ray.rotation.x = 0.08;
  scene.add(ray);
  sunRays.push(ray);
}

// Coral reefs & underwater boulders
const rockMat = new THREE.MeshStandardMaterial({ color: 0x264459, roughness: 0.92 });
const rockGeo = new THREE.DodecahedronGeometry(1, 0);
const coralColors = [0xd96e7a, 0xe89a64, 0x9b6db8, 0x5ab8a8, 0xe3b85e];
const coralGeo = new THREE.ConeGeometry(0.32, 1.45, 7);

for (let i = 0; i < 32; i++) {
  const angle = (i / 32) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 10 + (i % 5) * 8.5;
  const rock = new THREE.Mesh(rockGeo, rockMat);
  const s = 1.2 + (i % 4) * 0.75;
  rock.scale.set(s * 1.4, s * 0.65, s * 1.1);
  rock.position.set(Math.cos(angle) * dist, -1.2, Math.sin(angle) * dist);
  rock.rotation.set(i * 0.2, i * 0.8, 0);
  scene.add(rock);

  // Small coral branches clustered on rock tops
  if (i % 2 === 0) {
    const cMat = new THREE.MeshStandardMaterial({
      color: coralColors[i % coralColors.length],
      roughness: 0.74,
    });
    for (let b = 0; b < 4; b++) {
      const branch = new THREE.Mesh(coralGeo, cMat);
      branch.position.set(
        rock.position.x + (b - 1.5) * 0.45,
        -0.1 + (b % 2) * 0.25,
        rock.position.z + ((b % 2) - 0.5) * 0.45,
      );
      branch.rotation.set((b - 1.5) * 0.22, b * 0.9, (b - 1.5) * 0.18);
      branch.scale.setScalar(0.75 + (b % 3) * 0.25);
      scene.add(branch);
    }
  }
}

// Swaying kelp aquatic plants (Instanced-feel via grouped blades)
const kelpMat = new THREE.MeshStandardMaterial({
  color: 0x2a6e54,
  roughness: 0.72,
  side: THREE.DoubleSide,
});
const kelpBlades: THREE.Mesh[] = [];
const bladeGeo = new THREE.PlaneGeometry(0.45, 4.8, 1, 6);
bladeGeo.translate(0, 2.4, 0);
for (let i = 0; i < 36; i++) {
  const angle = (i / 36) * Math.PI * 2;
  const dist = 12 + (i % 4) * 7.2;
  const blade = new THREE.Mesh(bladeGeo, kelpMat);
  blade.position.set(Math.cos(angle) * dist, -1.35, Math.sin(angle) * dist);
  blade.rotation.y = angle;
  blade.scale.y = 0.75 + (i % 4) * 0.3;
  blade.userData.phase = i * 0.65;
  scene.add(blade);
  kelpBlades.push(blade);
}

// Floating plankton dust & rising bubbles
const glowTex = createGlowSpriteTexture();
const bubbleCount = 140;
const bubblePos = new Float32Array(bubbleCount * 3);
for (let i = 0; i < bubbleCount; i++) {
  bubblePos[i * 3] = (Math.random() - 0.5) * 85;
  bubblePos[i * 3 + 1] = Math.random() * 26 - 1;
  bubblePos[i * 3 + 2] = (Math.random() - 0.5) * 85;
}
const bubbleGeo = new THREE.BufferGeometry();
bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));
const bubbles = new THREE.Points(
  bubbleGeo,
  new THREE.PointsMaterial({
    color: 0xc2ecff,
    size: 0.32,
    map: glowTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
scene.add(bubbles);

// Create all 19 distinct marine creatures (8 whales, 7 sharks, 4 extra species)
const actors: MarineActor[] = createMarineActors(OCEAN_SPECIES, stage.maxAnisotropy);
const hitMeshes: THREE.Object3D[] = [];
for (const actor of actors) {
  scene.add(actor.root);
  hitMeshes.push(actor.hitMesh);
}

// Background ambient fish school (InstancedMesh for crisp performance)
const fishGeo = new THREE.ConeGeometry(0.085, 0.36, 5);
fishGeo.rotateX(Math.PI / 2);
const fishMat = new THREE.MeshStandardMaterial({ color: 0x7cb6d9, roughness: 0.42 });
const fishCount = 60;
const fishSchool = new THREE.InstancedMesh(fishGeo, fishMat, fishCount);
fishSchool.frustumCulled = false;
scene.add(fishSchool);
const _dummy = new THREE.Object3D();

// HUD + Species Guide drawer
const speciesDrawer = document.createElement('aside');
speciesDrawer.className = 'catalog-drawer';
speciesDrawer.setAttribute('aria-label', 'Marine species guide');

function buildSpeciesGroupHtml(label: string, items: OceanSpecies[]): string {
  return `
    <p class="catalog-heading">${label}</p>
    ${items
      .map(
        (s) =>
          `<button type="button" class="catalog-item" data-species-btn="${s.id}"><span>${s.commonName}</span><small>${s.sizeSummary.split('(')[0].trim()}</small></button>`,
      )
      .join('')}
  `;
}

speciesDrawer.innerHTML = `
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
    <strong class="font-display" style="font-size:1.3rem;">Ocean Guide</strong>
    <button type="button" class="info-panel-close" data-close-drawer aria-label="Close species guide" style="width:32px;height:32px;">&times;</button>
  </div>
  ${buildSpeciesGroupHtml('Whales (8)', OCEAN_SPECIES.filter((s) => s.category === 'whale'))}
  ${buildSpeciesGroupHtml('Sharks (7)', OCEAN_SPECIES.filter((s) => s.category === 'shark'))}
  ${buildSpeciesGroupHtml('Reef & Open Sea', OCEAN_SPECIES.filter((s) => s.category === 'creature'))}
`;
uiRoot.appendChild(speciesDrawer);

const hud = mountWorldHud({
  root: uiRoot,
  currentPage: 'ocean',
  title: 'The Ocean World',
  subtitle: 'Click any whale, shark, or reef creature to meet it.',
  audio,
  progress,
  showHomeButton: true,
  extraActions: [
    {
      id: 'species-guide',
      label: 'Species guide',
      onClick: () => {
        speciesDrawer.classList.toggle('is-open');
      },
    },
  ],
});

speciesDrawer.querySelector('[data-close-drawer]')?.addEventListener('click', () => {
  speciesDrawer.classList.remove('is-open');
});

function selectSpecies(speciesId: string) {
  const actor = actors.find((a) => a.species.id === speciesId);
  if (!actor) return;
  const s = actor.species;
  audio.playCreatureCall(s.callFrequency);
  hud.openInfoPanel({
    kicker: `${s.category === 'whale' ? 'Whale' : s.category === 'shark' ? 'Shark' : 'Marine Life'} · ${s.sizeSummary}`,
    title: s.commonName,
    latin: s.scientificName,
    description: `${s.description}\n\nHabitat: ${s.habitat}`,
    facts: s.facts,
  });
}

speciesDrawer.querySelectorAll('[data-species-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-species-btn');
    if (id) {
      selectSpecies(id);
      speciesDrawer.classList.remove('is-open');
    }
  });
});

// Raycasting
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(-10, -10);
const pointerPx = { x: 0, y: 0 };
let hoveredSpeciesId: string | null = null;
let lastRaycastAt = 0;

function checkHover() {
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.speciesId as string;
    const actor = actors.find((a) => a.species.id === id);
    if (actor) {
      hoveredSpeciesId = id;
      renderer.domElement.style.cursor = 'pointer';
      hud.updateTooltip(true, pointerPx.x, pointerPx.y, actor.species.commonName, actor.species.scientificName);
      return;
    }
  }
  hoveredSpeciesId = null;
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
  if (now - lastRaycastAt > 50) {
    lastRaycastAt = now;
    checkHover();
  }
});

let downPos = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 7) return; // drag orbit, not click
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  checkHover();
  if (hoveredSpeciesId) {
    selectSpecies(hoveredSpeciesId);
  }
});

window.requestAnimationFrame(() => {
  window.setTimeout(() => hud.hideLoader(), 260);
});

stage.startLoop((dt, elapsed) => {
  controls.update();

  for (const actor of actors) {
    actor.update(dt, elapsed, hoveredSpeciesId === actor.species.id);
  }

  // Gentle sway on sunlight rays and kelp
  for (let i = 0; i < sunRays.length; i++) {
    sunRays[i].rotation.z = -0.22 + Math.sin(elapsed * 0.25 + i) * 0.04;
  }
  for (let i = 0; i < kelpBlades.length; i++) {
    const p = (kelpBlades[i].userData.phase as number) || 0;
    kelpBlades[i].rotation.z = Math.sin(elapsed * 0.85 + p) * 0.14;
  }

  // Update rising bubbles
  const bp = bubbleGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bubbleCount; i++) {
    let y = bp.getY(i) + dt * (0.45 + (i % 5) * 0.18);
    if (y > 24) y = -0.8;
    bp.setY(i, y);
  }
  bp.needsUpdate = true;

  // Background swirling school of tiny silver-blue fish
  for (let i = 0; i < fishCount; i++) {
    const a = elapsed * 0.34 + i * 0.18;
    const rad = 11 + Math.sin(elapsed * 0.4 + i) * 2.5;
    const x = Math.cos(a) * rad + ((i % 4) - 1.5) * 0.55;
    const z = Math.sin(a) * rad + (((i >> 2) % 4) - 1.5) * 0.55;
    const y = 3.2 + Math.sin(elapsed * 0.7 + i * 0.4) * 1.1;
    _dummy.position.set(x, y, z);
    _dummy.rotation.set(0, -a, 0);
    _dummy.scale.setScalar(0.85 + (i % 3) * 0.2);
    _dummy.updateMatrix();
    fishSchool.setMatrixAt(i, _dummy.matrix);
  }
  fishSchool.instanceMatrix.needsUpdate = true;
});

window.addEventListener('beforeunload', () => {
  audio.dispose();
  controls.dispose();
  stage.dispose();
});
