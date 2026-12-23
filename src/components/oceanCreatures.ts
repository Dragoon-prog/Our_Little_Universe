import * as THREE from 'three';
import type { OceanSpecies } from '../config/oceanSpecies';
import {
  createTigerSharkStripeTexture,
  createWhaleSharkSpotTexture,
} from '../core/textures';

export interface MarineActor {
  species: OceanSpecies;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  tailPivot: THREE.Group;
  leftFin?: THREE.Object3D;
  rightFin?: THREE.Object3D;
  hitMesh: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  baseEmissive: number;
  orbitAngle: number;
  hoverAmount: number;
  update: (dt: number, elapsed: number, isHovered: boolean) => void;
}

function buildWhaleBody(
  species: OceanSpecies,
  mainMat: THREE.MeshStandardMaterial,
  bellyMat: THREE.MeshStandardMaterial,
): { bodyGroup: THREE.Group; tailPivot: THREE.Group; leftFin: THREE.Object3D; rightFin: THREE.Object3D } {
  const bodyGroup = new THREE.Group();
  const isSperm = species.bodyPlan === 'sperm_whale';
  const isOrca = species.bodyPlan === 'orca';
  const isBeluga = species.bodyPlan === 'beluga';
  const isNarwhal = species.bodyPlan === 'narwhal';
  const isHumpback = species.bodyPlan === 'humpback';

  // Primary hull silhouette (Lathe along X-axis via rotation)
  const hullPoints = isSperm
    ? [
        new THREE.Vector2(0.01, -2.5),
        new THREE.Vector2(0.24, -1.9),
        new THREE.Vector2(0.46, -0.9),
        new THREE.Vector2(0.62, 0.4),
        new THREE.Vector2(0.66, 1.55),
        new THREE.Vector2(0.6, 2.25),
        new THREE.Vector2(0.32, 2.48),
        new THREE.Vector2(0.02, 2.5),
      ]
    : [
        new THREE.Vector2(0.01, -2.65),
        new THREE.Vector2(0.2, -2.0),
        new THREE.Vector2(0.48, -0.9),
        new THREE.Vector2(0.66, 0.3),
        new THREE.Vector2(0.6, 1.35),
        new THREE.Vector2(0.34, 2.15),
        new THREE.Vector2(0.02, 2.58),
      ];
  const hullGeo = new THREE.LatheGeometry(hullPoints, 16);
  hullGeo.rotateX(Math.PI / 2); // head faces +Z
  if (isSperm) hullGeo.scale(0.84, 1.12, 1);
  else hullGeo.scale(0.95, 0.86, 1);
  const hull = new THREE.Mesh(hullGeo, mainMat);
  bodyGroup.add(hull);

  // Soft pale ventral belly plate
  const bellyGeo = new THREE.SphereGeometry(0.56, 14, 10);
  bellyGeo.scale(0.82, 0.42, 2.9);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.set(0, -0.34, 0.35);
  bodyGroup.add(belly);

  // Dorsal fin (tall for orca, absent for beluga/narwhal, small ridge for others)
  if (!isBeluga && !isNarwhal) {
    const dorsalShape = new THREE.Shape();
    if (isOrca) {
      dorsalShape.moveTo(0, 0);
      dorsalShape.quadraticCurveTo(-0.18, 0.95, -0.58, 1.18);
      dorsalShape.quadraticCurveTo(-0.62, 0.4, -0.95, 0);
    } else if (isSperm) {
      dorsalShape.moveTo(0, 0);
      dorsalShape.quadraticCurveTo(-0.2, 0.25, -0.55, 0.08);
      dorsalShape.lineTo(-0.8, 0);
    } else {
      dorsalShape.moveTo(0, 0);
      dorsalShape.quadraticCurveTo(-0.18, 0.42, -0.46, 0.42);
      dorsalShape.quadraticCurveTo(-0.38, 0.16, -0.68, 0);
    }
    const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
    dorsalGeo.rotateY(Math.PI / 2);
    const dorsal = new THREE.Mesh(dorsalGeo, mainMat);
    dorsal.position.set(-0.04, 0.46, isOrca ? 0.15 : -0.75);
    bodyGroup.add(dorsal);
  }

  // Distinct species details
  if (isOrca) {
    // Signature white eye patches
    const patchGeo = new THREE.SphereGeometry(0.18, 10, 8);
    patchGeo.scale(0.35, 0.52, 1.35);
    const patchL = new THREE.Mesh(patchGeo, bellyMat);
    patchL.position.set(-0.46, 0.12, 1.48);
    bodyGroup.add(patchL);
    const patchR = patchL.clone();
    patchR.position.x = 0.46;
    bodyGroup.add(patchR);
  }

  if (isNarwhal) {
    const tuskMat = new THREE.MeshStandardMaterial({
      color: species.accentColor ?? 0xede5d2,
      roughness: 0.32,
      metalness: 0.08,
    });
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.055, 2.35, 10), tuskMat);
    tusk.rotation.x = Math.PI / 2;
    tusk.position.set(0.04, 0.02, 3.55);
    bodyGroup.add(tusk);
  }

  if (isBeluga) {
    // Prominent rounded melon forehead
    const melon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mainMat);
    melon.position.set(0, 0.16, 1.98);
    melon.scale.set(0.95, 0.85, 1.15);
    bodyGroup.add(melon);
  }

  // Pectoral flippers
  const finLen = isHumpback ? 2.45 : isOrca ? 1.12 : 1.05;
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(finLen * 0.45, -0.18, finLen, -0.45);
  finShape.quadraticCurveTo(finLen * 0.6, -0.62, 0.15, -0.42);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
  finGeo.rotateX(Math.PI / 2);

  const finMat = species.bodyPlan === 'minke_whale' ? bellyMat : mainMat;
  const leftFin = new THREE.Mesh(finGeo, isHumpback ? bellyMat : finMat);
  leftFin.position.set(-0.42, -0.18, 0.78);
  leftFin.rotation.y = Math.PI;
  leftFin.rotation.z = 0.22;
  bodyGroup.add(leftFin);

  const rightFin = new THREE.Mesh(finGeo, isHumpback ? bellyMat : finMat);
  rightFin.position.set(0.42, -0.18, 0.78);
  rightFin.rotation.z = -0.22;
  bodyGroup.add(rightFin);

  // Horizontal fluke tail pivot (whales beat up-and-down!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -2.35);

  const peduncle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.09, 0.9, 10), mainMat);
  peduncle.rotation.x = Math.PI / 2;
  peduncle.position.z = -0.35;
  tailPivot.add(peduncle);

  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0);
  flukeShape.quadraticCurveTo(0.7, -0.05, 1.38, -0.58);
  flukeShape.quadraticCurveTo(0.75, -0.68, 0, -0.32);
  flukeShape.quadraticCurveTo(-0.75, -0.68, -1.38, -0.58);
  flukeShape.quadraticCurveTo(-0.7, -0.05, 0, 0);
  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, { depth: 0.06, bevelEnabled: false });
  flukeGeo.rotateX(Math.PI / 2);
  const fluke = new THREE.Mesh(flukeGeo, mainMat);
  fluke.position.set(0, 0.03, -0.65);
  tailPivot.add(fluke);

  bodyGroup.add(tailPivot);

  return { bodyGroup, tailPivot, leftFin, rightFin };
}

