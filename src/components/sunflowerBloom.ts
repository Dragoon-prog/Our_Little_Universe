import * as THREE from 'three';
import type { FlowerMessageConfig } from '../config/messages';
import { createSunflowerDiskTexture } from '../core/textures';

export interface BloomingFlowerHandle {
  config: FlowerMessageConfig;
  root: THREE.Group;
  head: THREE.Group;
  hitMesh: THREE.Mesh;
  progress: number;
  setBloomProgress: (t: number) => void;
  updateIdle: (elapsed: number, isHovered: boolean) => void;
}

function createSunflowerPetalGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.08, 0.14, -0.14, 0.42, -0.08, 0.68);
  shape.quadraticCurveTo(0, 0.88, 0.08, 0.68);
  shape.bezierCurveTo(0.14, 0.42, 0.08, 0.14, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ny = y / 0.88;
    // Slight natural outward arch and gentle cup cross-section
    const arch = Math.sin(ny * Math.PI) * 0.09 - Math.pow(ny, 2.2) * 0.05;
    const cup = x * x * 2.1;
    pos.setZ(i, arch + cup);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSepalGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.11, 0.16, -0.12, 0.44, 0, 0.64);
  shape.bezierCurveTo(0.12, 0.44, 0.11, 0.16, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, Math.sin((y / 0.64) * Math.PI) * 0.08);
  }
  geo.computeVertexNormals();
  return geo;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * TikTok-inspired sequential 3D sunflower bloom:
 * 1. Tightly closed green bud
 * 2. Outer green sepals gradually separate and bend backward
 * 3. Yellow petals emerge and unfold in a staggered wave
 * 4. Individual petals rotate, extend, and curve outward
 * 5. Flower head expands and textured brown central seed disk reveals
 * 6. Gentle settling sway at full bloom
 */
