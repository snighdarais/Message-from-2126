import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createStudioRenderer,
  fbm2,
  isWebGLAvailable,
  startPacedLoop,
} from '../../three/webglUtils';

interface FutureNatureCanvasProps {
  scenario: 'restored' | 'challenged';
  focusMode: 'overview' | 'underwater' | 'floating' | 'forest';
  className?: string;
}

const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _bgRestored = new THREE.Color(0x07100c);
const _bgChallenged = new THREE.Color(0x110e0b);
const _waterRestored = new THREE.Color(0x0d4a3a);
const _waterChallenged = new THREE.Color(0x1f2428);

export function FutureNatureCanvas({
  scenario,
  focusMode,
  className = '',
}: FutureNatureCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ scenario, focusMode, transitioning: true });
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    stateRef.current.scenario = scenario;
    stateRef.current.focusMode = focusMode;
    stateRef.current.transitioning = true;
  }, [scenario, focusMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07100c);
    scene.fog = new THREE.FogExp2(0x07100c, 0.022);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 160);
    camera.position.set(10, 6.2, 12.5);

    const bundle = createStudioRenderer(container, scene);
    const { renderer, isSoftwareGl } = bundle;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.2, 0);

    controls.addEventListener('start', () => {
      stateRef.current.transitioning = false;
    });

    // Deep Forest Green & Warm Sunlight Lighting
    const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.5);
    sunLight.position.set(11, 16, 9);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x4ade80, 0x09130f, 0.65);
    scene.add(hemiLight);

    // Coastal Terrain & Submerged Seabed
    const seabedGeo = new THREE.PlaneGeometry(52, 52, 64, 64);
    seabedGeo.rotateX(-Math.PI / 2);
    const sbPos = seabedGeo.attributes.position;
    for (let i = 0; i < sbPos.count; i++) {
      const x = sbPos.getX(i);
      const z = sbPos.getZ(i);
      // Left/back side rises into coastal mountain forest; front/right drops into ocean basin
      const coastGradient = THREE.MathUtils.smoothstep(-x * 0.65 - z * 0.45, -2.5, 5.5);
      const noise = fbm2(x * 0.18 + 2.1, z * 0.18 + 5.4, 4);
      const y = -2.8 + coastGradient * 4.6 + (noise - 0.5) * 1.4;
      sbPos.setY(i, y);
    }
    seabedGeo.computeVertexNormals();
    const seabedMat = new THREE.MeshStandardMaterial({
      color: 0x163829,
      roughness: 0.9,
      metalness: 0.05,
    });
    const seabed = new THREE.Mesh(seabedGeo, seabedMat);
    seabed.receiveShadow = true;
    scene.add(seabed);

    // Instanced Coastal Forests (90 multi-tinted emerald/moss trees on highland slopes)
    const treeCount = 90;
    const treeGeo = new THREE.ConeGeometry(0.32, 1.05, 7);
    const treeMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.04 });
    const trees = new THREE.InstancedMesh(treeGeo, treeMat, treeCount);
    const dummy = new THREE.Object3D();
    const tColor = new THREE.Color();
    let placed = 0;
    for (let i = 0; i < treeCount * 2 && placed < treeCount; i++) {
      const tx = -9.5 + ((i * 1.37) % 11.5);
      const tz = -9.5 + ((i * 2.11) % 11.5);
      const coastGradient = THREE.MathUtils.smoothstep(-tx * 0.65 - tz * 0.45, -2.5, 5.5);
      const ty = -2.8 + coastGradient * 4.6 + (fbm2(tx * 0.18 + 2.1, tz * 0.18 + 5.4, 4) - 0.5) * 1.4;
      if (ty > 0.55) {
        const s = 0.7 + (placed % 5) * 0.18;
        dummy.position.set(tx, ty + s * 0.48, tz);
        dummy.scale.set(s, s * 1.2, s);
        dummy.rotation.y = placed * 0.7;
        dummy.updateMatrix();
        trees.setMatrixAt(placed, dummy.matrix);
        tColor.setHSL(0.39 + (placed % 4) * 0.02, 0.55, 0.24 + (placed % 5) * 0.04);
        trees.setColorAt(placed, tColor);
        placed++;
      }
    }
    trees.count = placed;
    trees.computeBoundingSphere();
    trees.castShadow = !isSoftwareGl;
    scene.add(trees);

    // Vertical Agriculture Glass Towers on the Coast
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd0d8, metalness: 0.85, roughness: 0.24 });
    const agriGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x34a876,
      transparent: true,
      opacity: 0.45,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const warmBioGlow = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x16a34a,
      emissiveIntensity: 1.3,
    });

    const agriGroup = new THREE.Group();
    [
      { x: -4.2, z: -2.6, h: 3.4 },
      { x: -2.4, z: -4.4, h: 4.1 },
    ].forEach((cfg) => {
      const tower = new THREE.Group();
      tower.position.set(cfg.x, 1.0, cfg.z);
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, cfg.h, 8), agriGlassMat);
      shell.position.y = cfg.h / 2;
      tower.add(shell);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, cfg.h * 0.92, 8), warmBioGlow);
      core.position.y = cfg.h / 2;
      tower.add(core);
      agriGroup.add(tower);
    });
    scene.add(agriGroup);

    // Translucent Rippling Ocean Surface (lets underwater cities shine through!)
    const waterUniforms = { uTime: { value: 0 } };
    const oceanMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d4a3a,
      transparent: true,
      opacity: 0.54,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
      depthWrite: false,
    });
    oceanMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniforms.uTime;
      shader.vertexShader =
        `uniform float uTime;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          transformed.z += sin(position.x * 0.6 + uTime * 1.3) * 0.07 + cos(position.y * 0.7 - uTime * 1.1) * 0.05;
          `
        );
    };
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(54, 54, 48, 48), oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = 0.05;
    ocean.renderOrder = 2;
    scene.add(ocean);

    // UNDERWATER CITIES (Submerged Geodesic Habitats visible beneath ocean plane)
    const underwaterCity = new THREE.Group();
    const uwGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      depthWrite: false,
    });

    [
      { x: 2.2, z: 4.5, r: 1.35 },
      { x: 4.9, z: 3.4, r: 0.95 },
      { x: 0.5, z: 6.2, r: 0.85 },
    ].forEach((d) => {
      const dome = new THREE.Group();
      dome.position.set(d.x, -2.35, d.z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(d.r * 1.08, d.r * 1.16, 0.24, 18), metalMat);
      dome.add(base);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(d.r * 0.3, d.r * 0.4, d.r * 0.85, 8), warmBioGlow);
      core.position.y = d.r * 0.4;
      dome.add(core);
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(d.r, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
        uwGlassMat
      );
      shell.position.y = 0.1;
      dome.add(shell);
      underwaterCity.add(dome);
    });
    scene.add(underwaterCity);

    // Rising Oxygen Bubbles around Underwater Habitats
    const bubbleCount = 90;
    const bubblePos = new Float32Array(bubbleCount * 3);
    for (let i = 0; i < bubbleCount; i++) {
      bubblePos[i * 3] = 0.2 + Math.random() * 6.0;
      bubblePos[i * 3 + 1] = -2.2 + Math.random() * 2.2;
      bubblePos[i * 3 + 2] = 2.6 + Math.random() * 4.6;
    }
    const bubbleGeo = new THREE.BufferGeometry();
    bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));
    const bubbleMat = new THREE.PointsMaterial({ color: 0xa7f3d0, size: 0.06, transparent: true, opacity: 0.7 });
    const bubbles = new THREE.Points(bubbleGeo, bubbleMat);
    scene.add(bubbles);

    // FLOATING ECO-CITY on the Ocean Surface
    const floatingCity = new THREE.Group();
    floatingCity.position.set(5.2, 0.08, -1.2);
    const floatDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.26, 6), metalMat);
    floatingCity.add(floatDeck);
    const floatRing = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.04, 8, 6), warmBioGlow);
    floatRing.rotation.x = Math.PI / 2;
    floatRing.position.y = 0.16;
    floatingCity.add(floatRing);
    const floatDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      uwGlassMat
    );
    floatDome.position.y = 0.15;
    floatingCity.add(floatDome);
    const floatTrees = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.7, 7), treeMat);
    floatTrees.position.y = 0.48;
    floatingCity.add(floatTrees);
    scene.add(floatingCity);

    // Protective Climate Shield Dome (shown prominently in Challenged Earth mode)
    const shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({
        color: 0xd98a43,
        wireframe: true,
        transparent: true,
        opacity: 0.25,
      })
    );
    shieldDome.position.set(-3.2, 0.6, -3.2);
    shieldDome.visible = false;
    scene.add(shieldDome);

    const resizeObserver = new ResizeObserver(() => {
      const cw = container.clientWidth || 1;
      const ch = container.clientHeight || 1;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(container);

    const stopLoop = startPacedLoop(renderer, scene, camera, isSoftwareGl, (delta, elapsed) => {
      const isRestored = stateRef.current.scenario === 'restored';
      waterUniforms.uTime.value = elapsed;

      // Smoothly transition environment mood & sea level between Restored & Challenged Earth
      (scene.background as THREE.Color).lerp(isRestored ? _bgRestored : _bgChallenged, 0.05);
      (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);
      oceanMat.color.lerp(isRestored ? _waterRestored : _waterChallenged, 0.05);

      const targetWaterY = isRestored ? 0.05 : 0.72;
      ocean.position.y = THREE.MathUtils.damp(ocean.position.y, targetWaterY, 3.0, delta);
      floatingCity.position.y = ocean.position.y + 0.04 + Math.sin(elapsed * 1.4) * 0.05;
      shieldDome.visible = !isRestored;

      // Animate rising oxygen bubbles
      const bAttr = bubbleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < bubbleCount; i++) {
        let by = bAttr.getY(i) + delta * 0.55;
        if (by > ocean.position.y - 0.1) by = -2.2;
        bAttr.setY(i, by);
      }
      bAttr.needsUpdate = true;

      if (stateRef.current.transitioning) {
        const mode = stateRef.current.focusMode;
        if (mode === 'underwater') {
          _camTarget.set(5.4, 2.2, 10.8);
          _lookTarget.set(2.4, -1.6, 4.4);
        } else if (mode === 'floating') {
          _camTarget.set(9.2, 3.8, 3.2);
          _lookTarget.set(5.2, 0.5, -1.2);
        } else if (mode === 'forest') {
          _camTarget.set(1.8, 5.2, 3.8);
          _lookTarget.set(-3.8, 2.0, -3.5);
        } else {
          _camTarget.set(10.2, 6.2, 12.2);
          _lookTarget.set(0.5, 0.8, 0.5);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTarget.x, 3.8, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTarget.y, 3.8, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTarget.z, 3.8, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookTarget.x, 4.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookTarget.y, 4.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookTarget.z, 4.2, delta);

        if (camera.position.distanceTo(_camTarget) < 0.08) {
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
      seabedGeo.dispose();
      seabedMat.dispose();
      treeGeo.dispose();
      treeMat.dispose();
      metalMat.dispose();
      agriGlassMat.dispose();
      warmBioGlow.dispose();
      oceanMat.dispose();
      uwGlassMat.dispose();
      bubbleGeo.dispose();
      bubbleMat.dispose();
      shieldDome.geometry.dispose();
      bundle.dispose();
    };
  }, []);

  if (webglFallback) {
    return (
      <div className={`w-full h-full bg-[#07100c] ${className}`}>
        <img
          src={
            scenario === 'restored'
              ? '/src/assets/images/restored_earth_2126_1796476149407.jpg'
              : '/src/assets/images/challenged_earth_2126_1796476150446.jpg'
          }
          alt="Future Nature 2126"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return <div ref={containerRef} className={`w-full h-full cursor-grab active:cursor-grabbing ${className}`} />;
}