function buildSharkBody(
  species: OceanSpecies,
  mainMat: THREE.MeshStandardMaterial,
  bellyMat: THREE.MeshStandardMaterial,
): { bodyGroup: THREE.Group; tailPivot: THREE.Group; leftFin: THREE.Object3D; rightFin: THREE.Object3D } {
  const bodyGroup = new THREE.Group();
  const isHammer = species.bodyPlan === 'hammerhead';
  const isWhaleShark = species.bodyPlan === 'whale_shark';
  const isBasking = species.bodyPlan === 'basking_shark';

  const pts = [
    new THREE.Vector2(0.01, -2.35),
    new THREE.Vector2(0.14, -1.7),
    new THREE.Vector2(0.36, -0.8),
    new THREE.Vector2(0.52, 0.35),
    new THREE.Vector2(0.46, 1.35),
    new THREE.Vector2(isWhaleShark ? 0.38 : 0.24, 2.05),
    new THREE.Vector2(0.02, 2.38),
  ];
  const hullGeo = new THREE.LatheGeometry(pts, 14);
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.scale(0.86, 0.78, 1);
  bodyGroup.add(new THREE.Mesh(hullGeo, mainMat));

  const bellyGeo = new THREE.SphereGeometry(0.4, 12, 8);
  bellyGeo.scale(0.85, 0.4, 2.8);
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.set(0, -0.22, 0.25);
  bodyGroup.add(belly);

  // Iconic T-shaped cephalofoil for hammerhead
  if (isHammer) {
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.42), mainMat);
    hammer.position.set(0, 0.04, 2.02);
    bodyGroup.add(hammer);
    const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0e1216 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.86, 0.04, 2.1);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.86;
    bodyGroup.add(eyeL, eyeR);
  }

  // Wide basking mouth ring
  if (isBasking) {
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.05, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.9 }),
    );
    mouth.position.set(0, -0.05, 2.18);
    bodyGroup.add(mouth);
  }

  // Classic swept triangular dorsal fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(-0.18, 0.78, -0.45, 0.82);
  dorsalShape.quadraticCurveTo(-0.42, 0.26, -0.78, 0);
  const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.06, bevelEnabled: false });
  dorsalGeo.rotateY(Math.PI / 2);
  const dorsal = new THREE.Mesh(dorsalGeo, mainMat);
  dorsal.position.set(-0.03, 0.34, 0.25);
  bodyGroup.add(dorsal);

  // Swept pectoral fins
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(1.2, -0.58);
  finShape.lineTo(0.45, -0.66);
  finShape.lineTo(0, -0.35);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: false });
  finGeo.rotateX(Math.PI / 2);

  const leftFin = new THREE.Mesh(finGeo, mainMat);
  leftFin.position.set(-0.34, -0.15, 0.65);
  leftFin.rotation.y = Math.PI;
  leftFin.rotation.z = 0.28;
  bodyGroup.add(leftFin);

  const rightFin = new THREE.Mesh(finGeo, mainMat);
  rightFin.position.set(0.34, -0.15, 0.65);
  rightFin.rotation.z = -0.28;
  bodyGroup.add(rightFin);

  // Vertical crescent caudal fin (sharks swing left-to-right!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -2.05);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0.14);
  tailShape.quadraticCurveTo(-0.52, 0.72, -0.92, 0.98);
  tailShape.quadraticCurveTo(-0.48, 0.2, -0.36, 0);
  tailShape.quadraticCurveTo(-0.45, -0.28, -0.78, -0.68);
  tailShape.quadraticCurveTo(-0.36, -0.32, 0, -0.14);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.05, bevelEnabled: false });
  tailGeo.rotateY(Math.PI / 2);
  const tailMesh = new THREE.Mesh(tailGeo, mainMat);
  tailMesh.position.x = -0.025;
  tailPivot.add(tailMesh);
  bodyGroup.add(tailPivot);

  return { bodyGroup, tailPivot, leftFin, rightFin };
}

