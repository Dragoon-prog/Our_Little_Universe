import '../styles/shared.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { createThreeStage } from '../core/renderer';
import { UniverseAudio } from '../core/audio';
import { loadProgress, markEnvelopeOpened, resetProgress, shouldResetOnHomeLoad } from '../core/progression';
import { navigateTo, resolveAppUrl } from '../core/navigation';
import { mountWorldHud } from '../core/uiShell';
import { buildSolarSystem } from '../components/planets';
import { buildGerberaBouquet } from '../components/gerberaBouquet';
import { buildHiddenEnvelope } from '../components/envelope';
import { mountLetterModal } from '../components/letterModal';
import { SITE_META, WORLDS, type WorldId } from '../config/worlds';

const sceneRoot = document.getElementById('scene-root')!;
const uiRoot = document.getElementById('ui-root')!;

const initialSearch = window.location.search;
const shouldReset = shouldResetOnHomeLoad(
  initialSearch,
  document.referrer,
  window.location.origin,
);
const progress = shouldReset ? resetProgress() : loadProgress();
if (initialSearch.includes('surprise=1') || initialSearch.includes('from=world')) {
  window.history.replaceState(null, '', resolveAppUrl('/'));
}

const showSurpriseByDefault = progress.finalSurpriseUnlocked && initialSearch.includes('surprise=1');
let viewMode: 'solar' | 'bouquet' = showSurpriseByDefault ? 'bouquet' : 'solar';

document.body.dataset.state = viewMode;
document.body.dataset.unlocked = String(progress.finalSurpriseUnlocked);

const audio = new UniverseAudio(viewMode === 'bouquet' ? 'bouquet' : 'space');

const stage = createThreeStage(sceneRoot, {
  fov: 46,
  near: 0.1,
  far: 450,
  background: 0x050814,
  exposure: 1.08,
  envIntensity: 0.65,
});

const { scene, camera, renderer } = stage;
scene.fog = new THREE.FogExp2(0x050814, 0.0085);

// Solar system scene group
const solar = buildSolarSystem(stage.maxAnisotropy);
scene.add(solar.root);

// Bouquet & Envelope scene group (only revealed once all 3 worlds are visited)
let bouquet: ReturnType<typeof buildGerberaBouquet> | null = null;
let envelope: ReturnType<typeof buildHiddenEnvelope> | null = null;
let bouquetGroup: THREE.Group | null = null;
let envelopeBasePos = new THREE.Vector3(0, 1.92, 1.12);
let envelopeOpenState: 'closed' | 'opening' | 'opened' = 'closed';
let bouquetWarmKey: THREE.DirectionalLight | null = null;
let bouquetRimLight: THREE.DirectionalLight | null = null;

function ensureBouquetBuilt() {
  if (bouquetGroup) return;
  bouquetGroup = new THREE.Group();
  bouquetGroup.position.set(0, 0, 0);

  bouquet = buildGerberaBouquet(stage.maxAnisotropy);
  bouquetGroup.add(bouquet.group);

  envelope = buildHiddenEnvelope(stage.maxAnisotropy);
  envelope.group.position.copy(envelopeBasePos);
  envelope.group.rotation.set(-0.26, 0.04, -0.05);
  envelope.group.scale.setScalar(1.06);
  bouquet.group.add(envelope.group);

  // Dedicated warm floral presentation lighting
  bouquetWarmKey = new THREE.DirectionalLight(0xfff1d6, 2.35);
  bouquetWarmKey.position.set(4.5, 7.5, 6.2);
  bouquetGroup.add(bouquetWarmKey);

  bouquetRimLight = new THREE.DirectionalLight(0xc2dcff, 1.05);
  bouquetRimLight.position.set(-5.0, 4.0, -4.5);
  bouquetGroup.add(bouquetRimLight);

  scene.add(bouquetGroup);
}

const letterModal = mountLetterModal(uiRoot, () => {
  if (envelopeOpenState === 'opened' && envelope) {
    hud.setExtraActionLabel('open-letter', 'Read letter');
  }
});

let isTransitioning = false;

