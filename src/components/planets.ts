import * as THREE from 'three';
import { WORLD_LIST, type WorldConfig, type WorldId } from '../config/worlds';
import {
  createGlowSpriteTexture,
  createOceanPlanetTexture,
  createSmiskiPlanetTexture,
  createSunflowerPlanetTexture,
} from '../core/textures';

export interface PlanetHandle {
  config: WorldConfig;
  orbitPivot: THREE.Group;
  holder: THREE.Group;
  body: THREE.Mesh;
  atmosphere: THREE.Mesh;
  hitMesh: THREE.Mesh;
  clouds?: THREE.Mesh;
  particles: THREE.Points;
  bloomParts: THREE.Object3D[];
  currentHover: number;
  currentAngle: number;
  update: (dt: number, elapsed: number, isHovered: boolean) => void;
}

export interface SolarSystemHandle {
  root: THREE.Group;
  star: THREE.Mesh;
  starGlow: THREE.Sprite;
  planets: PlanetHandle[];
  hitMeshes: THREE.Object3D[];
  starField: THREE.Points;
  nebulaSprites: THREE.Sprite[];
  update: (dt: number, elapsed: number, hoveredId: WorldId | null) => void;
}

function createAtmosphereShader(colorHex: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(colorHex) },
      intensity: { value: 0.72 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      uniform float intensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float facing = clamp(dot(-normalize(vNormal), normalize(vViewPos)), 0.0, 1.0);
        float glow = pow(facing, 4.2) * intensity;
        gl_FragColor = vec4(glowColor * glow, glow * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

function buildOrbitRing(radius: number, colorHex: number): THREE.LineLoop {
  const segments = 96;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.14,
  });
  return new THREE.LineLoop(geo, mat);
}

function createPlanetParticles(
  radius: number,
  count: number,
  colorHex: number,
  glowTex: THREE.Texture,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (1.28 + Math.random() * 0.52);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size: 0.17,
    map: glowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}

function buildMiniSunflowersOnPlanet(radius: number): THREE.Object3D[] {
  const stems: THREE.Object3D[] = [];
  const petalGeo = new THREE.ConeGeometry(0.06, 0.2, 5);
  petalGeo.rotateX(Math.PI / 2);
  petalGeo.translate(0, 0, 0.11);
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xffd046,
    roughness: 0.52,
    emissive: 0x5c3c04,
    emissiveIntensity: 0.25,
  });
  const centerGeo = new THREE.SphereGeometry(0.08, 10, 8);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0x452810, roughness: 0.9 });
  const stemGeo = new THREE.CylinderGeometry(0.025, 0.032, 0.28, 6);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4d7a2b, roughness: 0.75 });

  const up = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  const count = 18;
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    normal.set(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();

    const flower = new THREE.Group();
    flower.position.copy(normal).multiplyScalar(radius - 0.02);
    flower.quaternion.setFromUnitVectors(up, normal);

    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = 0.12;
    flower.add(stem);

    const head = new THREE.Group();
    head.position.y = 0.27;
    head.add(new THREE.Mesh(centerGeo, centerMat));

    const petalCount = 8;
    for (let p = 0; p < petalCount; p++) {
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.rotation.y = (p / petalCount) * Math.PI * 2;
      head.add(petal);
    }
    flower.add(head);
    flower.userData.phase = i * 0.7;
    stems.push(flower);
  }
  return stems;
}

function buildMiniSmiskisOnPlanet(radius: number): THREE.Object3D[] {
  const figures: THREE.Object3D[] = [];
  const mat = new THREE.MeshStandardMaterial({
    color: 0xa7ea9b,
    emissive: 0x58cf62,
    emissiveIntensity: 0.55,
    roughness: 0.45,
    metalness: 0.0,
  });
  const bodyGeo = new THREE.CapsuleGeometry(0.065, 0.11, 5, 8);
  const headGeo = new THREE.SphereGeometry(0.088, 12, 10);
  const armGeo = new THREE.CapsuleGeometry(0.025, 0.08, 4, 6);
  const up = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();

  const spots = 12;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < spots; i++) {
    const y = 0.85 - (i / (spots - 1)) * 1.7;
    const r = Math.sqrt(Math.max(0.05, 1 - y * y));
    const theta = golden * i * 1.3;
    normal.set(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();

    const smiski = new THREE.Group();
    smiski.position.copy(normal).multiplyScalar(radius - 0.02);
    smiski.quaternion.setFromUnitVectors(up, normal);

    const torso = new THREE.Mesh(bodyGeo, mat);
    torso.position.y = 0.12;
    smiski.add(torso);

    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = 0.28;
    smiski.add(head);

    const armL = new THREE.Mesh(armGeo, mat);
    armL.position.set(-0.08, 0.16, 0.02);
    armL.rotation.z = 0.5;
    smiski.add(armL);

    const armR = new THREE.Mesh(armGeo, mat);
    armR.position.set(0.08, 0.16, 0.02);
    armR.rotation.z = -0.5;
    smiski.add(armR);

    smiski.userData.phase = i * 1.1;
    figures.push(smiski);
  }
  return figures;
}