function buildTurtle(
  mainMat: THREE.MeshStandardMaterial,
  bellyMat: THREE.MeshStandardMaterial,
): { bodyGroup: THREE.Group; tailPivot: THREE.Group; leftFin: THREE.Object3D; rightFin: THREE.Object3D } {
  const bodyGroup = new THREE.Group();
  const shellGeo = new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  shellGeo.scale(0.95, 0.52, 1.25);
  bodyGroup.add(new THREE.Mesh(shellGeo, mainMat));

  const under = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 8), bellyMat);
  under.scale.set(0.92, 0.22, 1.18);
  under.position.y = -0.05;
  bodyGroup.add(under);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), bellyMat);
  head.scale.set(0.9, 0.8, 1.25);
  head.position.set(0, 0.04, 1.28);
  bodyGroup.add(head);

  const flipGeo = new THREE.BoxGeometry(1.15, 0.06, 0.36);
  const leftFin = new THREE.Mesh(flipGeo, bellyMat);
  leftFin.position.set(-1.1, 0, 0.45);
  leftFin.rotation.y = -0.35;
  const rightFin = new THREE.Mesh(flipGeo, bellyMat);
  rightFin.position.set(1.1, 0, 0.45);
  rightFin.rotation.y = 0.35;
  bodyGroup.add(leftFin, rightFin);

  const tailPivot = new THREE.Group();
  return { bodyGroup, tailPivot, leftFin, rightFin };
}

