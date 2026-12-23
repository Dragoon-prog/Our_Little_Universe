import * as THREE from 'three';
import type { FlowerMessageConfig } from '../config/messages';
import type { BloomingFlowerHandle } from './sunflowerBloom';

function createPeonyPetalGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.24, 0.16, -0.34, 0.48, -0.18, 0.66);
  shape.quadraticCurveTo(-0.06, 0.74, 0, 0.68);
  shape.quadraticCurveTo(0.06, 0.74, 0.18, 0.66);
  shape.bezierCurveTo(0.34, 0.48, 0.24, 0.16, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Lush deeply cupped peony petal shape
    const ny = y / 0.72;
    const cup = (x * x) * 2.1 + Math.sin(ny * Math.PI) * 0.12;
    pos.setZ(i, cup);
  }
  geo.computeVertexNormals();
  return geo;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function buildBloomingPeony(config: FlowerMessageConfig): BloomingFlowerHandle {
  const root = new THREE.Group();
  root.position.set(config.offsetX, 0, config.offsetZ);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f6e34, roughness: 0.76 });
  const outerMat = new THREE.MeshStandardMaterial({
    color: config.primaryColor,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: config.secondaryColor,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  const stamenMat = new THREE.MeshStandardMaterial({
    color: config.centerColor,
    roughness: 0.7,
  });

  // Curved organic stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(config.offsetX * 0.08, config.stemHeight * 0.45, config.offsetZ * 0.08),
    new THREE.Vector3(0, config.stemHeight, 0),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.056, 8, false), stemMat));

  const head = new THREE.Group();
  head.position.set(0, config.stemHeight, 0);
  head.rotation.set(config.tiltX, 0, config.tiltZ);
  root.add(head);

  // Calyx base
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), stemMat);
  cup.scale.set(1, 0.7, 1);
  cup.position.y = -0.06;
  head.add(cup);

  // Golden inner stamen cluster
  const stamenCluster = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 0.06 + (i % 3) * 0.05;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), stamenMat);
    s.position.set(Math.cos(a) * r, 0.08 + (i % 2) * 0.03, Math.sin(a) * r);
    stamenCluster.add(s);
  }
  head.add(stamenCluster);

  const petalGeo = createPeonyPetalGeo();
  interface LayerPetal {
    pivot: THREE.Group;
    tier: number;
    delay: number;
  }
  const petals: LayerPetal[] = [];

  // 3 layered concentric tiers of lush cupped peony petals
  const tiers = [
    { count: 7, z: 0.14, y: -0.02, mat: outerMat, scale: 1.05, openAngle: 1.38, closedAngle: 0.25 },
    { count: 7, z: 0.11, y: 0.03, mat: outerMat, scale: 0.9, openAngle: 1.02, closedAngle: 0.16 },
    { count: 6, z: 0.08, y: 0.06, mat: innerMat, scale: 0.72, openAngle: 0.62, closedAngle: 0.08 },
  ];

  tiers.forEach((tier, tIdx) => {
    for (let i = 0; i < tier.count; i++) {
      const holder = new THREE.Group();
      holder.rotation.y = (i / tier.count) * Math.PI * 2 + tIdx * 0.45;
      const pivot = new THREE.Group();
      pivot.position.set(0, tier.y, tier.z);
      const mesh = new THREE.Mesh(petalGeo, tier.mat);
      mesh.scale.setScalar(tier.scale);
      pivot.add(mesh);
      holder.add(pivot);
      head.add(holder);
      petals.push({
        pivot,
        tier: tIdx,
        delay: tIdx * 0.18 + (i / tier.count) * 0.16,
      });
    }
  });

  // Outer green bud sepals
  const sepals: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(0, -0.06, 0.18);
    const mesh = new THREE.Mesh(petalGeo, stemMat);
    mesh.scale.set(0.65, 0.75, 1);
    pivot.add(mesh);
    holder.add(pivot);
    head.add(holder);
    sepals.push(pivot);
  }

  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.userData.flowerId = config.id;
  head.add(hitMesh);

  let currentProgress = 0;

  const setBloomProgress = (rawT: number) => {
    const t = THREE.MathUtils.clamp(rawT, 0, 1);
    currentProgress = t;

    const headScale = 0.65 + smoothstep(0.05, 0.9, t) * 0.48;
    head.scale.setScalar(headScale);

    sepals.forEach((pivot, i) => {
      const local = smoothstep((i / 6) * 0.12, 0.46, t);
      pivot.rotation.x = THREE.MathUtils.lerp(0.22, 1.92, local);
    });

    for (const p of petals) {
      const tier = tiers[p.tier];
      const local = smoothstep(0.1 + p.delay, Math.min(0.98, 0.56 + p.delay), t);
      pivotRotate(p.pivot, THREE.MathUtils.lerp(tier.closedAngle, tier.openAngle, local));
      p.pivot.position.z = THREE.MathUtils.lerp(tier.z * 0.65, tier.z * 1.45, local);
    }

    const stamT = smoothstep(0.5, 0.95, t);
    stamenCluster.scale.setScalar(0.15 + stamT * 0.95);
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
      const phase = config.bloomDelaySec * 1.4;
      head.rotation.x = config.tiltX + Math.sin(elapsed * 0.85 + phase) * 0.032;
      head.rotation.z = config.tiltZ + Math.cos(elapsed * 0.68 + phase) * 0.028;
      const targetScale = isHovered ? 1.07 : 1.0;
      root.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
    },
  };
}

function pivotRotate(pivot: THREE.Group, angle: number): void {
  pivot.rotation.x = angle;
}
