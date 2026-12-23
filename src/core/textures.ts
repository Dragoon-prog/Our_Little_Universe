import * as THREE from 'three';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy = 4,
  repeat = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.65)');
  grad.addColorStop(0.62, 'rgba(255,255,255,0.16)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(c, true, 1, false);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(c, true, 1, false);
}

export function createOceanPlanetTexture(anisotropy = 4): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(101);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0f3968');
  grad.addColorStop(0.25, '#12538f');
  grad.addColorStop(0.5, '#0c3e73');
  grad.addColorStop(0.75, '#1864a1');
  grad.addColorStop(1, '#0c2f59');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Swirling turquoise currents and shallow reef bands
  for (let i = 0; i < 42; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rx = 28 + rand() * 80;
    const ry = 8 + rand() * 24;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    const bright = rand() > 0.4;
    g.addColorStop(0, bright ? 'rgba(84, 194, 240, 0.34)' : 'rgba(6, 26, 56, 0.35)');
    g.addColorStop(1, 'rgba(18, 83, 143, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  // Soft swirling white clouds
  for (let i = 0; i < 34; i++) {
    const x = rand() * w;
    const y = 18 + rand() * (h - 36);
    const len = 30 + rand() * 90;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(225, 244, 255, ${0.14 + rand() * 0.2})`;
    ctx.lineWidth = 4 + rand() * 10;
    ctx.lineCap = 'round';
    ctx.moveTo(x - len / 2, y);
    ctx.quadraticCurveTo(x, y + (rand() - 0.5) * 26, x + len / 2, y + (rand() - 0.5) * 10);
    ctx.stroke();
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createSunflowerPlanetTexture(anisotropy = 4): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(202);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c8952e');
  grad.addColorStop(0.5, '#dfb03b');
  grad.addColorStop(1, '#a97b25');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft meadow olive-green and warm gold patches
  for (let i = 0; i < 70; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 12 + rand() * 36;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    const isGreen = rand() > 0.55;
    g.addColorStop(0, isGreen ? 'rgba(98, 134, 52, 0.36)' : 'rgba(255, 214, 92, 0.38)');
    g.addColorStop(1, 'rgba(223, 176, 59, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny flower speckles
  for (let i = 0; i < 240; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.25 ? '#ffe26a' : '#4a2f15';
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + rand() * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createSmiskiPlanetTexture(anisotropy = 4): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(303);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1f3622');
  grad.addColorStop(0.5, '#2b4d2e');
  grad.addColorStop(1, '#182b1b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Mossy cushions & bioluminescent veins
  for (let i = 0; i < 65; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 10 + rand() * 34;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.45 ? 'rgba(130, 224, 122, 0.35)' : 'rgba(15, 32, 18, 0.45)');
    g.addColorStop(1, 'rgba(31, 54, 34, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = 'rgba(182, 248, 168, 0.72)';
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 1 + rand() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createSunflowerDiskTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cx);
  grad.addColorStop(0, '#2a180a');
  grad.addColorStop(0.55, '#472a12');
  grad.addColorStop(0.85, '#6d4418');
  grad.addColorStop(1, '#3d240f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Phyllotaxis Fibonacci golden-angle seed spiral
  const goldenAngle = 2.399963229728653;
  const count = 420;
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt(i / count) * (cx - 6);
    const theta = i * goldenAngle;
    const x = cx + Math.cos(theta) * r;
    const y = cy + Math.sin(theta) * r;
    const t = i / count;
    ctx.fillStyle = t > 0.72 ? '#b6832c' : t > 0.35 ? '#5c3718' : '#251408';
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + t * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(235, 190, 96, 0.25)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  return finalizeTexture(c, true, anisotropy, false);
}

export function createPaperTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(505);

  ctx.fillStyle = '#f8f2e4';
  ctx.fillRect(0, 0, size, size);

  // Fine linen paper fibers
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 12;
    ctx.strokeStyle =
      rand() > 0.5 ? 'rgba(182, 162, 134, 0.14)' : 'rgba(255, 252, 245, 0.3)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * len, y + (rand() - 0.5) * len);
    ctx.stroke();
  }

  // Faint border aging
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.22, size / 2, size / 2, size * 0.72);
  vig.addColorStop(0, 'rgba(255,255,255,0)');
  vig.addColorStop(1, 'rgba(170,138,98,0.14)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  return finalizeTexture(c, true, anisotropy, true);
}

export function createOceanSandTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(606);

  ctx.fillStyle = '#183f5b';
  ctx.fillRect(0, 0, size, size);

  // Subtle rippled sand bands
  for (let y = 0; y < size; y += 22) {
    ctx.strokeStyle = 'rgba(72, 146, 184, 0.22)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 24) {
      const yy = y + Math.sin((x / size) * Math.PI * 4) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Soft caustic shimmer web
  for (let i = 0; i < 45; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 44;
    ctx.strokeStyle = 'rgba(128, 224, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.6, rand() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createWoodFloorTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(707);

  ctx.fillStyle = '#6c523c';
  ctx.fillRect(0, 0, size, size);

  const plankH = 64;
  for (let y = 0; y < size; y += plankH) {
    const tone = Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgb(${108 + tone}, ${82 + tone}, ${60 + tone})`;
    ctx.fillRect(0, y + 1, size, plankH - 2);
    for (let g = 0; g < 16; g++) {
      ctx.strokeStyle = 'rgba(54, 36, 22, 0.16)';
      ctx.lineWidth = 1 + rand() * 1.4;
      const gy = y + 4 + rand() * (plankH - 8);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.3, gy + (rand() - 0.5) * 8, size * 0.7, gy + (rand() - 0.5) * 8, size, gy);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(38, 26, 16, 0.48)';
    ctx.fillRect(0, y, size, 2);
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createMeadowGrassTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(808);

  ctx.fillStyle = '#5c7c32';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.strokeStyle = rand() > 0.4 ? 'rgba(134, 166, 62, 0.42)' : 'rgba(68, 94, 32, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 6, y - 5 - rand() * 9);
    ctx.stroke();
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createWhaleSharkSpotTexture(anisotropy = 4): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(909);

  ctx.fillStyle = '#2d4c63';
  ctx.fillRect(0, 0, w, h);

  // Characteristic vertical pale bands and polka dots
  for (let x = 16; x < w; x += 22) {
    ctx.strokeStyle = 'rgba(218, 238, 248, 0.52)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.lineTo(x, h - 8);
    ctx.stroke();

    for (let y = 12; y < h - 10; y += 18) {
      if (rand() > 0.15) {
        ctx.fillStyle = 'rgba(240, 250, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(x + (rand() - 0.5) * 10, y + (rand() - 0.5) * 6, 2 + rand() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return finalizeTexture(c, true, anisotropy, true);
}

export function createTigerSharkStripeTexture(anisotropy = 4): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#53646a';
  ctx.fillRect(0, 0, w, h);

  for (let x = 10; x < w; x += 20) {
    ctx.fillStyle = 'rgba(32, 42, 46, 0.55)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 8, 0);
    ctx.lineTo(x + 4, h * 0.75);
    ctx.lineTo(x + 1, h * 0.75);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(c, true, anisotropy, true);
}