function buildMantaRay(
  mainMat: THREE.MeshStandardMaterial,
  bellyMat: THREE.MeshStandardMaterial,
): { bodyGroup: THREE.Group; tailPivot: THREE.Group; leftFin: THREE.Object3D; rightFin: THREE.Object3D } {
  const bodyGroup = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 10), mainMat);
  core.scale.set(1.1, 0.28, 1.5);
  bodyGroup.add(core);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.65);
  wingShape.quadraticCurveTo(1.5, 0.25, 2.35, -0.35);
  wingShape.quadraticCurveTo(1.1, -0.65, 0, -0.82);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.06, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);

  const leftFin = new THREE.Mesh(wingGeo, mainMat);
  leftFin.rotation.y = Math.PI;
  const rightFin = new THREE.Mesh(wingGeo, mainMat);
  bodyGroup.add(leftFin, rightFin);

  const bellyDisc = new THREE.Mesh(new THREE.CircleGeometry(0.6, 12), bellyMat);
  bellyDisc.rotation.x = Math.PI / 2;
  bellyDisc.position.y = -0.14;
  bodyGroup.add(bellyDisc);

  const tailPivot = new THREE.Group();
  const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.008, 2.2, 6), mainMat);
  whip.rotation.x = Math.PI / 2;
  whip.position.z = -1.65;
  tailPivot.add(whip);
  bodyGroup.add(tailPivot);

  return { bodyGroup, tailPivot, leftFin, rightFin };
}

function buildJellyfish(
  species: OceanSpecies,
): { bodyGroup: THREE.Group; tailPivot: THREE.Group; materials: THREE.MeshStandardMaterial[] } {
  const bodyGroup = new THREE.Group();
  const bellMat = new THREE.MeshStandardMaterial({
    color: species.primaryColor,
    emissive: 0x568ad9,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.72,
    roughness: 0.15,
    side: THREE.DoubleSide,
  });
  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    bellMat,
  );
  bodyGroup.add(bell);

  const tailPivot = new THREE.Group();
  const tentacleMat = new THREE.MeshStandardMaterial({
    color: species.secondaryColor,
    emissive: 0x9970c8,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.6,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.006, 1.55, 6), tentacleMat);
    t.position.set(Math.cos(a) * 0.36, -0.78, Math.sin(a) * 0.36);
    tailPivot.add(t);
  }
  bodyGroup.add(tailPivot);
  return { bodyGroup, tailPivot, materials: [bellMat, tentacleMat] };
}

