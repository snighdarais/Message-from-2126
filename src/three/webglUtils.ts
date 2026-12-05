import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const ok = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export interface StudioRendererBundle {
  renderer: THREE.WebGLRenderer;
  envTexture: THREE.Texture;
  isSoftwareGl: boolean;
  dispose: () => void;
}

export function createStudioRenderer(
  container: HTMLElement,
  scene: THREE.Scene,
  options?: { alpha?: boolean }
): StudioRendererBundle {
  const isSoftwareGl = detectSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: options?.alpha ?? false,
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  const envTexture = envRenderTarget.texture;
  scene.environment = envTexture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  container.appendChild(renderer.domElement);

  const dispose = () => {
    envRenderTarget.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return { renderer, envTexture, isSoftwareGl, dispose };
}

export function startPacedLoop(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  isSoftwareGl: boolean,
  onTick: (delta: number, elapsed: number) => void
): () => void {
  let active = true;
  let frameId = 0;
  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (!active) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (!active) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;
    onTick(delta, elapsed);
    renderer.render(scene, camera);
    if (!active) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  tick();

  return () => {
    active = false;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };
}

// Deterministic 2D hash + value noise for realistic procedural planetary textures
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

export function createEarthTextures(maxAnisotropy: number) {
  const width = 1024;
  const height = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoImg = albedoCtx.createImageData(width, height);

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const emissiveCtx = emissiveCanvas.getContext('2d')!;
  const emissiveImg = emissiveCtx.createImageData(width, height);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (v - 0.5) * Math.PI;
    const polar = Math.abs(lat) / (Math.PI * 0.5);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = u * Math.PI * 2;
      const nx = Math.cos(lon) * Math.cos(lat) * 2.25 + 4.1;
      const ny = Math.sin(lon) * Math.cos(lat) * 2.25 + 2.7;
      const nz = Math.sin(lat) * 2.25 + 1.9;

      const elevation = fbm2(nx + nz * 0.65, ny - nz * 0.45, 5);
      const moisture = fbm2(nx * 1.45 + 10, ny * 1.45 + 10, 4);
      const clouds = fbm2(nx * 2.15 + 23, ny * 2.15 - 14, 4);

      const idx = (y * width + x) * 4;

      if (polar > 0.85 + (elevation - 0.5) * 0.14) {
        albedoImg.data[idx] = 224;
        albedoImg.data[idx + 1] = 240;
        albedoImg.data[idx + 2] = 252;
        albedoImg.data[idx + 3] = 255;

        roughImg.data[idx] = 175;
        roughImg.data[idx + 1] = 175;
        roughImg.data[idx + 2] = 175;
        roughImg.data[idx + 3] = 255;

        bumpImg.data[idx] = 155;
        bumpImg.data[idx + 1] = 155;
        bumpImg.data[idx + 2] = 155;
        bumpImg.data[idx + 3] = 255;
      } else if (elevation > 0.515) {
        const landHeight = (elevation - 0.515) / 0.485;
        const green = Math.round(76 + moisture * 76 - landHeight * 24);
        const red = Math.round(32 + landHeight * 68 + (1 - moisture) * 28);
        const blue = Math.round(40 + landHeight * 34);
        albedoImg.data[idx] = Math.min(255, red);
        albedoImg.data[idx + 1] = Math.min(255, green);
        albedoImg.data[idx + 2] = Math.min(255, blue);
        albedoImg.data[idx + 3] = 255;

        roughImg.data[idx] = 215;
        roughImg.data[idx + 1] = 215;
        roughImg.data[idx + 2] = 215;
        roughImg.data[idx + 3] = 255;

        const bumpVal = Math.min(255, Math.round(130 + landHeight * 125));
        bumpImg.data[idx] = bumpVal;
        bumpImg.data[idx + 1] = bumpVal;
        bumpImg.data[idx + 2] = bumpVal;
        bumpImg.data[idx + 3] = 255;

        const coastal = elevation < 0.62 && polar < 0.68;
        const citySeed = hash2(x * 0.55, y * 0.55);
        if (coastal && citySeed > 0.87) {
          // Warm bronze-gold orbital mega-corridors
          emissiveImg.data[idx] = 232;
          emissiveImg.data[idx + 1] = 166;
          emissiveImg.data[idx + 2] = 88;
          emissiveImg.data[idx + 3] = 255;
        } else if (coastal && citySeed > 0.83) {
          // Subtle crimson orbital nodes
          emissiveImg.data[idx] = 185;
          emissiveImg.data[idx + 1] = 56;
          emissiveImg.data[idx + 2] = 64;
          emissiveImg.data[idx + 3] = 255;
        } else {
          emissiveImg.data[idx + 3] = 255;
        }
      } else {
        const depth = elevation / 0.515;
        albedoImg.data[idx] = Math.round(10 + depth * 18);
        albedoImg.data[idx + 1] = Math.round(18 + depth * 36);
        albedoImg.data[idx + 2] = Math.round(32 + depth * 52);
        albedoImg.data[idx + 3] = 255;

        // Specular oceans
        roughImg.data[idx] = 52;
        roughImg.data[idx + 1] = 52;
        roughImg.data[idx + 2] = 52;
        roughImg.data[idx + 3] = 255;

        bumpImg.data[idx] = 85;
        bumpImg.data[idx + 1] = 85;
        bumpImg.data[idx + 2] = 85;
        bumpImg.data[idx + 3] = 255;

        if (polar < 0.48 && depth > 0.78 && hash2(x * 0.9, y * 0.9) > 0.992) {
          emissiveImg.data[idx] = 224;
          emissiveImg.data[idx + 1] = 158;
          emissiveImg.data[idx + 2] = 82;
          emissiveImg.data[idx + 3] = 255;
        } else {
          emissiveImg.data[idx + 3] = 255;
        }
      }

      const cloudAlpha = clouds > 0.53 ? Math.min(210, Math.round((clouds - 0.53) * 620)) : 0;
      cloudImg.data[idx] = 228;
      cloudImg.data[idx + 1] = 230;
      cloudImg.data[idx + 2] = 235;
      cloudImg.data[idx + 3] = cloudAlpha;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  emissiveCtx.putImageData(emissiveImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, emissiveMap, cloudMap, roughnessMap, bumpMap };
}

export function createMarsTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2(x / 68, y / 68, 5);
      const fine = fbm2(x / 16 + 12, y / 16 + 7, 3);
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.min(255, Math.round(115 + n * 86 + fine * 22));
      img.data[idx + 1] = Math.min(255, Math.round(48 + n * 42 + fine * 14));
      img.data[idx + 2] = Math.min(255, Math.round(32 + n * 24 + fine * 8));
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLunarTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2(x / 32, y / 32, 4);
      const v = Math.round(110 + n * 95);
      const idx = (y * size + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = v + 2;
      img.data[idx + 2] = v + 5;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTowerFacadeTexture(maxAnisotropy: number) {
  const w = 256;
  const h = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const ctx = albedoCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d')!;

  ctx.fillStyle = '#14161b';
  ctx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Metallic silver mullions and warm gold/bronze illuminated floors
  for (let y = 10; y < h; y += 16) {
    ctx.fillStyle = '#242730';
    ctx.fillRect(0, y, w, 9);

    for (let x = 8; x < w; x += 24) {
      const rnd = hash2(x * 0.3, y * 0.3);
      if (rnd > 0.35) {
        eCtx.fillStyle = rnd > 0.82 ? '#e0a958' : rnd > 0.62 ? '#c48349' : '#8e96a4';
        eCtx.fillRect(x, y + 1, 14, 6);
      }
    }
  }

  ctx.strokeStyle = '#525866';
  ctx.lineWidth = 3;
  for (let x = 0; x <= w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, emissiveMap };
}

export function createArchitecturalGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111216';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(212, 163, 89, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(203, 208, 216, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 32; i < size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}
