import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createEarthTextures,
  createMarsTexture,
  createStudioRenderer,
  isWebGLAvailable,
  startPacedLoop,
} from '../../three/webglUtils';

export type TransitSectorId =
  | 'sector-civilization'
  | 'sector-beyond'
  | 'sector-earth'
  | 'sector-unknown';

interface SectorTransitCanvasProps {
  targetSector: TransitSectorId;
  durationMs?: number;
  className?: string;
}

const SECTOR_THEMES: Record<
  TransitSectorId,
  {
    bgHex: number;
    primaryHex: number;
    secondaryHex: number;
    fogHex: number;
  }
> = {
  'sector-civilization': {
    bgHex: 0x070709,
    primaryHex: 0xd4a359, // Warm gold
    secondaryHex: 0xcbd0d8, // Metallic silver
    fogHex: 0x090807,
  },
  'sector-beyond': {
    bgHex: 0x090505,
    primaryHex: 0xb8432e, // Rust red
    secondaryHex: 0xd98a43, // Ochre
    fogHex: 0x100806,
  },
  'sector-earth': {
    bgHex: 0x050b08,
    primaryHex: 0x2e8b57, // Forest green
    secondaryHex: 0x7dd3a8, // Sage green
    fogHex: 0x06100b,
  },
  'sector-unknown': {
    bgHex: 0x050507,
    primaryHex: 0xb91c2c, // Dark crimson
    secondaryHex: 0xcbd0d8, // Subtle silver
    fogHex: 0x070506,
  },
};

const _dummy = new THREE.Object3D();
const _targetLook = new THREE.Vector3();

