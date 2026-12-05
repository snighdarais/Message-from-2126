import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createArchitecturalGridTexture,
  createStudioRenderer,
  createTowerFacadeTexture,
  isWebGLAvailable,
  startPacedLoop,
} from '../../three/webglUtils';
import { CITY_SYSTEMS } from '../../data/futureData';

interface FutureCityCanvasProps {
  era: '2026' | '2126';
  selectedSystemId: string;
  className?: string;
}

const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _podPos = new THREE.Vector3();
const _podNext = new THREE.Vector3();

export function FutureCityCanvas({ era, selectedSystemId, className = '' }: FutureCityCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ era, selectedSystemId, transitioning: false });
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    stateRef.current.era = era;
    stateRef.current.selectedSystemId = selectedSystemId;
    stateRef.current.transitioning = true;
  }, [era, selectedSystemId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08080b);
    scene.fog = new THREE.FogExp2(0x08080b, 0.02);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 160);
    camera.position.set(11, 7.2, 13);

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
    controls.dampingFactor = 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 3, 0);

    controls.addEventListener('start', () => {
      stateRef.current.transitioning = false;
    });

    // Charcoal, Metallic Silver & Warm Gold City Lighting
    const keyLight = new THREE.DirectionalLight(0xffe8cc, 2.4);
    keyLight.position.set(12, 18, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xd4d4d8, 0x18181b, 0.65);
    scene.add(hemiLight);

    const bronzeRim = new THREE.PointLight(0xd98a43, 24, 30, 1.6);
    bronzeRim.position.set(-5, 10, -4);
    scene.add(bronzeRim);

    // Coastal Ground Deck
    const gridTex = createArchitecturalGridTexture(maxAniso);
    const groundMat = new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.72,
      metalness: 0.28,
    });
    const ground = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 14), groundMat);
    ground.position.set(-2.5, -0.4, -1.5);
    ground.receiveShadow = true;
    scene.add(ground);

    // Dark Reflective Graphite Harbor Water
    const waterUniforms = { uTime: { value: 0 } };
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d1016,
      roughness: 0.14,
      metalness: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniforms.uTime;
      shader.vertexShader =
        `uniform float uTime;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          transformed.z += sin(position.x * 0.65 + uTime * 1.4) * 0.055 + cos(position.y * 0.75 - uTime * 1.1) * 0.045;
          `
        );
    };
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 48, 48), waterMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.16;
    scene.add(ocean);

    // Underground Hyper-Transit Cutaway Tube
    const tubeGroup = new THREE.Group();
    const tubeRail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 15.6, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0xd4d4d8,
        transparent: true,
        opacity: 0.3,
        roughness: 0.1,
        depthWrite: false,
      })
    );
    tubeRail.rotation.z = Math.PI / 2;
    tubeRail.position.set(-2.5, -0.42, 5.65);
    tubeGroup.add(tubeRail);

    const trainShuttle = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.14, 1.35, 6, 12),
      new THREE.MeshStandardMaterial({
        color: 0xe0a958,
        emissive: 0xd98a43,
        emissiveIntensity: 2.0,
        roughness: 0.18,
      })
    );
    trainShuttle.rotation.z = Math.PI / 2;
    trainShuttle.position.set(-2.5, -0.42, 5.65);
    tubeGroup.add(trainShuttle);
    scene.add(tubeGroup);

    // Metallic Silver & Warm Gold Tower Materials
    const { map: facadeMap, emissiveMap: facadeEmissive } = createTowerFacadeTexture(maxAniso);
    const towerGlassMat = new THREE.MeshPhysicalMaterial({
      map: facadeMap,
      emissiveMap: facadeEmissive,
      emissive: new THREE.Color(0xd4a359),
      emissiveIntensity: 1.15,
      metalness: 0.68,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xcbd0d8,
      metalness: 0.9,
      roughness: 0.22,
    });
    const forestMat = new THREE.MeshStandardMaterial({
      color: 0x2d6a4f,
      roughness: 0.85,
      metalness: 0.04,
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xe0a958,
      emissive: 0xc48349,
      emissiveIntensity: 1.3,
      metalness: 0.85,
      roughness: 0.16,
    });
    const silverHoloMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4d8,
      transparent: true,
      opacity: 0.55,
    });

    const cityGroup = new THREE.Group();
    scene.add(cityGroup);

    const towerConfigs = [
      { x: -1.6, z: -1.4, w: 1.75, h2126: 9.2, h2026: 3.9 },
      { x: 1.45, z: -2.0, w: 1.5, h2126: 7.7, h2026: 3.1 },
      { x: -4.2, z: -0.2, w: 1.4, h2126: 6.4, h2026: 2.7 },
      { x: 0.65, z: 1.25, w: 1.35, h2126: 5.7, h2026: 2.4 },
      { x: -2.6, z: 2.0, w: 1.3, h2126: 5.0, h2026: 2.1 },
      { x: 3.15, z: -0.6, w: 1.2, h2126: 4.5, h2026: 1.9 },
    ];

    interface TowerHandle {
      group: THREE.Group;
      greenery: THREE.Group;
      h2126: number;
      h2026: number;
      currentScale: number;
    }

    const towers: TowerHandle[] = towerConfigs.map((cfg, idx) => {
      const tg = new THREE.Group();
      tg.position.set(cfg.x, 0, cfg.z);

      const podium = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w * 1.28, 0.55, cfg.w * 1.28),
        silverMat
      );
      podium.position.y = 0.275;
      podium.castShadow = !isSoftwareGl;
      podium.receiveShadow = true;
      tg.add(podium);

      const lowerCore = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, 0.65, cfg.w), towerGlassMat);
      lowerCore.position.y = 0.34;
      lowerCore.castShadow = !isSoftwareGl;
      tg.add(lowerCore);

      const upperCore = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w * 0.78, 0.38, cfg.w * 0.78),
        towerGlassMat
      );
      upperCore.position.y = 0.84;
      upperCore.rotation.y = idx % 2 === 0 ? 0.18 : -0.18;
      tg.add(upperCore);

      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w * 1.06, 0.95, cfg.w * 0.16),
        silverMat
      );
      fin.position.y = 0.52;
      tg.add(fin);

      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(cfg.w * 0.14, cfg.w * 0.36, 0.22, 6),
        goldAccentMat
      );
      crown.position.y = 1.1;
      tg.add(crown);

      const greenery = new THREE.Group();
      for (let t = 0; t < 3; t++) {
        const terrace = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.w * 1.14, 0.08, cfg.w * 1.14),
          forestMat
        );
        terrace.position.y = 0.28 + t * 0.28;
        greenery.add(terrace);
      }
      tg.add(greenery);

      cityGroup.add(tg);
      return {
        group: tg,
        greenery,
        h2126: cfg.h2126,
        h2026: cfg.h2026,
        currentScale: cfg.h2126,
      };
    });

    const skybridge1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.42), goldAccentMat);
    skybridge1.position.set(-0.1, 4.7, -1.7);
    cityGroup.add(skybridge1);

    const skybridge2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.36), silverHoloMat);
    skybridge2.position.set(-2.9, 3.3, -0.8);
    skybridge2.rotation.y = 0.42;
    cityGroup.add(skybridge2);

    const elevatorPod = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.28, 6, 10), goldAccentMat);
    elevatorPod.position.set(-0.68, 2.5, -1.4);
    cityGroup.add(elevatorPod);

    const scannerRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.02, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xd4a359, transparent: true, opacity: 0.25 })
    );
    scannerRing.rotation.x = Math.PI / 2;
    scannerRing.position.set(-1.5, 0.35, -0.5);
    scene.add(scannerRing);

    // Floating Ocean City District
    const oceanCity = new THREE.Group();
    oceanCity.position.set(5.8, 0.05, 4.4);
    const hexDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.75, 0.3, 6), silverMat);
    oceanCity.add(hexDeck);

    const oceanRing = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.05, 8, 6), goldAccentMat);
    oceanRing.rotation.x = Math.PI / 2;
    oceanRing.position.y = 0.19;
    oceanCity.add(oceanRing);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const mod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.72 + (i % 2) * 0.45, 8),
        towerGlassMat
      );
      mod.position.set(Math.cos(ang) * 1.32, 0.45, Math.sin(ang) * 1.32);
      oceanCity.add(mod);
    }
    const centerDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshPhysicalMaterial({
        color: 0xe4e4e7,
        transparent: true,
        opacity: 0.38,
        roughness: 0.08,
        depthWrite: false,
      })
    );
    centerDome.position.y = 0.16;
    oceanCity.add(centerDome);

    const centerSpire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.1, 6), goldAccentMat);
    centerSpire.position.y = 1.25;
    oceanCity.add(centerSpire);
    scene.add(oceanCity);

    // Dual-Altitude Curved 3D Skyways + 8 Composite Aero-Pods
    const skyCurveHigh = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-6.8, 5.2, 3.6),
        new THREE.Vector3(-1.8, 6.1, 0.9),
        new THREE.Vector3(2.9, 5.2, -2.1),
        new THREE.Vector3(6.4, 3.6, 3.4),
        new THREE.Vector3(1.1, 4.2, 5.8),
      ],
      true
    );
    const skyCurveLow = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-5.5, 2.8, -3.5),
        new THREE.Vector3(0.4, 3.2, -0.5),
        new THREE.Vector3(4.8, 2.6, 2.2),
        new THREE.Vector3(0.2, 2.4, 4.9),
        new THREE.Vector3(-4.8, 2.7, 1.8),
      ],
      true
    );

    const laneMat1 = new THREE.LineBasicMaterial({ color: 0xe0a958, transparent: true, opacity: 0.48 });
    const laneMat2 = new THREE.LineBasicMaterial({ color: 0xcbd0d8, transparent: true, opacity: 0.36 });
    const laneLine1 = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(skyCurveHigh.getPoints(96)), laneMat1);
    const laneLine2 = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(skyCurveLow.getPoints(96)), laneMat2);
    scene.add(laneLine1);
    scene.add(laneLine2);

    const createSkyPod = (accentColor: number) => {
      const pod = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.44, 6, 12), silverMat);
      hull.rotation.x = Math.PI / 2;
      pod.add(hull);
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.08, 0.28),
        new THREE.MeshBasicMaterial({ color: accentColor })
      );
      canopy.position.y = 0.07;
      pod.add(canopy);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.14), silverMat);
      pod.add(wing);
      return pod;
    };

    const pods = [
      ...Array.from({ length: 4 }, (_, i) => {
        const mesh = createSkyPod(0xe0a958);
        scene.add(mesh);
        return { mesh, curve: skyCurveHigh, offset: i / 4, speed: 0.085 };
      }),
      ...Array.from({ length: 4 }, (_, i) => {
        const mesh = createSkyPod(0xb91c2c);
        scene.add(mesh);
        return { mesh, curve: skyCurveLow, offset: i / 4 + 0.12, speed: -0.072 };
      }),
    ];

    const resizeObserver = new ResizeObserver(() => {
      const cw = container.clientWidth || 1;
      const ch = container.clientHeight || 1;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(container);

    const stopLoop = startPacedLoop(renderer, scene, camera, isSoftwareGl, (delta, elapsed) => {
      const is2126 = stateRef.current.era === '2126';
      waterUniforms.uTime.value = elapsed;

      towers.forEach((t) => {
        const targetH = is2126 ? t.h2126 : t.h2026;
        t.currentScale = THREE.MathUtils.damp(t.currentScale, targetH, 4.2, delta);
        t.group.scale.y = t.currentScale;
        t.greenery.visible = is2126 || t.currentScale > 3.2;
      });

      skybridge1.visible = is2126;
      skybridge2.visible = is2126;
      elevatorPod.visible = is2126;
      elevatorPod.position.y = 1.2 + (Math.sin(elapsed * 1.1) * 0.5 + 0.5) * 6.5;

      scannerRing.visible = is2126;
      scannerRing.position.y = 0.3 + (Math.sin(elapsed * 0.9) * 0.5 + 0.5) * 4.5;

      oceanCity.position.y = THREE.MathUtils.damp(
        oceanCity.position.y,
        is2126 ? 0.05 + Math.sin(elapsed * 1.4) * 0.05 : -3.5,
        4.0,
        delta
      );
      laneLine1.visible = is2126;
      laneLine2.visible = is2126;

      pods.forEach((p) => {
        p.mesh.visible = is2126;
        if (is2126) {
          const raw = (elapsed * p.speed + p.offset) % 1;
          const u = raw < 0 ? raw + 1 : raw;
          const uNext = (u + (p.speed > 0 ? 0.01 : -0.01) + 1) % 1;
          p.curve.getPointAt(u, _podPos);
          p.curve.getPointAt(uNext, _podNext);
          p.mesh.position.copy(_podPos);
          p.mesh.lookAt(_podNext);
        }
      });

      const trainX = -8.5 + ((elapsed * (is2126 ? 5.8 : 1.8)) % 12);
      trainShuttle.position.x = trainX;

      if (stateRef.current.transitioning) {
        const activeSys =
          CITY_SYSTEMS.find((s) => s.id === stateRef.current.selectedSystemId) ?? CITY_SYSTEMS[0];
        _targetCamPos.set(...activeSys.cameraPos);
        _targetLookAt.set(...activeSys.targetPos);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 3.8, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 3.8, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 3.8, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 4.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 4.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 4.2, delta);

        if (camera.position.distanceTo(_targetCamPos) < 0.06) {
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
      gridTex.dispose();
      facadeMap.dispose();
      facadeEmissive.dispose();
      groundMat.dispose();
      waterMat.dispose();
      towerGlassMat.dispose();
      silverMat.dispose();
      forestMat.dispose();
      goldAccentMat.dispose();
      silverHoloMat.dispose();
      laneLine1.geometry.dispose();
      laneLine2.geometry.dispose();
      laneMat1.dispose();
      laneMat2.dispose();
      bundle.dispose();
    };
  }, []);

  if (webglFallback) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-[#08080b] ${className}`}>
        <img
          src="/src/assets/images/future_city_2126_1796476148984.jpg"
          alt="Future City 2126 fallback view"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return <div ref={containerRef} className={`w-full h-full cursor-grab active:cursor-grabbing ${className}`} />;
}