export function buildSolarSystem(maxAnisotropy: number): SolarSystemHandle {
  const root = new THREE.Group();
  const glowTex = createGlowSpriteTexture();

  // Deep starfield
  const starCount = 850;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const tempColor = new THREE.Color();
  for (let i = 0; i < starCount; i++) {
    const r = 45 + Math.random() * 145;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const tint = Math.random();
    if (tint < 0.22) tempColor.setHex(0xb8d4ff);
    else if (tint < 0.45) tempColor.setHex(0xffe8c2);
    else tempColor.setHex(0xf6f6fa);
    starCol[i * 3] = tempColor.r;
    starCol[i * 3 + 1] = tempColor.g;
    starCol[i * 3 + 2] = tempColor.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.78,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  root.add(starField);

  // Subtle nebula clouds for atmospheric depth
  const nebulaSpecs = [
    { pos: [-26, 8, -42], scale: 38, color: 0x203e7c, opacity: 0.22 },
    { pos: [28, -6, -48], scale: 42, color: 0x4b2a66, opacity: 0.16 },
    { pos: [0, 18, -56], scale: 44, color: 0x1e4d5e, opacity: 0.15 },
  ];
  const nebulaSprites: THREE.Sprite[] = [];
  for (const spec of nebulaSpecs) {
    const sMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: spec.color,
      transparent: true,
      opacity: spec.opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(sMat);
    sprite.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    sprite.scale.set(spec.scale, spec.scale, 1);
    root.add(sprite);
    nebulaSprites.push(sprite);
  }

  // Small glowing central star
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff0c8 }),
  );
  root.add(star);

  const starCorona = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 28, 20),
    createAtmosphereShader(0xffcb66),
  );
  root.add(starCorona);

  const starGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffd27a,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  starGlow.scale.set(9.5, 9.5, 1);
  root.add(starGlow);

  const starLight = new THREE.PointLight(0xffe6b3, 45, 58, 1.3);
  starLight.position.set(0, 0, 0);
  root.add(starLight);

  // Subtle ambient + cool rim light
  const hemi = new THREE.HemisphereLight(0x9dc2f5, 0x161b2e, 0.72);
  root.add(hemi);
  const rim = new THREE.DirectionalLight(0xaad0ff, 0.85);
  rim.position.set(-14, 10, 12);
  root.add(rim);

  // Build the 3 planets
  const oceanTex = createOceanPlanetTexture(maxAnisotropy);
  const sunflowerTex = createSunflowerPlanetTexture(maxAnisotropy);
  const smiskiTex = createSmiskiPlanetTexture(maxAnisotropy);

  const planets: PlanetHandle[] = [];
  const hitMeshes: THREE.Object3D[] = [];

  WORLD_LIST.forEach((cfg, idx) => {
    const orbitRing = buildOrbitRing(cfg.orbitRadius, cfg.atmosphereColor);
    root.add(orbitRing);

    const orbitPivot = new THREE.Group();
    root.add(orbitPivot);

    const holder = new THREE.Group();
    orbitPivot.add(holder);

    const bodyGeo = new THREE.SphereGeometry(cfg.radius, 40, 32);
    let bodyMat: THREE.MeshStandardMaterial;
    let clouds: THREE.Mesh | undefined;
    const bloomParts: THREE.Object3D[] = [];

    if (cfg.id === 'ocean') {
      bodyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: oceanTex,
        roughness: 0.24,
        metalness: 0.08,
      });
      const cloudGeo = new THREE.SphereGeometry(cfg.radius * 1.035, 32, 24);
      const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xe6f5ff,
        map: oceanTex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        roughness: 0.9,
      });
      clouds = new THREE.Mesh(cloudGeo, cloudMat);
      holder.add(clouds);
    } else if (cfg.id === 'sunflower') {
      bodyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: sunflowerTex,
        roughness: 0.72,
        metalness: 0.0,
      });
      const miniFlowers = buildMiniSunflowersOnPlanet(cfg.radius);
      for (const f of miniFlowers) {
        bloomParts.push(f);
      }
    } else {
      bodyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: smiskiTex,
        roughness: 0.78,
        metalness: 0.0,
        emissive: 0x264c26,
        emissiveIntensity: 0.42,
      });
      const miniSmiskis = buildMiniSmiskisOnPlanet(cfg.radius);
      for (const s of miniSmiskis) {
        bloomParts.push(s);
      }
    }

    const body = new THREE.Mesh(bodyGeo, bodyMat);
    for (const bp of bloomParts) {
      body.add(bp);
    }
    holder.add(body);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.radius * 1.24, 32, 24),
      createAtmosphereShader(cfg.atmosphereColor),
    );
    holder.add(atmosphere);

    const particles = createPlanetParticles(cfg.radius, 42, cfg.atmosphereColor, glowTex);
    holder.add(particles);

    // Slightly enlarged invisible sphere for comfortable mouse/touch raycasting
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.radius * 1.38, 16, 12),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.userData.worldId = cfg.id;
    holder.add(hitMesh);
    hitMeshes.push(hitMesh);

    const handle: PlanetHandle = {
      config: cfg,
      orbitPivot,
      holder,
      body,
      atmosphere,
      hitMesh,
      clouds,
      particles,
      bloomParts,
      currentHover: 0,
      currentAngle: cfg.orbitAngle,
      update: (dt, elapsed, isHovered) => {
        // Gentle independent orbital movement
        handle.currentAngle += cfg.orbitSpeed * dt * (isHovered ? 0.25 : 1.0);
        const bobY = Math.sin(elapsed * 0.65 + idx * 2.1) * 0.36;
        holder.position.set(
          Math.cos(handle.currentAngle) * cfg.orbitRadius,
          bobY,
          Math.sin(handle.currentAngle) * cfg.orbitRadius,
        );

        // Smooth hover interpolation
        handle.currentHover = THREE.MathUtils.damp(
          handle.currentHover,
          isHovered ? 1 : 0,
          6.5,
          dt,
        );

        const targetScale = 1 + handle.currentHover * 0.14;
        holder.scale.setScalar(targetScale);

        // Continuous axial rotation, more noticeable on hover
        const rotSpeed = 0.18 + handle.currentHover * 0.55;
        body.rotation.y += rotSpeed * dt;
        if (clouds) {
          clouds.rotation.y += (rotSpeed * 1.35 + 0.05) * dt;
        }
        particles.rotation.y -= 0.14 * dt;
        particles.rotation.x += 0.04 * dt;

        // Atmospheric glow intensifies on hover
        const atmoMat = atmosphere.material as THREE.ShaderMaterial;
        atmoMat.uniforms.intensity.value = 0.72 + handle.currentHover * 0.95;

        // Tiny sunflower breathing / Smiski bob
        if (cfg.id === 'sunflower') {
          for (const f of bloomParts) {
            const p = (f.userData.phase as number) || 0;
            const s = 0.9 + Math.sin(elapsed * 1.3 + p) * 0.14;
            f.scale.setScalar(s);
          }
        } else if (cfg.id === 'smiski') {
          for (const s of bloomParts) {
            const p = (s.userData.phase as number) || 0;
            s.rotation.z = Math.sin(elapsed * 1.6 + p) * 0.08;
          }
        }
      },
    };

    // Place at initial position immediately
    handle.update(0.001, 0, false);
    planets.push(handle);
  });

  return {
    root,
    star,
    starGlow,
    planets,
    hitMeshes,
    starField,
    nebulaSprites,
    update: (dt, elapsed, hoveredId) => {
      starField.rotation.y += dt * 0.006;
      const pulse = 9.2 + Math.sin(elapsed * 1.4) * 0.65;
      starGlow.scale.set(pulse, pulse, 1);

      for (const planet of planets) {
        planet.update(dt, elapsed, hoveredId === planet.config.id);
      }
    },
  };
}