function triggerEnvelopeSequence() {
  if (!envelope || !bouquet) return;
  if (envelopeOpenState === 'opening') return;
  if (envelopeOpenState === 'opened') {
    letterModal.open();
    return;
  }

  envelopeOpenState = 'opening';
  audio.playChime();
  hud.updateTooltip(false, 0, 0, '');

  const anim = { part: 0, open: 0 };
  const tl = gsap.timeline({
    onComplete: () => {
      envelopeOpenState = 'opened';
      markEnvelopeOpened();
      document.body.dataset.envelope = 'opened';
      hud.setExtraActionLabel('open-letter', 'Read letter');
      letterModal.open();
    },
  });

  // 1. Flowers gently part aside & envelope rises toward camera
  tl.to(anim, {
    part: 1,
    duration: 1.05,
    ease: 'power2.out',
    onUpdate: () => bouquet?.setPartProgress(anim.part),
  });
  tl.to(
    envelope.group.position,
    {
      x: 0,
      y: 2.35,
      z: 3.15,
      duration: 1.15,
      ease: 'power3.inOut',
    },
    0.2,
  );
  tl.to(
    envelope.group.rotation,
    {
      x: 0.0,
      y: 0.0,
      z: 0.0,
      duration: 1.0,
      ease: 'power2.out',
    },
    0.2,
  );
  // 2. Wax seal lifts, flap unfolds, letter slides out & unfolds
  tl.to(
    anim,
    {
      open: 1,
      duration: 1.85,
      ease: 'power2.inOut',
      onUpdate: () => envelope?.setOpenProgress(anim.open),
    },
    0.85,
  );
}

const extraActions = progress.finalSurpriseUnlocked
  ? [
      {
        id: 'toggle-view',
        label: viewMode === 'bouquet' ? 'Solar system' : 'View bouquet',
        onClick: () => {
          setViewMode(viewMode === 'bouquet' ? 'solar' : 'bouquet');
        },
      },
      {
        id: 'open-letter',
        label: progress.envelopeOpened ? 'Read letter' : 'Open envelope',
        onClick: () => {
          if (viewMode !== 'bouquet') {
            setViewMode('bouquet');
            window.setTimeout(triggerEnvelopeSequence, 650);
          } else {
            triggerEnvelopeSequence();
          }
        },
      },
    ]
  : [];

const hud = mountWorldHud({
  root: uiRoot,
  currentPage: 'home',
  title: SITE_META.title,
  subtitle: progress.finalSurpriseUnlocked
    ? 'A bouquet of gerberas—and a letter tucked right inside.'
    : SITE_META.subtitle,
  audio,
  progress,
  extraActions,
});

function setViewMode(mode: 'solar' | 'bouquet') {
  if (mode === 'bouquet' && !progress.finalSurpriseUnlocked) return;
  viewMode = mode;
  document.body.dataset.state = mode;

  if (mode === 'bouquet') {
    ensureBouquetBuilt();
    if (bouquetGroup) bouquetGroup.visible = true;
    audio.setMode('bouquet');
    hud.setExtraActionLabel('toggle-view', 'Solar system');

    // Move solar system back softly as glowing backdrop
    gsap.to(solar.root.position, { z: -28, duration: 1.2, ease: 'power2.inOut' });
    gsap.to(camera.position, { x: 0, y: 2.95, z: 7.35, duration: 1.25, ease: 'power3.inOut' });

    if (bouquet) {
      bouquet.setRevealProgress(0);
      const rev = { t: 0 };
      gsap.to(rev, {
        t: 1,
        duration: 1.85,
        ease: 'power2.out',
        onUpdate: () => bouquet?.setRevealProgress(rev.t),
      });
    }
  } else {
    if (bouquetGroup) bouquetGroup.visible = false;
    audio.setMode('space');
    hud.setExtraActionLabel('toggle-view', 'View bouquet');
    gsap.to(solar.root.position, { z: 0, duration: 1.0, ease: 'power2.out' });
    gsap.to(camera.position, { x: 0, y: 6.4, z: 22.8, duration: 1.15, ease: 'power3.inOut' });
  }
}

// Initial camera placement
if (viewMode === 'bouquet') {
  ensureBouquetBuilt();
  solar.root.position.z = -28;
  camera.position.set(0, 2.95, 7.35);
  if (bouquet) {
    const rev = { t: 0 };
    gsap.to(rev, {
      t: 1,
      duration: 1.9,
      delay: 0.25,
      ease: 'power2.out',
      onUpdate: () => bouquet?.setRevealProgress(rev.t),
    });
  }
} else {
  camera.position.set(0, 6.4, 22.8);
}

// Raycasting & parallax state
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(-10, -10);
const pointerPx = { x: 0, y: 0 };
const targetParallax = { x: 0, y: 0 };
const smoothParallax = { x: 0, y: 0 };
let hoveredWorldId: WorldId | null = null;
let hoveredEnvelope = false;
let lastRaycastAt = 0;

const _lookTarget = new THREE.Vector3();
const _worldPos = new THREE.Vector3();

function updatePointer(clientX: number, clientY: number) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerPx.x = clientX;
  pointerPx.y = clientY;
  pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  targetParallax.x = pointerNdc.x;
  targetParallax.y = pointerNdc.y;
}