export function buildBloomingSunflower(
  config: FlowerMessageConfig,
  maxAnisotropy: number,
): BloomingFlowerHandle {
  const root = new THREE.Group();
  root.position.set(config.offsetX, 0, config.offsetZ);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f6f2a, roughness: 0.78 });
  const sepalMat = new THREE.MeshStandardMaterial({
    color: 0x4b8030,
    roughness: 0.66,
    side: THREE.DoubleSide,
  });
  const petalOuterMat = new THREE.MeshStandardMaterial({
    color: config.primaryColor,
    roughness: 0.46,
    side: THREE.DoubleSide,
  });
  const petalInnerMat = new THREE.MeshStandardMaterial({
    color: config.secondaryColor,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  const diskTex = createSunflowerDiskTexture(maxAnisotropy);
  const diskMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: diskTex,
    roughness: 0.88,
  });

  // Slightly curved organic stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(config.offsetX * -0.08, config.stemHeight * 0.48, 0.08),
    new THREE.Vector3(0, config.stemHeight, 0),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 14, 0.075, 10, false), stemMat));

  // Two large heart-shaped stem leaves
  const leafGeo = createSepalGeo();
  for (let i = 0; i < 2; i++) {
    const leaf = new THREE.Mesh(leafGeo, sepalMat);
    leaf.position.set(i === 0 ? -0.06 : 0.06, config.stemHeight * (0.36 + i * 0.2), 0.02);
    leaf.rotation.set(0.9, i === 0 ? -1.4 : 1.4, 0);
    leaf.scale.set(1.5, 1.45, 1);
    root.add(leaf);
  }

  const head = new THREE.Group();
  head.position.set(0, config.stemHeight, 0);
  head.rotation.set(config.tiltX, 0, config.tiltZ);
  root.add(head);

  // Receptacle / base cup
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), stemMat);
  cup.scale.set(1, 0.62, 1);
  cup.position.y = -0.08;
  head.add(cup);

  // Central brown seed disk with planar XZ UV mapping so the radial seed spiral stays centered
  const diskGeo = new THREE.SphereGeometry(0.44, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const diskPos = diskGeo.attributes.position;
  const diskUv = diskGeo.attributes.uv;
  for (let i = 0; i < diskPos.count; i++) {
    const u = 0.5 + diskPos.getX(i) / (0.44 * 2.04);
    const v = 0.5 + diskPos.getZ(i) / (0.44 * 2.04);
    diskUv.setXY(i, u, v);
  }
  diskUv.needsUpdate = true;
  const disk = new THREE.Mesh(diskGeo, diskMat);
  disk.scale.set(1, 0.36, 1);
  disk.position.y = 0.05;
  head.add(disk);

  // Green outer sepals (separate & curl backward first)
  const sepalGeo = createSepalGeo();
  const sepals: THREE.Group[] = [];
  const sepalCount = 12;
  for (let i = 0; i < sepalCount; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / sepalCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(0, -0.04, 0.26);
    const mesh = new THREE.Mesh(sepalGeo, sepalMat);
    pivot.add(mesh);
    holder.add(pivot);
    head.add(holder);
    sepals.push(pivot);
  }

  // Two staggered rings of individual 3D sunflower petals
  const petalGeo = createSunflowerPetalGeo();
  interface PetalAnim {
    pivot: THREE.Group;
    mesh: THREE.Mesh;
    ringIndex: number;
    staggerDelay: number;
  }
  const petals: PetalAnim[] = [];

  const outerCount = 18;
  for (let i = 0; i < outerCount; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / outerCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.01, 0.24);
    const mesh = new THREE.Mesh(petalGeo, petalOuterMat);
    pivot.add(mesh);
    holder.add(pivot);
    head.add(holder);
    petals.push({
      pivot,
      mesh,
      ringIndex: 0,
      staggerDelay: (i / outerCount) * 0.26,
    });
  }

  const innerCount = 16;
  for (let i = 0; i < innerCount; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / innerCount) * Math.PI * 2 + Math.PI / innerCount;
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.04, 0.22);
    const mesh = new THREE.Mesh(petalGeo, petalInnerMat);
    pivot.add(mesh);
    holder.add(pivot);
    head.add(holder);
    petals.push({
      pivot,
      mesh,
      ringIndex: 1,
      staggerDelay: 0.14 + (i / innerCount) * 0.24,
    });
  }

  // Generous invisible raycast target
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.userData.flowerId = config.id;
  head.add(hitMesh);

  let currentProgress = 0;

  const setBloomProgress = (rawT: number) => {
    const t = THREE.MathUtils.clamp(rawT, 0, 1);
    currentProgress = t;

    // Head gradually expands as it awakens
    const headScale = 0.62 + smoothstep(0.05, 0.92, t) * 0.56;
    head.scale.setScalar(headScale);

    // Stage 1-2: Green outer sepals unfold and bend backward (0.0 -> 0.45)
    sepals.forEach((pivot, i) => {
      const local = smoothstep((i / sepalCount) * 0.12, 0.42 + (i / sepalCount) * 0.12, t);
      // From closed upward cone (-0.08 rad) out and backward (+2.05 rad)
      pivot.rotation.x = THREE.MathUtils.lerp(0.08, 2.08, local);
      pivot.position.z = THREE.MathUtils.lerp(0.18, 0.34, local);
    });

    // Stage 3-7: Staggered individual petal unfolding
    for (const p of petals) {
      const start = 0.16 + p.staggerDelay;
      const end = Math.min(0.96, start + 0.46);
      const local = smoothstep(start, end, t);

      // Slight settling overshoot near full bloom
      const settle = t > end ? Math.sin(((t - end) / Math.max(0.04, 1 - end)) * Math.PI) * 0.045 : 0;

      const closedAngle = p.ringIndex === 0 ? 0.1 : 0.04;
      const openAngle = p.ringIndex === 0 ? 1.54 : 1.32;
      p.pivot.rotation.x = THREE.MathUtils.lerp(closedAngle, openAngle, local) + settle;

      const extend = 0.38 + local * (p.ringIndex === 0 ? 0.68 : 0.56);
      p.mesh.scale.set(0.75 + local * 0.28, extend, 1);
      p.pivot.position.z = THREE.MathUtils.lerp(0.12, p.ringIndex === 0 ? 0.36 : 0.32, local);
    }

    // Stage 9: Brown seed disk rises and expands after petals open
    const diskT = smoothstep(0.32, 0.88, t);
    disk.scale.set(0.32 + diskT * 0.72, 0.14 + diskT * 0.26, 0.32 + diskT * 0.72);
    disk.position.y = THREE.MathUtils.lerp(-0.08, 0.04, diskT);
  };

  setBloomProgress(0);

  return {
    config,
    root,
    head,
    hitMesh,
    get progress() {
      return currentProgress;
    },
    setBloomProgress,
    updateIdle: (elapsed, isHovered) => {
      const swayX = Math.sin(elapsed * 0.9) * 0.035;
      const swayZ = Math.cos(elapsed * 0.72) * 0.03;
      head.rotation.x = config.tiltX + swayX;
      head.rotation.z = config.tiltZ + swayZ;
      const targetScale = isHovered ? 1.06 : 1.0;
      root.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
    },
  };
}
