import * as THREE from 'three';
import type { SmiskiConfig } from '../config/smiskis';
import { createGlowSpriteTexture } from '../core/textures';

export interface SmiskiActor {
  config: SmiskiConfig;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  hitMesh: THREE.Mesh;
  glowSprite: THREE.Sprite;
  proximityGlow: number;
  jumpProgress: number;
  update: (dt: number, elapsed: number, lightsOn: boolean, targetProximity: number) => void;
  triggerReaction: () => void;
}

export function buildSmiskiActors(configs: SmiskiConfig[]): SmiskiActor[] {
  const glowTex = createGlowSpriteTexture();
  const headGeo = new THREE.SphereGeometry(0.21, 14, 12);
  const torsoGeo = new THREE.CapsuleGeometry(0.145, 0.24, 5, 10);
  const limbGeo = new THREE.CapsuleGeometry(0.055, 0.19, 4, 8);
  const eyeGeo = new THREE.SphereGeometry(0.024, 6, 6);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d2b1c });

  return configs.map((cfg, idx) => {
    const root = new THREE.Group();
    root.position.set(cfg.position[0], cfg.position[1], cfg.position[2]);
    root.rotation.y = cfg.rotationY;

    const material = new THREE.MeshStandardMaterial({
      color: 0xc2e6b8,
      emissive: 0x6ce86a,
      emissiveIntensity: 0.65,
      roughness: 0.42,
      metalness: 0.0,
    });

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const torso = new THREE.Mesh(torsoGeo, material);
    torso.position.y = 0.29;
    torso.castShadow = true;
    bodyGroup.add(torso);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.61;
    const head = new THREE.Mesh(headGeo, material);
    head.castShadow = true;
    headGroup.add(head);

    // Classic tiny dot eyes
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.068, 0.015, 0.19);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.068;
    headGroup.add(eyeL, eyeR);
    bodyGroup.add(headGroup);

    const leftArm = new THREE.Mesh(limbGeo, material);
    const rightArm = new THREE.Mesh(limbGeo, material);
    const leftLeg = new THREE.Mesh(limbGeo, material);
    const rightLeg = new THREE.Mesh(limbGeo, material);

    // Apply pose choreography
    leftArm.position.set(-0.18, 0.36, 0.04);
    rightArm.position.set(0.18, 0.36, 0.04);
    leftLeg.position.set(-0.085, 0.1, 0.05);
    rightLeg.position.set(0.085, 0.1, 0.05);

    switch (cfg.pose) {
      case 'peeking':
        leftArm.position.set(-0.16, 0.48, 0.12);
        rightArm.position.set(0.16, 0.48, 0.12);
        leftArm.rotation.x = -0.8;
        rightArm.rotation.x = -0.8;
        headGroup.rotation.x = -0.1;
        break;
      case 'lounging':
        bodyGroup.rotation.z = 0.48;
        bodyGroup.position.y = -0.05;
        leftLeg.rotation.x = 1.4;
        rightLeg.rotation.x = 1.25;
        leftArm.rotation.z = 0.9;
        rightArm.rotation.z = -0.5;
        break;
      case 'sleeping':
        bodyGroup.rotation.x = -Math.PI / 2 + 0.15;
        bodyGroup.position.y = 0.18;
        headGroup.rotation.z = 0.3;
        break;
      case 'lifting':
        leftArm.position.set(-0.16, 0.56, 0.02);
        rightArm.position.set(0.16, 0.56, 0.02);
        leftArm.rotation.z = 0.25;
        rightArm.rotation.z = -0.25;
        break;
      case 'reading':
        leftArm.rotation.x = -1.1;
        rightArm.rotation.x = -1.1;
        leftArm.position.set(-0.12, 0.34, 0.14);
        rightArm.position.set(0.12, 0.34, 0.14);
        headGroup.rotation.x = 0.28;
        break;
      case 'stargazing':
        headGroup.rotation.x = -0.45;
        leftLeg.rotation.x = -1.3;
        rightLeg.rotation.x = -1.3;
        leftLeg.position.z = 0.16;
        rightLeg.position.z = 0.16;
        break;
      case 'sitting':
      default:
        leftLeg.rotation.x = -1.35;
        rightLeg.rotation.x = -1.35;
        leftLeg.position.z = 0.15;
        rightLeg.position.z = 0.15;
        leftArm.rotation.z = 0.35;
        rightArm.rotation.z = -0.35;
        break;
    }

    bodyGroup.add(leftArm, rightArm, leftLeg, rightLeg);

    // Lightweight bioluminescent glow halo (far faster than 7 extra dynamic PointLights)
    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x86f27d,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    glowSprite.position.set(0, 0.42, 0.05);
    glowSprite.scale.set(1.5, 1.5, 1);
    root.add(glowSprite);

    // Comfortable click target
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 8, 6),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.position.y = 0.42;
    hitMesh.userData.smiskiId = cfg.id;
    root.add(hitMesh);

    const actor: SmiskiActor = {
      config: cfg,
      root,
      bodyGroup,
      headGroup,
      leftArm,
      rightArm,
      material,
      hitMesh,
      glowSprite,
      proximityGlow: 0,
      jumpProgress: 0,
      triggerReaction: () => {
        actor.jumpProgress = 1.0;
      },
      update: (dt, elapsed, lightsOn, targetProximity) => {
        actor.proximityGlow = THREE.MathUtils.damp(
          actor.proximityGlow,
          targetProximity,
          6.0,
          dt,
        );

        // When lights are OFF: characteristic bright green glow; ON: subtle physical matte figurine
        const baseGlow = lightsOn ? 0.08 : 0.72;
        const glowTarget = baseGlow + actor.proximityGlow * (lightsOn ? 0.48 : 0.92);
        material.emissiveIntensity = glowTarget;

        const spriteMat = glowSprite.material as THREE.SpriteMaterial;
        spriteMat.opacity = lightsOn
          ? 0.04 + actor.proximityGlow * 0.22
          : 0.28 + actor.proximityGlow * 0.42;
        const haloScale = 1.35 + actor.proximityGlow * (lightsOn ? 0.35 : 0.95);
        glowSprite.scale.set(haloScale, haloScale, 1);

        // Gentle breathing and curious tilt when cursor approaches
        const breath = Math.sin(elapsed * 1.8 + idx * 1.3) * 0.018;
        let jumpY = 0;
        let spinY = 0;
        if (actor.jumpProgress > 0.001) {
          actor.jumpProgress = Math.max(0, actor.jumpProgress - dt * 1.6);
          const p = 1 - actor.jumpProgress;
          jumpY = Math.sin(p * Math.PI) * 0.28;
          spinY = Math.sin(p * Math.PI * 2) * 0.25;
        }

        bodyGroup.position.y = (cfg.pose === 'lounging' ? -0.05 : cfg.pose === 'sleeping' ? 0.18 : 0) + breath + jumpY;
        bodyGroup.rotation.y = spinY;
        headGroup.rotation.y = Math.sin(elapsed * 0.9 + idx) * 0.08 + actor.proximityGlow * 0.2;
      },
    };

    return actor;
  });
}
