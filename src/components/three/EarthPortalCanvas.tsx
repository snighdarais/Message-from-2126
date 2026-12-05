import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createEarthTextures,
  createLunarTexture,
  createStudioRenderer,
  isWebGLAvailable,
  startPacedLoop,
} from '../../three/webglUtils';

export type SectorFocusKey = 'civilization' | 'beyond' | 'earth' | 'unknown' | null;

interface EarthPortalCanvasProps {
  transmissionActive?: boolean;
  transmissionProgress?: number;
  focusedSector?: SectorFocusKey;
  hubMode?: boolean;
  className?: string;
}

const SECTOR_COLORS: Record<Exclude<SectorFocusKey, null>, number> = {
  civilization: 0xd4a359, // Warm Gold
  beyond: 0xb8432e, // Rust Red
  earth: 0x2e8b57, // Forest Green
  unknown: 0xb91c2c, // Dark Crimson
};

const _targetAccent = new THREE.Color();

export function EarthPortalCanvas({
  transmissionActive = false,
  transmissionProgress = 0,
  focusedSector = null,
  hubMode = false,
  className = '',
}: EarthPortalCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ transmissionActive, transmissionProgress, focusedSector, hubMode });
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    stateRef.current = { transmissionActive, transmissionProgress, focusedSector, hubMode };
  }, [transmissionActive, transmissionProgress, focusedSector, hubMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070709);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 220);
    camera.position.set(0, 1.0, hubMode ? 6.8 : 6.4);

    const bundle = createStudioRenderer(container, scene);
    const { renderer, isSoftwareGl } = bundle;
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.75;

    // Cinematic Charcoal, Silver, Bronze & Crimson Space Lighting
    const sunLight = new THREE.DirectionalLight(0xffe7cc, 3.0);
    sunLight.position.set(9, 4, 6.5);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xcbd0d8, 0x0b0b0e, 0.45);
    scene.add(hemiLight);

    const crimsonRim = new THREE.DirectionalLight(0x9e1b24, 2.0);
    crimsonRim.position.set(-8, -3, -6);
    scene.add(crimsonRim);

    // Starfield in silver, warm white, and subtle amber
    const starCount = 1900;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const colorTmp = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const r = 30 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = Math.random();
      if (tint < 0.65) colorTmp.setHex(0xe4e4e7);
      else if (tint < 0.88) colorTmp.setHex(0xd99b52);
      else colorTmp.setHex(0xb91c2c);

      starColors[i * 3] = colorTmp.r;
      starColors[i * 3 + 1] = colorTmp.g;
      starColors[i * 3 + 2] = colorTmp.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Distant Dusty Crimson/Silver Galaxy Band
    const galaxyCount = 850;
    const galaxyPos = new Float32Array(galaxyCount * 3);
    const galaxyCol = new Float32Array(galaxyCount * 3);
    for (let i = 0; i < galaxyCount; i++) {
      const arm = i % 2;
      const dist = 5 + Math.random() * 20;
      const angle = dist * 0.44 + arm * Math.PI + (Math.random() - 0.5) * 0.65;
      galaxyPos[i * 3] = Math.cos(angle) * dist - 18;
      galaxyPos[i * 3 + 1] = (Math.random() - 0.5) * 1.6 + 8.5;
      galaxyPos[i * 3 + 2] = Math.sin(angle) * dist - 34;

      colorTmp.setHex(arm === 0 ? 0xc48349 : 0x9e1b24).multiplyScalar(0.85);
      galaxyCol[i * 3] = colorTmp.r;
      galaxyCol[i * 3 + 1] = colorTmp.g;
      galaxyCol[i * 3 + 2] = colorTmp.b;
    }
    const galaxyGeo = new THREE.BufferGeometry();
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(galaxyPos, 3));
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(galaxyCol, 3));
    const galaxyMat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(galaxyGeo, galaxyMat));

    // Earth Group
    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = THREE.MathUtils.degToRad(23.4);
    scene.add(earthGroup);

    const { map, emissiveMap, cloudMap, roughnessMap, bumpMap } =
      createEarthTextures(maxAnisotropy);
    const earthGeo = new THREE.SphereGeometry(1.66, 72, 54);
    const earthMat = new THREE.MeshStandardMaterial({
      map,
      roughnessMap,
      bumpMap,
      bumpScale: 0.04,
      emissiveMap,
      emissive: new THREE.Color(0xe08b46),
      emissiveIntensity: 1.55,
      metalness: 0.15,
      roughness: 0.88,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Cloud Shell
    const cloudGeo = new THREE.SphereGeometry(1.69, 56, 42);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudMap,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      roughness: 0.9,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.renderOrder = 2;
    earthGroup.add(cloudMesh);

    // Metallic Silver Geodesic Orbital Telemetry Grid
    const holoGridGeo = new THREE.IcosahedronGeometry(1.88, 2);
    const holoGridMat = new THREE.MeshBasicMaterial({
      color: 0xb8bdc7,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const holoGrid = new THREE.Mesh(holoGridGeo, holoGridMat);
    earthGroup.add(holoGrid);

    // 6 Global Intercontinental Orbital Data Arcs (Warm Bronze)
    const arcGroup = new THREE.Group();
    const arcPairs: [number, number, number, number][] = [
      [0.4, 0.3, 1.7, 0.8],
      [-0.8, 0.5, 0.5, -0.4],
      [2.1, -0.3, 3.6, 0.4],
      [-2.2, 0.2, -0.9, -0.6],
      [0.9, 0.9, 2.8, -0.2],
      [-1.4, -0.5, 1.2, 0.7],
    ];
    const arcMeshes: THREE.Mesh[] = [];
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xd98a43,
      transparent: true,
      opacity: 0.55,
    });
    const spherePt = (lon: number, lat: number, rad: number) =>
      new THREE.Vector3(
        rad * Math.cos(lat) * Math.cos(lon),
        rad * Math.sin(lat),
        rad * Math.cos(lat) * Math.sin(lon)
      );

    arcPairs.forEach(([lon1, lat1, lon2, lat2]) => {
      const p1 = spherePt(lon1, lat1, 1.67);
      const p2 = spherePt(lon2, lat2, 1.67);
      const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(2.04);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.008, 6, false);
      const arc = new THREE.Mesh(tubeGeo, arcMat);
      arcGroup.add(arc);
      arcMeshes.push(arc);
    });
    earthMesh.add(arcGroup);

    // Atmospheric Fresnel Halo (Warm Metallic Silver-Bronze Rim)
    const atmoGeo = new THREE.SphereGeometry(1.83, 56, 42);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xcbd0d8) },
        uIntensity: { value: 0.95 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(0.68 - dot(vNormal, viewDir), 3.1);
          gl_FragColor = vec4(uColor, clamp(fresnel * uIntensity, 0.0, 0.85));
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // Gyroscopic Transmission Portal Rings (Metallic Silver + Dark Crimson + Bronze)
    const portalGroup = new THREE.Group();
    scene.add(portalGroup);

    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0xcbd0d8,
      emissive: 0x3b3f4a,
      emissiveIntensity: 0.7,
      metalness: 0.92,
      roughness: 0.18,
    });
    const outerRingGeo = new THREE.TorusGeometry(2.48, 0.016, 12, 128);
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.42;
    outerRing.rotation.y = Math.PI * 0.14;
    portalGroup.add(outerRing);

    const midRingGeo = new THREE.TorusGeometry(2.24, 0.011, 10, 112);
    const midRingMat = new THREE.MeshBasicMaterial({
      color: 0xb91c2c,
      transparent: true,
      opacity: 0.72,
    });
    const midRing = new THREE.Mesh(midRingGeo, midRingMat);
    midRing.rotation.x = -Math.PI * 0.34;
    midRing.rotation.y = -Math.PI * 0.24;
    portalGroup.add(midRing);

    const eqRingGeo = new THREE.TorusGeometry(2.04, 0.008, 8, 96);
    const eqRingMat = new THREE.MeshBasicMaterial({
      color: 0xd98a43,
      transparent: true,
      opacity: 0.48,
    });
    const eqRing = new THREE.Mesh(eqRingGeo, eqRingMat);
    eqRing.rotation.x = Math.PI * 0.5;
    portalGroup.add(eqRing);

    // Instanced Titanium Chevrons
    const markerCount = 24;
    const markerGeo = new THREE.BoxGeometry(0.035, 0.035, 0.09);
    const markers = new THREE.InstancedMesh(markerGeo, outerRingMat, markerCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < markerCount; i++) {
      const a = (i / markerCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0);
      dummy.rotation.set(0, 0, a);
      dummy.updateMatrix();
      markers.setMatrixAt(i, dummy.matrix);
    }
    markers.computeBoundingSphere();
    outerRing.add(markers);

    // Spiraling Orbital Energy Particles
    const streamCount = 160;
    const streamPos = new Float32Array(streamCount * 3);
    for (let i = 0; i < streamCount; i++) {
      const a = (i / streamCount) * Math.PI * 2 * 3;
      const rad = 2.05 + (i % 7) * 0.07;
      streamPos[i * 3] = Math.cos(a) * rad;
      streamPos[i * 3 + 1] = Math.sin(a * 0.5) * 0.45;
      streamPos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPos, 3));
    const streamMat = new THREE.PointsMaterial({
      color: 0xd98a43,
      size: 0.045,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const streamPoints = new THREE.Points(streamGeo, streamMat);
    portalGroup.add(streamPoints);

    // Composite Orbital Relay Satellites
    const createRelaySatellite = () => {
      const sat = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.038, 0.13, 8),
        new THREE.MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.92, roughness: 0.18 })
      );
      sat.add(body);

      const solarMat = new THREE.MeshStandardMaterial({
        color: 0x3f3f46,
        emissive: 0xc48349,
        emissiveIntensity: 0.35,
        metalness: 0.8,
        roughness: 0.22,
      });
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, 0.08), solarMat);
      wingL.position.x = -0.17;
      sat.add(wingL);

      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, 0.08), solarMat);
      wingR.position.x = 0.17;
      sat.add(wingR);

      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xdc2626 })
      );
      beacon.position.y = 0.09;
      sat.add(beacon);

      return sat;
    };

    const relay1 = createRelaySatellite();
    const relay2 = createRelaySatellite();
    portalGroup.add(relay1);
    portalGroup.add(relay2);

    // Distant Luna 2126
    const lunarTex = createLunarTexture(maxAnisotropy);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 32, 24),
      new THREE.MeshStandardMaterial({ map: lunarTex, roughness: 0.92, metalness: 0.04 })
    );
    moon.position.set(-4.8, 2.2, -6.5);
    const moonBaseBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xd98a43 })
    );
    moonBaseBeacon.position.set(0.05, -0.31, 0.08);
    moon.add(moonBaseBeacon);
    scene.add(moon);

    // Transmission Pulse Torus
    const pulseRingGeo = new THREE.TorusGeometry(1.9, 0.016, 8, 80);
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0,
    });
    const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
    pulseRing.rotation.x = Math.PI * 0.5;
    scene.add(pulseRing);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      const baseZ = stateRef.current.hubMode ? 6.8 : 6.4;
      camera.position.z = w < 640 ? baseZ + 1.4 : baseZ;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const stopLoop = startPacedLoop(renderer, scene, camera, isSoftwareGl, (delta, elapsed) => {
      const {
        transmissionActive: active,
        transmissionProgress: progress,
        focusedSector: focus,
      } = stateRef.current;
      const boost = active ? 1 + progress * 0.03 : 1;

      // Adapt ring accent subtly when hovering a sector in the Central Hub
      _targetAccent.setHex(focus ? SECTOR_COLORS[focus] : 0xb91c2c);
      midRingMat.color.lerp(_targetAccent, 0.08);

      earthMesh.rotation.y += delta * 0.08 * boost;
      cloudMesh.rotation.y += delta * 0.105 * boost;
      holoGrid.rotation.y -= delta * 0.04 * boost;
      stars.rotation.y += delta * 0.007;
      moon.rotation.y += delta * 0.04;

      outerRing.rotation.z += delta * 0.16 * boost;
      midRing.rotation.z -= delta * 0.24 * boost;
      eqRing.rotation.z += delta * 0.14 * boost;
      streamPoints.rotation.y += delta * 0.35 * boost;

      const a1 = elapsed * 0.45 * boost;
      relay1.position.set(Math.cos(a1) * 2.48, Math.sin(a1) * 0.72, Math.sin(a1) * 2.48);
      relay1.lookAt(0, 0, 0);

      const a2 = elapsed * 0.38 * boost + Math.PI;
      relay2.position.set(Math.cos(a2) * 2.24, -Math.sin(a2) * 0.92, Math.sin(a2) * 2.24);
      relay2.lookAt(0, 0, 0);

      if (active) {
        const wave = (elapsed * 1.65) % 1;
        pulseRing.scale.setScalar(0.92 + wave * 0.9);
        pulseRingMat.opacity = (1 - wave) * 0.72;
        atmoMat.uniforms.uIntensity.value = 1.05 + Math.sin(elapsed * 5.5) * 0.28;
      } else {
        pulseRingMat.opacity = 0;
        atmoMat.uniforms.uIntensity.value = focus ? 1.15 : 0.95;
      }

      controls.update();
    });

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      map.dispose();
      emissiveMap.dispose();
      cloudMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      lunarTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      holoGridGeo.dispose();
      holoGridMat.dispose();
      arcMeshes.forEach((m) => m.geometry.dispose());
      arcMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      galaxyGeo.dispose();
      galaxyMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      midRingGeo.dispose();
      midRingMat.dispose();
      eqRingGeo.dispose();
      eqRingMat.dispose();
      markerGeo.dispose();
      streamGeo.dispose();
      streamMat.dispose();
      pulseRingGeo.dispose();
      pulseRingMat.dispose();
      bundle.dispose();
    };
  }, [hubMode]);

  if (webglFallback) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[#070709] ${className}`}
      >
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[radial-gradient(circle_at_35%_30%,#d98a43_0%,#525866_35%,#18191e_72%,#070709_100%)] shadow-[0_0_80px_rgba(185,28,44,0.28)] border border-zinc-500/30" />
      </div>
    );
  }

  return <div ref={containerRef} className={`w-full h-full cursor-grab active:cursor-grabbing ${className}`} />;
}
