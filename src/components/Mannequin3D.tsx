import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BodyForm, MeasurementDefinition, ViewAngle } from '../core/types';
import {
  buildMeasurement3D,
  calibrateBodyModel,
  type BodyCalibration,
  type BuiltTape3D,
} from './mannequin/tape3dBuilder';

interface Mannequin3DProps {
  bodyForm: BodyForm;
  viewAngle: ViewAngle;
  measurement: MeasurementDefinition;
  progress: number;
}

interface ScreenLabel {
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

export const Mannequin3D: React.FC<Mannequin3DProps> = ({
  bodyForm,
  viewAngle,
  measurement,
  progress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [labels, setLabels] = useState<ScreenLabel[]>([]);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Object3D | null>(null);
  const calRef = useRef<BodyCalibration | null>(null);
  const tapeGroupRef = useRef<THREE.Group | null>(null);
  const builtCacheRef = useRef<Map<string, BuiltTape3D>>(new Map());
  const activeBuiltRef = useRef<BuiltTape3D | null>(null);

  // Initialize Three.js scene & load GLB
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoading(true);
    setError(null);
    builtCacheRef.current.clear();
    activeBuiltRef.current = null;
    modelRef.current = null;
    calRef.current = null;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FAF8F5');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.0, 3.15);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.9, 0);
    controls.minDistance = 1.0;
    controls.maxDistance = 4.8;
    controlsRef.current = controls;

    // Studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.65);
    keyLight.position.set(2.5, 4, 3);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xe7e2da, 0.95);
    rimLight.position.set(-2.5, 2, -2.5);
    scene.add(rimLight);

    // Pedestal group (re-centered after torso calibration)
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.48, 0.03, 48),
      new THREE.MeshStandardMaterial({ color: 0xe7e2da, roughness: 0.85 })
    );
    pedestal.position.y = -0.015;
    scene.add(pedestal);

    const tapeGroup = new THREE.Group();
    scene.add(tapeGroup);
    tapeGroupRef.current = tapeGroup;

    const modelUrl = bodyForm === 'male' ? '/models/male.glb' : '/models/female.glb';
    const loader = new GLTFLoader();
    let disposed = false;

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // Normalize height to 1.8m standing on y=0
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = size.y > 0 ? 1.8 / size.y : 1;
        model.scale.setScalar(scale);
        model.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        model.position.set(-center.x, -scaledBox.min.y, -center.z);
        model.updateMatrixWorld(true);

        scene.add(model);
        modelRef.current = model;

        // Calibrate exact anatomical positions & shift torso to world (0, y, 0)
        const rawCal = calibrateBodyModel(model);
        model.position.x -= rawCal.torsoCx;
        model.position.z -= rawCal.torsoCz;
        model.updateMatrixWorld(true);

        const finalCal = calibrateBodyModel(model);
        calRef.current = finalCal;
        pedestal.position.set(finalCal.torsoCx, -0.015, finalCal.torsoCz);

        setLoading(false);
      },
      undefined,
      (err) => {
        if (disposed) return;
        console.error('GLB load error:', err);
        setError('Could not load 3D mannequin model.');
        setLoading(false);
      }
    );

    let rafId = 0;
    const tempVec = new THREE.Vector3();
    let frameTick = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);

      // Update projected 2D screen coordinates for 3D landmark labels (~15fps)
      frameTick++;
      if (frameTick % 4 === 0 && activeBuiltRef.current && container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const nextLabels: ScreenLabel[] = activeBuiltRef.current.landmarks.map((lm) => {
          tempVec.copy(lm.position).project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const visible = tempVec.z < 1 && x >= 10 && x <= w - 10 && y >= 10 && y <= h - 46;
          return { label: lm.label, x, y, visible };
        });
        setLabels(nextLabels);
      }
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [bodyForm]);

  // Smoothly re-position camera for Front / Side / Back & zone focus
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const targetY =
      measurement.zone === 'neck' || measurement.zone === 'shoulders'
        ? 1.32
        : measurement.zone === 'legs'
        ? 0.58
        : 0.94;
    const dist = measurement.zone === 'neck' ? 2.1 : 3.05;

    ctrl.target.set(0, targetY, 0);
    if (measurement.id === 'full_sleeve_length' && viewAngle === 'side') {
      cam.position.set(1.8, targetY + 0.2, 2.35);
    } else if (viewAngle === 'front') {
      cam.position.set(0, targetY + 0.08, dist);
    } else if (viewAngle === 'side') {
      cam.position.set(dist, targetY + 0.08, 0);
    } else if (viewAngle === 'back') {
      cam.position.set(0, targetY + 0.08, -dist);
    }
    ctrl.update();
  }, [viewAngle, measurement.zone, measurement.id]);

  // Build & animate 3D measuring tape + landmark spheres
  useEffect(() => {
    const group = tapeGroupRef.current;
    const model = modelRef.current;
    const cal = calRef.current;
    if (!group || !model || !cal || loading) return;

    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      child.geometry?.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material?.dispose();
      }
      group.remove(child);
    }

    const cacheKey = `${bodyForm}:${measurement.id}`;
    let built = builtCacheRef.current.get(cacheKey);
    if (!built) {
      built = buildMeasurement3D(measurement, model, cal);
      builtCacheRef.current.set(cacheKey, built);
    }
    activeBuiltRef.current = built;

    // 1. Animate tape curve up to progress
    const totalSamples = 72;
    const allPts = built.curve.getPoints(totalSamples);
    const activeCount = Math.max(2, Math.round(Math.max(0.03, progress) * allPts.length));
    const slicePts = allPts.slice(0, activeCount);

    if (slicePts.length >= 2) {
      const partialCurve = new THREE.CatmullRomCurve3(slicePts, false);
      const tapeGeom = new THREE.TubeGeometry(partialCurve, Math.max(8, activeCount), 0.013, 10, false);
      const tapeMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        roughness: 0.35,
      });
      group.add(new THREE.Mesh(tapeGeom, tapeMat));

      // Hash marks along the tape every 4 points
      const tickGeom = new THREE.SphereGeometry(0.0125, 6, 6);
      const tickMat = new THREE.MeshBasicMaterial({ color: 0x1c1917 });
      for (let i = 2; i < slicePts.length - 1; i += 4) {
        const tick = new THREE.Mesh(tickGeom, tickMat);
        tick.position.copy(slicePts[i]);
        tick.scale.set(0.55, 0.55, 0.55);
        group.add(tick);
      }

      // Traveling terracotta arrow tip at leading edge
      const endPt = slicePts[slicePts.length - 1];
      const prevPt = slicePts[slicePts.length - 2];
      const dir = endPt.clone().sub(prevPt).normalize();
      const coneGeom = new THREE.ConeGeometry(0.022, 0.055, 12);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0xc25e3e,
        emissive: 0xc25e3e,
        emissiveIntensity: 0.25,
      });
      const cone = new THREE.Mesh(coneGeom, coneMat);
      cone.position.copy(endPt);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(cone);
    }

    // 2. Sage Chalk 3D Landmark Spheres
    const pinGeom = new THREE.SphereGeometry(0.019, 14, 14);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      emissive: 0x0f766e,
      emissiveIntensity: 0.4,
    });
    built.landmarks.forEach((lm) => {
      const pin = new THREE.Mesh(pinGeom, pinMat);
      pin.position.copy(lm.position);
      group.add(pin);
    });
  }, [bodyForm, measurement, progress, loading]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D Landmark Labels */}
      {!loading &&
        labels.map((l, idx) =>
          l.visible ? (
            <div
              key={l.label}
              style={{
                left: `${l.x}px`,
                top: `${l.y}px`,
                transform: `translate(10px, ${idx % 2 === 0 ? '-95%' : '15%'})`,
              }}
              className="pointer-events-none absolute z-10 whitespace-nowrap rounded-md bg-[#1C1917]/90 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm"
            >
              {l.label}
            </div>
          ) : null
        )}

      {!loading && !error && (
        <div className="pointer-events-none absolute right-2.5 top-2.5 rounded-full border border-[#E7E2DA] bg-[#FAF8F5]/90 px-2.5 py-0.5 text-[10px] font-medium text-[#57534E]">
          Drag to rotate 360° · Scroll to zoom
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FAF8F5]/85 text-xs font-semibold text-[#57534E]">
          Calibrating 3D Mannequin...
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#FAF8F5] p-4 text-center text-xs text-red-600">
          {error}
        </div>
      )}
    </div>
  );
};
