import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createStudioRenderer,
  isWebGLAvailable,
  startPacedLoop,
} from '../../three/webglUtils';

interface HoloTechCanvasProps {
  selectedModuleId: string;
  className?: string;
}

const MODULE_ACCENTS: Record<string, number> = {
  agi: 0xb91c2c,
  holography: 0xd98a43,
  robotics: 0xcbd0d8,
  medtech: 0xe07a48,
  bci: 0xdc2626,
  'labs-transit': 0xc48349,
};

const _nodeColor = new THREE.Color();

export function HoloTechCanvas({ selectedModuleId, className = '' }: HoloTechCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ selectedModuleId });
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    stateRef.current.selectedModuleId = selectedModuleId;
  }, [selectedModuleId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060608);

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 360;
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 1.8, 5.4);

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
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.5;
    controls.target.set(0, 0.3, 0);

    const key = new THREE.DirectionalLight(0xf4f4f5, 2.2);
    key.position.set(5, 7, 5);
    scene.add(key);

    const hemi = new THREE.HemisphereLight(0xd4d4d8, 0x09090b, 0.6);
    scene.add(hemi);

    const accentPoint = new THREE.PointLight(0xb91c2c, 16, 18, 1.8);
    accentPoint.position.set(0, 0.5, 0);
    scene.add(accentPoint);

    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      metalness: 0.92,
      roughness: 0.2,
    });
    const emitterBase = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 0.24, 32), pedestalMat);
    emitterBase.position.y = -1.45;
    scene.add(emitterBase);

    const emitterRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.03, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xb91c2c })
    );
    emitterRing.rotation.x = Math.PI / 2;
    emitterRing.position.y = -1.32;
    scene.add(emitterRing);

    const coreGroup = new THREE.Group();
    coreGroup.position.y = 0.35;
    scene.add(coreGroup);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xb91c2c,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.95,
      metalness: 0.35,
      roughness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });
    const innerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), crystalMat);
    coreGroup.add(innerCrystal);

    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4d8,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const outerCage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), cageMat);
    coreGroup.add(outerCage);

    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xb91c2c, transparent: true, opacity: 0.7 });
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xd98a43, transparent: true, opacity: 0.55 });
    const holoRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.012, 8, 96), ringMat1);
    const holoRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.01, 8, 96), ringMat2);
    const holoRing3 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.01, 8, 84), ringMat1);
    holoRing1.rotation.x = Math.PI * 0.36;
    holoRing2.rotation.y = Math.PI * 0.38;
    holoRing3.rotation.x = -Math.PI * 0.42;
    coreGroup.add(holoRing1, holoRing2, holoRing3);

    const nodeCount = 32;
    const nodeGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xf4f4f5 });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();

    const baseOffsets = Array.from({ length: nodeCount }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.25 + (i % 3) * 0.2;
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi),
        z: r * Math.sin(phi) * Math.sin(theta),
      };
    });

    const linePositions = new Float32Array(nodeCount * 6);
    baseOffsets.forEach((pt, i) => {
      dummy.position.set(pt.x, pt.y, pt.z);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);

      linePositions[i * 6] = 0;
      linePositions[i * 6 + 1] = 0;
      linePositions[i * 6 + 2] = 0;
      linePositions[i * 6 + 3] = pt.x;
      linePositions[i * 6 + 4] = pt.y;
      linePositions[i * 6 + 5] = pt.z;
    });
    nodes.computeBoundingSphere();
    coreGroup.add(nodes);

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xcbd0d8,
      transparent: true,
      opacity: 0.28,
    });
    const filaments = new THREE.LineSegments(lineGeo, lineMat);
    coreGroup.add(filaments);

    const resizeObserver = new ResizeObserver(() => {
      const cw = container.clientWidth || 1;
      const ch = container.clientHeight || 1;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(container);

    const stopLoop = startPacedLoop(renderer, scene, camera, isSoftwareGl, (delta, elapsed) => {
      const targetHex = MODULE_ACCENTS[stateRef.current.selectedModuleId] ?? 0xb91c2c;
      _nodeColor.setHex(targetHex);

      crystalMat.color.lerp(_nodeColor, 0.08);
      crystalMat.emissive.lerp(_nodeColor, 0.08);
      ringMat1.color.lerp(_nodeColor, 0.08);
      accentPoint.color.lerp(_nodeColor, 0.08);

      coreGroup.position.y = 0.35 + Math.sin(elapsed * 1.4) * 0.06;
      innerCrystal.rotation.y += delta * 0.55;
      innerCrystal.rotation.x += delta * 0.3;
      outerCage.rotation.y -= delta * 0.28;
      filaments.rotation.y -= delta * 0.18;
      nodes.rotation.y -= delta * 0.18;

      holoRing1.rotation.z += delta * 0.42;
      holoRing2.rotation.x += delta * 0.34;
      holoRing3.rotation.y -= delta * 0.5;

      controls.update();
    });

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      pedestalMat.dispose();
      emitterBase.geometry.dispose();
      emitterRing.geometry.dispose();
      crystalMat.dispose();
      innerCrystal.geometry.dispose();
      cageMat.dispose();
      outerCage.geometry.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      holoRing1.geometry.dispose();
      holoRing2.geometry.dispose();
      holoRing3.geometry.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      bundle.dispose();
    };
  }, []);

  if (webglFallback) {
    return (
      <div className={`w-full h-full ${className}`}>
        <img
          src="/src/assets/images/intelligence_lab_2126_1796476150984.jpg"
          alt="2126 Intelligence Laboratory"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return <div ref={containerRef} className={`w-full h-full cursor-grab active:cursor-grabbing ${className}`} />;
}