export function createMarineActors(
  speciesList: OceanSpecies[],
  maxAnisotropy: number,
): MarineActor[] {
  const whaleSharkTex = createWhaleSharkSpotTexture(maxAnisotropy);
  const tigerSharkTex = createTigerSharkStripeTexture(maxAnisotropy);

  return speciesList.map((species) => {
    const root = new THREE.Group();
    const materials: THREE.MeshStandardMaterial[] = [];

    let built: {
      bodyGroup: THREE.Group;
      tailPivot: THREE.Group;
      leftFin?: THREE.Object3D;
      rightFin?: THREE.Object3D;
    };

    if (species.bodyPlan === 'jellyfish') {
      const jf = buildJellyfish(species);
      built = jf;
      materials.push(...jf.materials);
    } else {
      const mainMap =
        species.bodyPlan === 'whale_shark'
          ? whaleSharkTex
          : species.bodyPlan === 'tiger_shark'
            ? tigerSharkTex
            : undefined;
      const mainMatOptions: THREE.MeshStandardMaterialParameters = {
        color: mainMap ? 0xffffff : species.primaryColor,
        roughness: species.category === 'shark' ? 0.34 : 0.42,
        metalness: species.bodyPlan === 'mako_shark' ? 0.28 : 0.05,
        emissive: 0x0b2538,
        emissiveIntensity: 0.14,
      };
      if (mainMap) {
        mainMatOptions.map = mainMap;
      }
      const mainMat = new THREE.MeshStandardMaterial(mainMatOptions);
      const bellyMat = new THREE.MeshStandardMaterial({
        color: species.secondaryColor,
        roughness: 0.56,
        metalness: 0.0,
      });
      materials.push(mainMat, bellyMat);

      if (species.bodyPlan === 'sea_turtle') {
        built = buildTurtle(mainMat, bellyMat);
      } else if (species.bodyPlan === 'manta_ray') {
        built = buildMantaRay(mainMat, bellyMat);
      } else if (species.category === 'whale' || species.bodyPlan === 'dolphin') {
        built = buildWhaleBody(species, mainMat, bellyMat);
      } else {
        built = buildSharkBody(species, mainMat, bellyMat);
      }
    }

    built.bodyGroup.scale.setScalar(species.lengthScale);
    root.add(built.bodyGroup);

    // Invisible click hitbox matching organism silhouette
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.4 * species.lengthScale, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.userData.speciesId = species.id;
    root.add(hitMesh);

    const baseEmissive = species.bodyPlan === 'jellyfish' ? 0.5 : 0.14;
    const actor: MarineActor = {
      species,
      root,
      bodyGroup: built.bodyGroup,
      tailPivot: built.tailPivot,
      leftFin: built.leftFin,
      rightFin: built.rightFin,
      hitMesh,
      materials,
      baseEmissive,
      orbitAngle: species.phaseOffset,
      hoverAmount: 0,
      update: (dt, elapsed, isHovered) => {
        actor.hoverAmount = THREE.MathUtils.damp(actor.hoverAmount, isHovered ? 1 : 0, 7, dt);
        const speedMult = isHovered ? 0.45 : 1.0;
        actor.orbitAngle += species.swimSpeed * dt * speedMult * 0.52;

        // Natural non-circular drifting orbital figure
        const r = species.swimRadius + Math.sin(actor.orbitAngle * 2.0 + species.phaseOffset) * 2.8;
        const x = Math.cos(actor.orbitAngle) * r;
        const z = Math.sin(actor.orbitAngle) * r;
        const y = species.depthY + Math.sin(elapsed * 0.48 + species.phaseOffset) * 0.85;

        const nextA = actor.orbitAngle + 0.08;
        const nextR = species.swimRadius + Math.sin(nextA * 2.0 + species.phaseOffset) * 2.8;
        const nx = Math.cos(nextA) * nextR;
        const nz = Math.sin(nextA) * nextR;
        const ny = species.depthY + Math.sin((elapsed + 0.1) * 0.48 + species.phaseOffset) * 0.85;

        root.position.set(x, y, z);

        if (species.bodyPlan === 'jellyfish') {
          const pulse = 1 + Math.sin(elapsed * 2.1 + species.phaseOffset) * 0.14;
          built.bodyGroup.scale.set(
            species.lengthScale * pulse,
            species.lengthScale * (2 - pulse * 0.96),
            species.lengthScale * pulse,
          );
          built.tailPivot.rotation.z = Math.sin(elapsed * 1.4 + species.phaseOffset) * 0.12;
        } else {
          root.lookAt(nx, ny, nz);

          // Distinct locomotion per animal type
          if (species.category === 'whale' || species.bodyPlan === 'dolphin') {
            built.tailPivot.rotation.x = Math.sin(elapsed * 2.6 + species.phaseOffset) * 0.28;
            if (built.leftFin && built.rightFin) {
              const flap = Math.sin(elapsed * 1.2 + species.phaseOffset) * 0.14;
              built.leftFin.rotation.z = 0.22 + flap;
              built.rightFin.rotation.z = -0.22 - flap;
            }
          } else if (species.category === 'shark') {
            built.tailPivot.rotation.y = Math.sin(elapsed * 4.2 + species.phaseOffset) * 0.34;
            built.bodyGroup.rotation.y = Math.sin(elapsed * 4.2 + species.phaseOffset - 0.5) * 0.06;
          } else if (species.bodyPlan === 'manta_ray' || species.bodyPlan === 'sea_turtle') {
            const wing = Math.sin(elapsed * 1.85 + species.phaseOffset) * 0.34;
            if (built.leftFin && built.rightFin) {
              built.leftFin.rotation.z = wing;
              built.rightFin.rotation.z = -wing;
            }
          }
        }

        // Gentle highlight on cursor approach
        const glowBoost = actor.hoverAmount * 0.42;
        for (const m of materials) {
          m.emissiveIntensity = baseEmissive + glowBoost;
        }
      },
    };

    actor.update(0.001, 0, false);
    return actor;
  });
}
