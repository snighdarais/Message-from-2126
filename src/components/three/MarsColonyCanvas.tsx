import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createMarsTexture,
  createStudioRenderer,
  fbm2,
  isWebGLAvailable,
  startPacedLoop,
} from '../../three/webglUtils';
import { MARS_ZONES } from '../../data/futureData';

interface MarsColonyCanvasProps {
  exploreMode: boolean;
  selectedZoneId: string;
  className?: string;
}

const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _roverPos = new THREE.Vector3();
const _roverNext = new THREE.Vector3();

function marsTerrainHeight(x: number, z: number): number {
  const distFromCenter = Math.hypot(x, z);
  const basin = THREE.MathUtils.smoothstep(distFromCenter, 4.5, 13.5);
  const ridge = (fbm2(x * 0.14 + 4.2, z * 0.14 + 1.8, 4) - 0.45) * 4.8;
  return ridge * basin;
}

export function MarsColonyCanvas({
  exploreMode,
  selectedZoneId,
  className = '',
}: MarsColonyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ exploreMode, selectedZoneId, transitioning: true });
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    stateRef.current.exploreMode = exploreMode;
    stateRef.current.selectedZoneId = selectedZoneId;
    stateRef.current.transitioning = true;
  }, [exploreMode, selectedZoneId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x110907);
    scene.fog = new THREE.FogExp2(0x160b09, 0.022);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 200);
    camera.position.set(0, 12.2, 20.2);

    const bundle = createStudioRenderer(container, scene);
    const { renderer, isSoftwareGl } = bundle;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.minDistance = 4;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 1.5, 0);

    controls.addEventListener('start', () => {
      stateRef.current.transitioning = false;
    });

    // Rust-Brown to Charcoal Martian Atmospheric Dome
    const skyGeo = new THREE.SphereGeometry(85, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 horizon = vec3(0.28, 0.10, 0.06);
          vec3 zenith = vec3(0.04, 0.03, 0.04);
          gl_FragColor = vec4(mix(horizon, zenith, pow(h, 0.55)), 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    const sunLight = new THREE.DirectionalLight(0xffdcb8, 2.6);
    sunLight.position.set(14, 16, 10);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xd98a43, 0x3b180e, 0.58);
    scene.add(hemiLight);

    // Stars & Dust Motes
    const starPositions = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      const r = 55 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe4e4e7, size: 0.18, opacity: 0.78, transparent: true });
    scene.add(new THREE.Points(starGeo, starMat));

    const dustPositions = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 24;
      dustPositions[i * 3 + 1] = 0.4 + Math.random() * 6.5;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe08b46,
      size: 0.06,
      transparent: true,
      opacity: 0.45,
    });
    const dustMotes = new THREE.Points(dustGeo, dustMat);
    scene.add(dustMotes);

    // Martian Terrain
    const terrainGeo = new THREE.PlaneGeometry(54, 54, 72, 72);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, marsTerrainHeight(x, z));
    }
    terrainGeo.computeVertexNormals();

    const marsTex = createMarsTexture(maxAniso);
    const terrainMat = new THREE.MeshStandardMaterial({
      map: marsTex,
      roughness: 0.92,
      metalness: 0.05,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Instanced Martian Rocks
    const rockCount = 75;
    const rockGeo = new THREE.DodecahedronGeometry(0.35, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d12,
      roughness: 0.9,
      metalness: 0.08,
    });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    const dummy = new THREE.Object3D();
    const rockColor = new THREE.Color();
    for (let i = 0; i < rockCount; i++) {
      const ang = (i / rockCount) * Math.PI * 2 + (i % 5) * 0.4;
      const dist = 6.2 + (i % 13) * 1.15;
      const rx = Math.cos(ang) * dist;
      const rz = Math.sin(ang) * dist;
      const ry = marsTerrainHeight(rx, rz);
      const sc = 0.5 + ((i * 37) % 100) / 85;
      dummy.position.set(rx, ry + sc * 0.15, rz);
      dummy.rotation.set(i * 0.4, i * 0.9, 0);
      dummy.scale.set(sc * 1.3, sc * 0.75, sc);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
      rockColor.setHSL(0.03, 0.54, 0.23 + (i % 5) * 0.04);
      rocks.setColorAt(i, rockColor);
    }
    rocks.computeBoundingSphere();
    rocks.castShadow = !isSoftwareGl;
    rocks.receiveShadow = true;
    scene.add(rocks);

    // Metallic Silver, Rust Bronze & Warm Ochre Habitat Materials
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.85,
      roughness: 0.24,
    });
    const glassDomeMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x78716c,
      metalness: 0.85,
      roughness: 0.3,
      wireframe: true,
    });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.8 });
    const warmLightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xe08b46,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const beaconGlowMat = new THREE.MeshStandardMaterial({
      color: 0xe07a48,
      emissive: 0xb8432e,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });

    const createBiodome = (radius: number, x: number, z: number) => {
      const g = new THREE.Group();
      const y = marsTerrainHeight(x, z);
      g.position.set(x, y, z);

      const foundation = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 1.05, radius * 1.12, 0.3, 24),
        titaniumMat
      );
      foundation.position.y = 0.15;
      foundation.receiveShadow = true;
      g.add(foundation);

      const parkBase = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 0.1, 20),
        greenMat
      );
      parkBase.position.y = 0.31;
      g.add(parkBase);

      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.56, 0.04, 8, 28),
        warmLightMat
      );
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = 0.38;
      g.add(innerRing);

      for (let t = 0; t < 5; t++) {
        const tree = new THREE.Mesh(
          new THREE.ConeGeometry(radius * 0.14, radius * 0.42, 7),
          greenMat
        );
        const ta = (t / 5) * Math.PI * 2;
        tree.position.set(Math.cos(ta) * radius * 0.44, 0.55, Math.sin(ta) * radius * 0.44);
        g.add(tree);
      }

      const coreSpire = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.11, radius * 0.15, radius * 0.65, 8),
        warmLightMat
      );
      coreSpire.position.y = 0.64;
      g.add(coreSpire);

      const domeGeo = new THREE.SphereGeometry(radius, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const domeRibs = new THREE.Mesh(domeGeo, ribMat);
      domeRibs.position.y = 0.26;
      g.add(domeRibs);

      const domeGlass = new THREE.Mesh(domeGeo, glassDomeMat);
      domeGlass.position.y = 0.26;
      domeGlass.renderOrder = 3;
      g.add(domeGlass);

      return g;
    };

    scene.add(createBiodome(2.15, 0, 0));
    scene.add(createBiodome(1.4, -3.1, -1.6));
    scene.add(createBiodome(1.25, 2.2, 2.6));

    const habCyl = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.2, 8, 16), titaniumMat);
    habCyl.rotation.z = Math.PI / 2;
    habCyl.position.set(-2.9, 0.65, 1.3);
    habCyl.castShadow = !isSoftwareGl;
    scene.add(habCyl);

    const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.9, 12), titaniumMat);
    tunnel.rotation.z = Math.PI / 2;
    tunnel.rotation.y = -0.4;
    tunnel.position.set(-1.5, 0.42, 0.7);
    scene.add(tunnel);

    const solarMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      metalness: 0.85,
      roughness: 0.24,
    });
    for (let s = 0; s < 3; s++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.75), solarMat);
      panel.position.set(-3.8 + s * 1.65, 0.55, 2.9);
      panel.rotation.x = 0.4;
      scene.add(panel);
    }

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.0, 0.14, 16), titaniumMat);
    pad.position.set(4.6, 0.07, -2.5);
    pad.receiveShadow = true;
    scene.add(pad);

    const padBeaconRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.03, 8, 32), beaconGlowMat);
    padBeaconRing.rotation.x = Math.PI / 2;
    padBeaconRing.position.set(4.6, 0.15, -2.5);
    scene.add(padBeaconRing);

    const spacecraft = new THREE.Group();
    spacecraft.position.set(4.6, 0.15, -2.5);
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 2.3, 16), titaniumMat);
    hull.position.y = 1.3;
    hull.castShadow = !isSoftwareGl;
    spacecraft.add(hull);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.75, 16), titaniumMat);
    nose.position.y = 2.8;
    spacecraft.add(nose);

    const thrusterGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.28, 12), beaconGlowMat);
    thrusterGlow.position.y = 0.15;
    spacecraft.add(thrusterGlow);

    for (let f = 0; f < 3; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.48), titaniumMat);
      const fa = (f / 3) * Math.PI * 2;
      fin.position.set(Math.cos(fa) * 0.5, 0.52, Math.sin(fa) * 0.5);
      fin.rotation.y = -fa;
      spacecraft.add(fin);
    }
    scene.add(spacecraft);

    const astronaut = new THREE.Group();
    astronaut.position.set(1.85, 0, 1.35);
    const suitTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 10), titaniumMat);
    suitTorso.position.y = 0.34;
    astronaut.add(suitTorso);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), warmLightMat);
    helmet.position.y = 0.57;
    astronaut.add(helmet);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.1), titaniumMat);
    pack.position.set(0, 0.36, -0.11);
    astronaut.add(pack);
    scene.add(astronaut);

    // Autonomous 6-Wheeled Rover
    const rover = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.52), titaniumMat);
    chassis.position.y = 0.2;
    rover.add(chassis);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), titaniumMat);
    mast.position.set(0, 0.36, 0.14);
    rover.add(mast);
    const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.1), beaconGlowMat);
    camHead.position.set(0, 0.5, 0.15);
    rover.add(camHead);
    const wheelGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    for (let side of [-0.21, 0.21]) {
      for (let zOff of [-0.18, 0, 0.18]) {
        const wheel = new THREE.Mesh(wheelGeo, rockMat);
        wheel.position.set(side, 0.08, zOff);
        rover.add(wheel);
      }
    }
    scene.add(rover);

    const roverRoute = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(2.8, 0, 0.6),
        new THREE.Vector3(1.5, 0, 4.2),
        new THREE.Vector3(-2.6, 0, 3.8),
        new THREE.Vector3(-4.2, 0, 0.4),
        new THREE.Vector3(-1.4, 0, -3.5),
        new THREE.Vector3(2.4, 0, -2.8),
      ],
      true
    );

    const station = new THREE.Group();
    station.position.set(-4.5, 8.6, -9.5);
    station.rotation.x = 0.55;
    station.rotation.z = 0.25;
    const stRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.1, 10, 44), titaniumMat);
    station.add(stRing);
    const stHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.25, 12), warmLightMat);
    stHub.rotation.x = Math.PI / 2;
    station.add(stHub);
    scene.add(station);

    const resizeObserver = new ResizeObserver(() => {
      const cw = container.clientWidth || 1;
      const ch = container.clientHeight || 1;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(container);

    const stopLoop = startPacedLoop(renderer, scene, camera, isSoftwareGl, (delta, elapsed) => {
      station.rotation.z += delta * 0.25;
      astronaut.position.y = Math.sin(elapsed * 2.2) * 0.025;
      dustMotes.rotation.y += delta * 0.03;

      const u = (elapsed * 0.035) % 1;
      const uNext = (u + 0.01) % 1;
      roverRoute.getPointAt(u, _roverPos);
      roverRoute.getPointAt(uNext, _roverNext);
      _roverPos.y = marsTerrainHeight(_roverPos.x, _roverPos.z);
      _roverNext.y = marsTerrainHeight(_roverNext.x, _roverNext.z);
      rover.position.copy(_roverPos);
      rover.lookAt(_roverNext);

      if (!stateRef.current.exploreMode) {
        spacecraft.position.y = 0.18 + Math.sin(elapsed * 1.4) * 0.09;
      } else {
        spacecraft.position.y = THREE.MathUtils.damp(spacecraft.position.y, 0.15, 3, delta);
      }

      if (stateRef.current.transitioning) {
        if (!stateRef.current.exploreMode) {
          _camGoal.set(0, 12.2, 20.0);
          _lookGoal.set(0, 1.5, 0);
        } else {
          const z = MARS_ZONES.find((m) => m.id === stateRef.current.selectedZoneId) ?? MARS_ZONES[0];
          _camGoal.set(...z.cameraPos);
          _lookGoal.set(...z.targetPos);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 3.4, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 3.4, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 3.4, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookGoal.x, 3.8, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookGoal.y, 3.8, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookGoal.z, 3.8, delta);

        if (camera.position.distanceTo(_camGoal) < 0.08) {
          stateRef.current.transitioning = false;
        }
      }

      controls.update();
    });

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      marsTex.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      rockGeo.dispose();
      rockMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      titaniumMat.dispose();
      glassDomeMat.dispose();
      ribMat.dispose();
      greenMat.dispose();
      warmLightMat.dispose();
      beaconGlowMat.dispose();
      solarMat.dispose();
      wheelGeo.dispose();
      bundle.dispose();
    };
  }, []);

  if (webglFallback) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_60%_30%,#7c2d12_0%,#2d1118_55%,#0c0706_100%)] ${className}`}
      >
        <div className="text-center px-6">
          <p className="font-display text-xl text-amber-200">Jezero Crater Habitat · 2126</p>
          <p className="text-sm text-zinc-300 mt-1">Transparent biodomes and orbital transit array</p>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className={`w-full h-full cursor-grab active:cursor-grabbing ${className}`} />;
}
