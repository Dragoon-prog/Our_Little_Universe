import * as THREE from 'three';
import { GERBERA_COLORS, GERBERA_PLACEMENTS } from '../config/flowers';
import { createPaperTexture, createSunflowerDiskTexture } from '../core/textures';

export interface GerberaFlowerItem {
  group: THREE.Group;
  head: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseTiltX: number;
  baseTiltZ: number;
  partX: number;
  partZ: number;
  phase: number;
}

export interface GerberaBouquetHandle {
  group: THREE.Group;
  flowers: GerberaFlowerItem[];
  floatingPetals: THREE.Group;
  setRevealProgress: (t: number) => void;
  setPartProgress: (t: number) => void;
  update: (dt: number, elapsed: number) => void;
}

function buildGerberaPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.075, 0.14, -0.095, 0.42, -0.042, 0.62);
  shape.quadraticCurveTo(0, 0.72, 0.042, 0.62);
  shape.bezierCurveTo(0.095, 0.42, 0.075, 0.14, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 5);
  // Add gentle longitudinal arch so petals look dimensional rather than flat cards
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const arch = Math.sin((y / 0.72) * Math.PI) * 0.065;
    const cup = (x * x) * 2.8;
    pos.setZ(i, arch + cup);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.28, 0.25, -0.34, 0.78, -0.14, 1.15);
  shape.quadraticCurveTo(0, 1.38, 0.14, 1.15);
  shape.bezierCurveTo(0.34, 0.78, 0.28, 0.25, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    pos.setZ(i, -Math.pow(y / 1.38, 1.6) * 0.28 + Math.abs(x) * 0.15);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildGerberaBouquet(maxAnisotropy: number): GerberaBouquetHandle {
  const group = new THREE.Group();
  const petalGeo = buildGerberaPetalGeometry();
  const leafGeo = buildLeafGeometry();
  const diskTex = createSunflowerDiskTexture(maxAnisotropy);
  const paperTex = createPaperTexture(maxAnisotropy);

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e2f,
    roughness: 0.78,
    metalness: 0.0,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x457d34,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const stamenRingMat = new THREE.MeshStandardMaterial({ color: 0xe6c15c, roughness: 0.72 });
  const calyxGeo = new THREE.ConeGeometry(0.19, 0.22, 10);
  const centerDiskGeo = new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const cPos = centerDiskGeo.attributes.position;
  const cUv = centerDiskGeo.attributes.uv;
  for (let i = 0; i < cPos.count; i++) {
    cUv.setXY(i, 0.5 + cPos.getX(i) / (0.24 * 2.04), 0.5 + cPos.getZ(i) / (0.24 * 2.04));
  }
  cUv.needsUpdate = true;
  const stamenRingGeo = new THREE.TorusGeometry(0.23, 0.032, 6, 18);

  // Elegant kraft-linen bouquet wrap around stems
  const wrapGroup = new THREE.Group();
  const coneGeo = new THREE.CylinderGeometry(1.18, 0.36, 1.85, 24, 1, true);
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0xe9ddca,
    map: paperTex,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const outerWrap = new THREE.Mesh(coneGeo, wrapMat);
  outerWrap.position.y = 0.75;
  wrapGroup.add(outerWrap);

  // Inner tissue collar peeking above wrap
  const collarGeo = new THREE.CylinderGeometry(1.36, 0.92, 0.7, 24, 1, true);
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = 1.48;
  wrapGroup.add(collar);

  // Satin ribbon tie & bow
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xb64b5b,
    roughness: 0.36,
    metalness: 0.08,
  });
  const ribbonBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.055, 10, 24),
    ribbonMat,
  );
  ribbonBand.rotation.x = Math.PI / 2;
  ribbonBand.position.y = 0.48;
  wrapGroup.add(ribbonBand);

  const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), ribbonMat);
  bowL.position.set(-0.2, 0.48, 0.64);
  bowL.rotation.set(0.3, -0.25, 0.4);
  wrapGroup.add(bowL);

  const bowR = bowL.clone();
  bowR.position.x = 0.2;
  bowR.rotation.set(0.3, 0.25, -0.4);
  wrapGroup.add(bowR);

  group.add(wrapGroup);

  // Framing foliage leaves fanned behind and around the sides (never blocking the front envelope pocket)
  for (let i = 0; i < 12; i++) {
    const spread = (i / 11) * Math.PI * 1.38 - Math.PI * 0.69; // back & side fan (-Z)
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    const radius = 1.18 + (i % 2) * 0.16;
    leaf.position.set(
      Math.sin(spread) * radius,
      1.35 + (i % 3) * 0.16,
      -Math.cos(spread) * radius * 0.85 - 0.18,
    );
    leaf.rotation.y = spread;
    leaf.rotation.x = -0.82 - (i % 2) * 0.16;
    leaf.scale.setScalar(0.88 + (i % 3) * 0.12);
    group.add(leaf);
  }

  // Build individual gerbera daisies with instanced petal rings (cuts ~684 draw calls -> 36!)
  const flowers: GerberaFlowerItem[] = [];
  const outerMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const innerMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const centerMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const _petalDummy = new THREE.Object3D();
  const _petalHolder = new THREE.Object3D();
  const _tempMat4 = new THREE.Matrix4();

  GERBERA_PLACEMENTS.forEach((p, idx) => {
    const colorSpec = GERBERA_COLORS[p.color];
    if (!outerMatCache.has(p.color)) {
      outerMatCache.set(
        p.color,
        new THREE.MeshStandardMaterial({
          color: colorSpec.hex,
          roughness: 0.46,
          metalness: 0.0,
          side: THREE.DoubleSide,
        }),
      );
      innerMatCache.set(
        p.color,
        new THREE.MeshStandardMaterial({
          color: colorSpec.innerHex,
          roughness: 0.42,
          metalness: 0.0,
          side: THREE.DoubleSide,
        }),
      );
      centerMatCache.set(
        p.color,
        new THREE.MeshStandardMaterial({
          color: colorSpec.centerHex,
          map: diskTex,
          roughness: 0.85,
        }),
      );
    }

    const flowerGroup = new THREE.Group();

    // Curved natural stem converging into bouquet handle
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(p.x * 0.18, -0.25, p.z * 0.18),
      new THREE.Vector3(p.x * 0.52, p.y * 0.45, p.z * 0.52),
      new THREE.Vector3(p.x, p.y, p.z),
    ]);
    const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.036, 6, false), stemMat);
    flowerGroup.add(stemMesh);

    const head = new THREE.Group();
    head.position.set(p.x, p.y, p.z);
    head.rotation.set(p.tiltX, 0, p.tiltZ);
    head.scale.setScalar(p.scale * 0.82);

    // Calyx cup under flower head
    const calyx = new THREE.Mesh(calyxGeo, stemMat);
    calyx.rotation.x = Math.PI;
    calyx.position.y = -0.11;
    head.add(calyx);

    // Textured domed center disk
    const centerDisk = new THREE.Mesh(centerDiskGeo, centerMatCache.get(p.color)!);
    centerDisk.scale.set(1, 0.48, 1);
    head.add(centerDisk);

    // Inner stamen halo ring
    const ring = new THREE.Mesh(stamenRingGeo, stamenRingMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;
    head.add(ring);

    // Outer layer of 22 sculpted petals in 1 single InstancedMesh draw call
    const outerCount = 22;
    const outerInst = new THREE.InstancedMesh(petalGeo, outerMatCache.get(p.color)!, outerCount);
    for (let i = 0; i < outerCount; i++) {
      const a = (i / outerCount) * Math.PI * 2;
      _petalHolder.position.set(0, 0, 0);
      _petalHolder.rotation.set(0, a, 0);
      _petalHolder.scale.setScalar(1);
      _petalHolder.updateMatrix();
      _petalDummy.position.set(0, 0, 0.16);
      _petalDummy.rotation.set(-Math.PI / 2 + 0.14, 0, 0);
      _petalDummy.scale.set(0.98, 1.0 + (i % 2) * 0.07, 1);
      _petalDummy.updateMatrix();
      _tempMat4.multiplyMatrices(_petalHolder.matrix, _petalDummy.matrix);
      outerInst.setMatrixAt(i, _tempMat4);
    }
    outerInst.instanceMatrix.needsUpdate = true;
    head.add(outerInst);

    // Inner staggered layer of 16 slightly shorter petals in 1 single InstancedMesh draw call
    const innerCount = 16;
    const innerInst = new THREE.InstancedMesh(petalGeo, innerMatCache.get(p.color)!, innerCount);
    for (let i = 0; i < innerCount; i++) {
      const a = (i / innerCount) * Math.PI * 2 + Math.PI / innerCount;
      _petalHolder.position.set(0, 0, 0);
      _petalHolder.rotation.set(0, a, 0);
      _petalHolder.scale.setScalar(1);
      _petalHolder.updateMatrix();
      _petalDummy.position.set(0, 0.03, 0.15);
      _petalDummy.rotation.set(-Math.PI / 2 + 0.34, 0, 0);
      _petalDummy.scale.set(0.76, 0.76, 0.9);
      _petalDummy.updateMatrix();
      _tempMat4.multiplyMatrices(_petalHolder.matrix, _petalDummy.matrix);
      innerInst.setMatrixAt(i, _tempMat4);
    }
    innerInst.instanceMatrix.needsUpdate = true;
    head.add(innerInst);

    flowerGroup.add(head);
    group.add(flowerGroup);

    flowers.push({
      group: flowerGroup,
      head,
      baseX: p.x,
      baseY: p.y,
      baseZ: p.z,
      baseTiltX: p.tiltX,
      baseTiltZ: p.tiltZ,
      partX: p.partX,
      partZ: p.partZ,
      phase: idx * 0.55,
    });
  });

  // Gentle floating detached petals drifting around the bouquet
  const floatingPetals = new THREE.Group();
  const petalPalette = [
    GERBERA_COLORS.red.hex,
    GERBERA_COLORS.pink.hex,
    GERBERA_COLORS.yellow.hex,
    GERBERA_COLORS.orange.hex,
    GERBERA_COLORS.white.hex,
    GERBERA_COLORS.purple.hex,
  ];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: petalPalette[i % petalPalette.length],
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(petalGeo, mat);
    m.scale.setScalar(0.32 + Math.random() * 0.16);
    const angle = (i / 18) * Math.PI * 2;
    const rad = 2.0 + Math.random() * 2.2;
    m.position.set(Math.cos(angle) * rad, 1.0 + Math.random() * 3.0, Math.sin(angle) * rad);
    m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    m.userData = {
      baseY: m.position.y,
      speed: 0.4 + Math.random() * 0.5,
      phase: i * 0.9,
      angle,
      rad,
    };
    floatingPetals.add(m);
  }
  group.add(floatingPetals);

  let revealT = 0;
  let partT = 0;

  return {
    group,
    flowers,
    floatingPetals,
    setRevealProgress: (t: number) => {
      revealT = THREE.MathUtils.clamp(t, 0, 1);
      const ease = 1 - Math.pow(1 - revealT, 3);
      wrapGroup.scale.setScalar(0.3 + ease * 0.7);
      group.position.y = -2.2 + ease * 0.95;

      flowers.forEach((f, idx) => {
        const localT = THREE.MathUtils.clamp((revealT - idx * 0.025) / 0.55, 0, 1);
        const fEase = 1 - Math.pow(1 - localT, 3);
        f.group.scale.setScalar(Math.max(0.001, fEase));
      });
    },
    setPartProgress: (t: number) => {
      partT = THREE.MathUtils.clamp(t, 0, 1);
    },
    update: (_dt, elapsed) => {
      for (const f of flowers) {
        const swayX = Math.sin(elapsed * 0.8 + f.phase) * 0.032;
        const swayZ = Math.cos(elapsed * 0.65 + f.phase) * 0.028;
        f.head.position.set(
          f.baseX + f.partX * partT * 0.42,
          f.baseY + Math.sin(elapsed * 0.9 + f.phase) * 0.025,
          f.baseZ + f.partZ * partT * 0.36,
        );
        f.head.rotation.set(
          f.baseTiltX + swayX + partT * 0.14 * Math.sign(f.partZ || 1),
          0,
          f.baseTiltZ + swayZ - partT * 0.22 * Math.sign(f.partX || 0),
        );
      }

      for (const child of floatingPetals.children) {
        const ud = child.userData;
        const a = ud.angle + elapsed * 0.09 * ud.speed;
        child.position.x = Math.cos(a) * ud.rad;
        child.position.z = Math.sin(a) * ud.rad;
        child.position.y = ud.baseY + Math.sin(elapsed * ud.speed + ud.phase) * 0.45;
        child.rotation.x += 0.006 * ud.speed;
        child.rotation.y += 0.008 * ud.speed;
      }
    },
  };
}