export function SectorTransitCanvas({
  targetSector,
  durationMs = 1900,
  className = '',
}: SectorTransitCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFallback(true);
      return;
    }

    const theme = SECTOR_THEMES[targetSector];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.bgHex);
    scene.fog = new THREE.FogExp2(theme.fogHex, 0.014);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);
    // Start near Earth orbit looking forward along -Z toward the sector destination
    camera.position.set(0, 0.4, 7.5);

    const bundle = createStudioRenderer(container, scene);
    const { renderer, isSoftwareGl } = bundle;
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // Lighting rig
    const keyLight = new THREE.DirectionalLight(0xfff0dd, 2.8);
    keyLight.position.set(12, 8, 10);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(theme.secondaryHex, 0x08080a, 0.65);
    scene.add(hemiLight);

    const sectorSpot = new THREE.PointLight(theme.primaryHex, 6.5, 95, 1.4);
    sectorSpot.position.set(0, 3, -52);
    scene.add(sectorSpot);

    // 1. DEPARTURE ORIGIN: Rotating Earth behind/beside start camera (z = 2.2)
    const earthTextures = createEarthTextures(maxAnisotropy);
    const earthGroup = new THREE.Group();
    earthGroup.position.set(-1.35, -0.45, 2.2);
    earthGroup.rotation.z = THREE.MathUtils.degToRad(23.4);
    scene.add(earthGroup);

    const earthGeo = new THREE.SphereGeometry(1.75, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTextures.map,
      roughnessMap: earthTextures.roughnessMap,
      bumpMap: earthTextures.bumpMap,
      bumpScale: 0.03,
      emissiveMap: earthTextures.emissiveMap,
      emissive: new THREE.Color(0xd98a43),
      emissiveIntensity: 1.35,
      metalness: 0.12,
      roughness: 0.85,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const earthRingGeo = new THREE.TorusGeometry(2.35, 0.018, 10, 84);
    const earthRingMat = new THREE.MeshBasicMaterial({
      color: theme.primaryHex,
      transparent: true,
      opacity: 0.75,
    });
    const earthRing = new THREE.Mesh(earthRingGeo, earthRingMat);
    earthRing.rotation.x = Math.PI * 0.44;
    earthGroup.add(earthRing);

    // 2. ORBITAL TRANSIT CORRIDOR: Rotating 3D Portal Rings along the flight path (z = -6 to -44)
    const gateCount = 9;
    const gateGroup = new THREE.Group();
    scene.add(gateGroup);
    const gateRingGeo = new THREE.TorusGeometry(3.2, 0.035, 10, 64);
    const gateMat = new THREE.MeshStandardMaterial({
      color: theme.secondaryHex,
      emissive: theme.primaryHex,
      emissiveIntensity: 0.8,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.72,
    });
    const gates: THREE.Mesh[] = [];
    for (let i = 0; i < gateCount; i++) {
      const m = new THREE.Mesh(gateRingGeo, gateMat);
      m.position.set(
        Math.sin(i * 0.55) * 0.45,
        Math.cos(i * 0.4) * 0.25,
        -5 - i * 4.8
      );
      m.rotation.z = i * 0.35;
      m.scale.setScalar(1 + (i % 3) * 0.12);
      gateGroup.add(m);
      gates.push(m);
    }

    // 3. HYPERSPEED WARP STAR STREAKS (InstancedMesh)
    const streakCount = 320;
    const streakGeo = new THREE.BoxGeometry(0.03, 0.03, 1.8);
    const streakMat = new THREE.MeshBasicMaterial({
      color: theme.secondaryHex,
      transparent: true,
      opacity: 0.78,
    });
    const streakMesh = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
    const streakData: { x: number; y: number; z: number; scaleZ: number }[] = [];
    for (let i = 0; i < streakCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 2.6 + Math.random() * 14;
      const x = Math.cos(angle) * rad;
      const y = Math.sin(angle) * rad;
      const z = 4 - Math.random() * 75;
      const scaleZ = 0.6 + Math.random() * 1.8;
      streakData.push({ x, y, z, scaleZ });
      _dummy.position.set(x, y, z);
      _dummy.scale.set(1, 1, scaleZ);
      _dummy.updateMatrix();
      streakMesh.setMatrixAt(i, _dummy.matrix);
    }
    streakMesh.computeBoundingSphere();
    streakMesh.frustumCulled = false;
    scene.add(streakMesh);

    // 4. TAILORED 3D DESTINATION WORLD AT z = -54
    const destGroup = new THREE.Group();
    destGroup.position.set(0, 0, -54);
    scene.add(destGroup);

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    let marsTex: THREE.CanvasTexture | null = null;
    let marsSphere: THREE.Mesh | null = null;
    let marsRing: THREE.Mesh | null = null;
    let unknownCore: THREE.Mesh | null = null;
    let unknownShell: THREE.Mesh | null = null;

    if (targetSector === 'sector-civilization') {
      // Towering Futuristic Golden/Silver Megacity Monoliths flanking the arrival flight path
      const towerCount = 36;
      const towerGeo = new THREE.BoxGeometry(1, 1, 1);
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x16181f,
        emissive: 0xd4a359,
        emissiveIntensity: 0.42,
        metalness: 0.82,
        roughness: 0.24,
      });
      const instTowers = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);
      for (let i = 0; i < towerCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const lane = Math.floor(i / 2);
        const x = side * (2.6 + (lane % 3) * 2.1 + Math.random() * 0.8);
        const z = 8 - lane * 1.9;
        const h = 5 + (lane % 4) * 3.6 + Math.random() * 3.5;
        const w = 1.0 + Math.random() * 0.8;
        _dummy.position.set(x, -4.5 + h * 0.5, z);
        _dummy.scale.set(w, h, w);
        _dummy.updateMatrix();
        instTowers.setMatrixAt(i, _dummy.matrix);
      }
      instTowers.computeBoundingSphere();
      destGroup.add(instTowers);
      disposableGeos.push(towerGeo);
      disposableMats.push(towerMat);

      // Aerial sky-lane light ribbons
      const laneGeo = new THREE.BoxGeometry(0.09, 0.09, 32);
      const laneMat = new THREE.MeshBasicMaterial({ color: 0xd4a359 });
      [-1.3, 1.3].forEach((lx) => {
        const lane = new THREE.Mesh(laneGeo, laneMat);
        lane.position.set(lx, -0.9, 0);
        destGroup.add(lane);
      });
      disposableGeos.push(laneGeo);
      disposableMats.push(laneMat);
    } else if (targetSector === 'sector-beyond') {
      // Large Rust-Red Mars Globe + Orbital Shipyard Ring
      marsTex = createMarsTexture(maxAnisotropy);
      const mGeo = new THREE.SphereGeometry(5.2, 48, 36);
      const mMat = new THREE.MeshStandardMaterial({
        map: marsTex,
        roughness: 0.86,
        metalness: 0.08,
        emissive: 0x3b120c,
        emissiveIntensity: 0.45,
      });
      marsSphere = new THREE.Mesh(mGeo, mMat);
      marsSphere.position.set(0, -0.5, -3);
      destGroup.add(marsSphere);

      const stationGeo = new THREE.TorusGeometry(6.8, 0.08, 12, 96);
      const stationMat = new THREE.MeshStandardMaterial({
        color: 0xcbd0d8,
        emissive: 0xd98a43,
        emissiveIntensity: 0.55,
        metalness: 0.9,
        roughness: 0.2,
      });
      marsRing = new THREE.Mesh(stationGeo, stationMat);
      marsRing.rotation.x = Math.PI * 0.38;
      marsRing.rotation.y = -0.35;
      marsSphere.add(marsRing);
      disposableGeos.push(mGeo, stationGeo);
      disposableMats.push(mMat, stationMat);
    } else if (targetSector === 'sector-earth') {
      // Emerald Biosphere Sphere + Floating Geodesic Biodome Rings
      const bioGeo = new THREE.IcosahedronGeometry(4.4, 3);
      const bioMat = new THREE.MeshStandardMaterial({
        color: 0x164a35,
        emissive: 0x2e8b57,
        emissiveIntensity: 0.5,
        wireframe: true,
      });
      const bioSphere = new THREE.Mesh(bioGeo, bioMat);
      bioSphere.position.set(0, -0.2, -2);
      destGroup.add(bioSphere);

      const domeGeo = new THREE.SphereGeometry(2.8, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55);
      const domeMat = new THREE.MeshStandardMaterial({
        color: 0x2e8b57,
        emissive: 0x1c5d43,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.55,
        roughness: 0.18,
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.set(0, -1.6, -2);
      destGroup.add(dome);
      unknownCore = bioSphere;
      disposableGeos.push(bioGeo, domeGeo);
      disposableMats.push(bioMat, domeMat);
    } else {
      // Unknown Future: Dark Obsidian & Crimson Signal Core inside rotating metallic monolith cage
      const coreGeo = new THREE.OctahedronGeometry(2.1, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x9e1b24,
        emissive: 0xb91c2c,
        emissiveIntensity: 1.5,
        metalness: 0.75,
        roughness: 0.15,
      });
      unknownCore = new THREE.Mesh(coreGeo, coreMat);
      unknownCore.position.set(0, 0, -2);
      destGroup.add(unknownCore);

      const shellGeo = new THREE.IcosahedronGeometry(3.8, 1);
      const shellMat = new THREE.MeshBasicMaterial({
        color: 0xcbd0d8,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      unknownShell = new THREE.Mesh(shellGeo, shellMat);
      unknownShell.position.set(0, 0, -2);
      destGroup.add(unknownShell);
      disposableGeos.push(coreGeo, shellGeo);
      disposableMats.push(coreMat, shellMat);
    }

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const startTime = performance.now();

    const stopLoop = startPacedLoop(renderer, scene, camera, isSoftwareGl, (delta, elapsed) => {
      const progress = Math.min((performance.now() - startTime) / durationMs, 1);
      // Smooth accelerate-then-arrive flight curve
      const flightT = progress * progress * (3 - 2 * progress);

      // Camera starts in front of Earth (z = 7.5) and rockets to z = -43.5 right into destination
      const camZ = THREE.MathUtils.lerp(7.5, -43.5, flightT);
      const camX = Math.sin(flightT * Math.PI) * 0.55;
      const camY = THREE.MathUtils.lerp(0.4, 0.0, flightT) + Math.sin(flightT * Math.PI) * 0.35;
      camera.position.set(camX, camY, camZ);

      // Dynamic FOV surge during mid-flight warp, easing back on arrival
      const warpBell = Math.sin(flightT * Math.PI);
      camera.fov = 44 + warpBell * 24;
      camera.updateProjectionMatrix();

      _targetLook.set(0, 0, camZ - 14);
      camera.lookAt(_targetLook);

      // Rotate Earth & rings
      earthMesh.rotation.y += delta * 0.22;
      earthRing.rotation.z += delta * 0.9;

      for (let i = 0; i < gates.length; i++) {
        gates[i].rotation.z += delta * (0.45 + (i % 3) * 0.2);
      }

      // Stretch star streaks proportionally to flight speed
      const speedFactor = 1 + warpBell * 4.2;
      for (let i = 0; i < streakCount; i++) {
        const s = streakData[i];
        _dummy.position.set(s.x, s.y, s.z);
        _dummy.scale.set(1, 1, s.scaleZ * speedFactor);
        _dummy.updateMatrix();
        streakMesh.setMatrixAt(i, _dummy.matrix);
      }
      streakMesh.instanceMatrix.needsUpdate = true;

      if (marsSphere) {
        marsSphere.rotation.y += delta * 0.14;
      }
      if (marsRing) {
        marsRing.rotation.z += delta * 0.35;
      }
      if (unknownCore) {
        unknownCore.rotation.y += delta * 0.85;
        unknownCore.rotation.x = Math.sin(elapsed * 1.4) * 0.3;
      }
      if (unknownShell) {
        unknownShell.rotation.y -= delta * 0.45;
        unknownShell.rotation.z += delta * 0.25;
      }
    });

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      earthTextures.map.dispose();
      earthTextures.emissiveMap.dispose();
      earthTextures.cloudMap.dispose();
      earthTextures.roughnessMap.dispose();
      earthTextures.bumpMap.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      earthRingGeo.dispose();
      earthRingMat.dispose();
      gateRingGeo.dispose();
      gateMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
      marsTex?.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      bundle.dispose();
    };
  }, [targetSector, durationMs]);

  if (webglFallback) {
    return (
      <div
        className={`w-full h-full bg-[#08080A] flex items-center justify-center ${className}`}
      />
    );
  }

  return <div ref={containerRef} className={`w-full h-full ${className}`} />;
}