function performHoverCheck() {
  if (isTransitioning || letterModal.isOpen()) {
    hoveredWorldId = null;
    hoveredEnvelope = false;
    renderer.domElement.style.cursor = 'default';
    hud.updateTooltip(false, 0, 0, '');
    return;
  }

  raycaster.setFromCamera(pointerNdc, camera);

  if (viewMode === 'solar') {
    const hits = raycaster.intersectObjects(solar.hitMeshes, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.worldId as WorldId;
      hoveredWorldId = id;
      hoveredEnvelope = false;
      renderer.domElement.style.cursor = 'pointer';
      const cfg = WORLDS[id];
      hud.updateTooltip(true, pointerPx.x, pointerPx.y, cfg.planetLabel, cfg.shortDescription);
      return;
    }
    hoveredWorldId = null;
    renderer.domElement.style.cursor = 'default';
    hud.updateTooltip(false, 0, 0, '');
  } else if (viewMode === 'bouquet' && envelope && envelopeOpenState === 'closed') {
    const hits = raycaster.intersectObject(envelope.hitMesh, false);
    if (hits.length > 0) {
      hoveredEnvelope = true;
      renderer.domElement.style.cursor = 'pointer';
      hud.updateTooltip(true, pointerPx.x, pointerPx.y, 'A sealed letter', 'Click to open your letter');
      return;
    }
    hoveredEnvelope = false;
    renderer.domElement.style.cursor = 'default';
    hud.updateTooltip(false, 0, 0, '');
  }
}

function enterWorld(worldId: WorldId) {
  if (isTransitioning) return;
  isTransitioning = true;
  audio.playChime();
  hud.updateTooltip(false, 0, 0, '');

  const planet = solar.planets.find((p) => p.config.id === worldId);
  if (planet) {
    planet.holder.getWorldPosition(_worldPos);
    gsap.to(camera.position, {
      x: _worldPos.x,
      y: _worldPos.y + 0.4,
      z: _worldPos.z + planet.config.radius * 2.1,
      duration: 0.72,
      ease: 'power2.in',
      onComplete: () => {
        navigateTo(WORLDS[worldId].url, 220);
      },
    });
  } else {
    navigateTo(WORLDS[worldId].url, 260);
  }
}

renderer.domElement.addEventListener('pointermove', (e) => {
  updatePointer(e.clientX, e.clientY);
  const now = performance.now();
  if (now - lastRaycastAt > 45) {
    lastRaycastAt = now;
    performHoverCheck();
  }
});

renderer.domElement.addEventListener('click', (e) => {
  updatePointer(e.clientX, e.clientY);
  performHoverCheck();

  if (viewMode === 'solar' && hoveredWorldId) {
    enterWorld(hoveredWorldId);
  } else if (viewMode === 'bouquet' && hoveredEnvelope) {
    triggerEnvelopeSequence();
  }
});

renderer.domElement.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    updatePointer(t.clientX, t.clientY);
    performHoverCheck();
    if (viewMode === 'solar' && hoveredWorldId) {
      enterWorld(hoveredWorldId);
    } else if (viewMode === 'bouquet' && hoveredEnvelope) {
      triggerEnvelopeSequence();
    }
  },
  { passive: true },
);

// Hide loader once initial frame is ready
window.requestAnimationFrame(() => {
  window.setTimeout(() => hud.hideLoader(), 280);
});

// Animation Loop
stage.startLoop((dt, elapsed) => {
  solar.update(dt, elapsed, viewMode === 'solar' ? hoveredWorldId : null);

  if (bouquet && bouquetGroup?.visible) {
    bouquet.update(dt, elapsed);
  }
  if (envelope && bouquetGroup?.visible) {
    envelope.updateIdle(elapsed, hoveredEnvelope, envelopeOpenState !== 'closed');
  }

  // Gentle camera parallax following mouse position when not mid-transition
  if (!isTransitioning) {
    smoothParallax.x = THREE.MathUtils.damp(smoothParallax.x, targetParallax.x, 3.2, dt);
    smoothParallax.y = THREE.MathUtils.damp(smoothParallax.y, targetParallax.y, 3.2, dt);

    if (viewMode === 'solar') {
      _lookTarget.set(smoothParallax.x * 1.1, smoothParallax.y * 0.65, 0);
      camera.lookAt(_lookTarget);
    } else {
      _lookTarget.set(smoothParallax.x * 0.55, 1.35 + smoothParallax.y * 0.25, 0);
      camera.lookAt(_lookTarget);
    }
  }
});

window.addEventListener('beforeunload', () => {
  audio.dispose();
  stage.dispose();
});
