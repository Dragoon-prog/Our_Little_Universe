import * as THREE from 'three';
import { createPaperTexture } from '../core/textures';

export interface EnvelopeHandle {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  flapPivot: THREE.Group;
  seal: THREE.Group;
  letterPaper: THREE.Group;
  topFold: THREE.Mesh;
  resetClosed: () => void;
  setOpenProgress: (t: number) => void;
  updateIdle: (elapsed: number, isHovered: boolean, isOpen: boolean) => void;
}

function buildHeartShape(): THREE.Shape {
  const s = new THREE.Shape();
  const x = 0;
  const y = 0;
  s.moveTo(x, y - 0.055);
  s.bezierCurveTo(x - 0.09, y + 0.015, x - 0.085, y + 0.095, x, y + 0.045);
  s.bezierCurveTo(x + 0.085, y + 0.095, x + 0.09, y + 0.015, x, y - 0.055);
  return s;
}

export function buildHiddenEnvelope(maxAnisotropy: number): EnvelopeHandle {
  const group = new THREE.Group();
  const paperTex = createPaperTexture(maxAnisotropy);

  const envW = 1.24;
  const envH = 0.84;

  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf7eee0,
    map: paperTex,
    roughness: 0.82,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const innerShadeMat = new THREE.MeshStandardMaterial({
    color: 0xe6d6be,
    map: paperTex,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const goldEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xd4aa5a,
    roughness: 0.34,
    metalness: 0.72,
  });

  // Back plate
  const back = new THREE.Mesh(new THREE.BoxGeometry(envW, envH, 0.025), creamMat);
  group.add(back);

  // Subtle gold trim border along bottom pocket
  const trim = new THREE.Mesh(new THREE.BoxGeometry(envW + 0.01, 0.014, 0.05), goldEdgeMat);
  trim.position.set(0, -envH / 2, 0.02);
  group.add(trim);

  // Left and right triangular envelope pocket folds
  const sideShapeL = new THREE.Shape();
  sideShapeL.moveTo(-envW / 2, -envH / 2);
  sideShapeL.lineTo(0, 0.02);
  sideShapeL.lineTo(-envW / 2, envH / 2);
  sideShapeL.closePath();
  const sideL = new THREE.Mesh(new THREE.ShapeGeometry(sideShapeL), innerShadeMat);
  sideL.position.z = 0.026;
  group.add(sideL);

  const sideShapeR = new THREE.Shape();
  sideShapeR.moveTo(envW / 2, -envH / 2);
  sideShapeR.lineTo(0, 0.02);
  sideShapeR.lineTo(envW / 2, envH / 2);
  sideShapeR.closePath();
  const sideR = new THREE.Mesh(new THREE.ShapeGeometry(sideShapeR), innerShadeMat);
  sideR.position.z = 0.027;
  group.add(sideR);

  // Front bottom pocket triangle
  const botShape = new THREE.Shape();
  botShape.moveTo(-envW / 2, -envH / 2);
  botShape.lineTo(envW / 2, -envH / 2);
  botShape.lineTo(0, 0.06);
  botShape.closePath();
  const botPocket = new THREE.Mesh(new THREE.ShapeGeometry(botShape), creamMat);
  botPocket.position.z = 0.032;
  group.add(botPocket);

  // Hinged top triangular flap
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, envH / 2, 0.034);

  const flapShape = new THREE.Shape();
  flapShape.moveTo(-envW / 2, 0);
  flapShape.lineTo(envW / 2, 0);
  flapShape.lineTo(0, -envH * 0.56);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.01,
    bevelEnabled: false,
  });
  const flapMesh = new THREE.Mesh(flapGeo, creamMat);
  flapPivot.add(flapMesh);
  group.add(flapPivot);

  // Burgundy wax seal with 3D heart relief attached to flap tip
  const seal = new THREE.Group();
  seal.position.set(0, -envH * 0.5, 0.025);
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0x9c2838,
    roughness: 0.36,
    metalness: 0.08,
  });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.038, 22), waxMat);
  disc.rotation.x = Math.PI / 2;
  seal.add(disc);

  const heart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(buildHeartShape(), {
      depth: 0.018,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 2,
    }),
    new THREE.MeshStandardMaterial({ color: 0xe3b868, roughness: 0.3, metalness: 0.65 }),
  );
  heart.position.set(0, 0, 0.014);
  seal.add(heart);
  flapPivot.add(seal);

  // Folded inner letter paper sheet that slides out and unfolds
  const letterPaper = new THREE.Group();
  letterPaper.position.set(0, 0.02, 0.018);

  const sheetMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    map: paperTex,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const sheetBase = new THREE.Mesh(new THREE.PlaneGeometry(envW * 0.88, envH * 0.82), sheetMat);
  letterPaper.add(sheetBase);

  // Subtle decorative ink lines on the 3D letter preview
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xb9a68f, transparent: true, opacity: 0.5 });
  for (let i = 0; i < 4; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.76 - (i === 3 ? 0.25 : 0), 0.016), lineMat);
    line.position.set(i === 3 ? -0.12 : 0, 0.16 - i * 0.11, 0.005);
    letterPaper.add(line);
  }

  // Unfolding upper half of the paper
  const topFold = new THREE.Mesh(new THREE.PlaneGeometry(envW * 0.88, envH * 0.82), sheetMat);
  topFold.geometry.translate(0, envH * 0.41, 0);
  topFold.position.set(0, envH * 0.41, 0.002);
  topFold.rotation.x = Math.PI - 0.05;
  letterPaper.add(topFold);
  letterPaper.visible = false;
  group.add(letterPaper);

  // Generous invisible click target
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(envW * 1.18, envH * 1.18, 0.42),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.userData.isEnvelope = true;
  group.add(hitMesh);

  const resetClosed = () => {
    flapPivot.rotation.x = 0;
    seal.scale.setScalar(1);
    seal.position.set(0, -envH * 0.5, 0.025);
    letterPaper.visible = false;
    letterPaper.position.set(0, 0.02, 0.018);
    topFold.rotation.x = Math.PI - 0.05;
  };

  const setOpenProgress = (t: number) => {
    // 0.00 - 0.25: wax seal lifts slightly & fades scale
    const sealT = THREE.MathUtils.clamp(t / 0.25, 0, 1);
    seal.scale.setScalar(Math.max(0.001, 1 - sealT * 0.92));
    seal.position.z = 0.025 + sealT * 0.16;

    // 0.18 - 0.55: top flap unfolds naturally upward
    const flapT = THREE.MathUtils.clamp((t - 0.18) / 0.37, 0, 1);
    const flapEase = 1 - Math.pow(1 - flapT, 3);
    flapPivot.rotation.x = -flapEase * Math.PI * 0.96;

    // 0.45 - 0.80: letter slides upward out of the pocket
    const slideT = THREE.MathUtils.clamp((t - 0.45) / 0.35, 0, 1);
    const slideEase = 1 - Math.pow(1 - slideT, 3);
    letterPaper.visible = slideT > 0.01;
    letterPaper.position.y = 0.02 + slideEase * 0.95;
    letterPaper.position.z = 0.018 + slideEase * 0.12;

    // 0.72 - 1.00: top half of paper unfolds flat
    const unfoldT = THREE.MathUtils.clamp((t - 0.72) / 0.28, 0, 1);
    const unfoldEase = 1 - Math.pow(1 - unfoldT, 2);
    topFold.rotation.x = (Math.PI - 0.05) * (1 - unfoldEase);
  };

  return {
    group,
    hitMesh,
    flapPivot,
    seal,
    letterPaper,
    topFold,
    resetClosed,
    setOpenProgress,
    updateIdle: (elapsed, isHovered, isOpen) => {
      if (isOpen) return;
      const scale = isHovered ? 1.08 : 1.0 + Math.sin(elapsed * 2.1) * 0.022;
      group.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.14);
    },
  };
}
