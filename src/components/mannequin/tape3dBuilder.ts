import * as THREE from 'three';
import type { MeasurementDefinition } from '../../core/types';

export interface BodyCalibration {
  torsoCx: number;
  torsoCz: number;
  neckY: number;
  shoulderY: number;
  bustY: number;
  underbustY: number;
  highWaistY: number;
  waistY: number;
  lowerWaistY: number;
  highHipY: number;
  hipY: number;
  crotchY: number;
  thighY: number;
  kneeY: number;
  ankleY: number;
  torsoHalfW: number;
  shoulderHalfW: number;
  leftLegCx: number;
  leftLegCz: number;
  armShoulder: THREE.Vector3;
  armBicep: THREE.Vector3;
  armElbow: THREE.Vector3;
  armWrist: THREE.Vector3;
}

export interface Landmark3D {
  position: THREE.Vector3;
  label: string;
}

export interface BuiltTape3D {
  curve: THREE.CatmullRomCurve3;
  closed: boolean;
  landmarks: Landmark3D[];
}

const ray = new THREE.Raycaster();

function castSingle(
  model: THREE.Object3D,
  origin: THREE.Vector3,
  dir: THREE.Vector3
): THREE.Intersection | null {
  ray.set(origin, dir.clone().normalize());
  const hits = ray.intersectObject(model, true);
  return hits.length > 0 ? hits[0] : null;
}

/**
 * Dynamically inspects the normalized (0..1.8m) GLB mesh so measurements
 * align accurately on both female.glb and male.glb (even with scale bars).
 */
export function calibrateBodyModel(model: THREE.Object3D): BodyCalibration {
  // 1. Find waist torso center (scan central x in [-0.32, 0.32] at y=1.08, clustering to avoid arms)
  const waistSamples: Array<{ x: number; z: number }> = [];
  for (let x = -0.28; x <= 0.28; x += 0.025) {
    const f = castSingle(model, new THREE.Vector3(x, 1.08, 1.5), new THREE.Vector3(0, 0, -1));
    const b = castSingle(model, new THREE.Vector3(x, 1.08, -1.5), new THREE.Vector3(0, 0, 1));
    if (f && b) {
      waistSamples.push({ x: f.point.x, z: (f.point.z + b.point.z) / 2 });
    }
  }

  // Split into contiguous X-clusters (gap > 0.055 separates arms from torso)
  const clusters: Array<Array<{ x: number; z: number }>> = [];
  for (const s of waistSamples) {
    const lastCluster = clusters[clusters.length - 1];
    if (!lastCluster || s.x - lastCluster[lastCluster.length - 1].x > 0.055) {
      clusters.push([s]);
    } else {
      lastCluster.push(s);
    }
  }
  const torsoCluster =
    clusters.sort((a, b) => b.length - a.length)[0] ?? waistSamples;

  const torsoCx =
    torsoCluster.length > 0
      ? (torsoCluster[0].x + torsoCluster[torsoCluster.length - 1].x) / 2
      : 0;
  const torsoCz =
    torsoCluster.length > 0
      ? torsoCluster.reduce((a, b) => a + b.z, 0) / torsoCluster.length
      : 0;

  // 2. Measure torso half-width at chest/waist (y = 1.24)
  let torsoHalfW = 0.16;
  const rightHit = castSingle(
    model,
    new THREE.Vector3(torsoCx + 0.23, 1.18, torsoCz),
    new THREE.Vector3(-1, 0, 0)
  );
  if (rightHit && Math.abs(rightHit.point.x - torsoCx) < 0.22) {
    torsoHalfW = Math.max(0.12, Math.abs(rightHit.point.x - torsoCx));
  }

  // 3. Find neck depth minimum along centerline between y=1.42 and y=1.60
  let neckY = 1.49;
  let minZDepth = Infinity;
  for (let y = 1.42; y <= 1.60; y += 0.02) {
    const f = castSingle(model, new THREE.Vector3(torsoCx, y, 1.5), new THREE.Vector3(0, 0, -1));
    const b = castSingle(model, new THREE.Vector3(torsoCx, y, -1.5), new THREE.Vector3(0, 0, 1));
    if (f && b) {
      const depth = f.point.z - b.point.z;
      if (depth < minZDepth) {
        minZDepth = depth;
        neckY = y;
      }
    }
  }

  // 4. Find crotch height along centerline (scan y = 0.72 .. 0.98)
  let crotchY = 0.82;
  for (let y = 0.72; y <= 0.98; y += 0.02) {
    const h = castSingle(model, new THREE.Vector3(torsoCx, y, 1.5), new THREE.Vector3(0, 0, -1));
    if (h) {
      crotchY = y;
      break;
    }
  }

  const shoulderY = neckY - 0.06;
  const bustY = neckY - 0.22;
  const underbustY = bustY - 0.07;
  const waistY = (bustY + crotchY) * 0.52;
  const highWaistY = waistY + 0.05;
  const lowerWaistY = waistY - 0.05;
  const hipY = crotchY + 0.08;
  const highHipY = (lowerWaistY + hipY) * 0.5;
  const thighY = crotchY - 0.06;
  const kneeY = crotchY * 0.58;
  const ankleY = 0.11;

  // 5. Find left leg X center at thighY
  let leftLegCx = torsoCx + 0.09;
  let leftLegCz = torsoCz;
  const legXs: number[] = [];
  const legZs: number[] = [];
  for (let x = torsoCx + 0.02; x <= torsoCx + 0.22; x += 0.02) {
    const f = castSingle(model, new THREE.Vector3(x, thighY, 1.5), new THREE.Vector3(0, 0, -1));
    const b = castSingle(model, new THREE.Vector3(x, thighY, -1.5), new THREE.Vector3(0, 0, 1));
    if (f && b) {
      legXs.push(f.point.x);
      legZs.push((f.point.z + b.point.z) / 2);
    }
  }
  if (legXs.length > 0) {
    leftLegCx = (legXs[0] + legXs[legXs.length - 1]) / 2;
    leftLegCz = legZs.reduce((a, b) => a + b, 0) / legZs.length;
  }

  // 6. Find A-pose arm points on +X side (client's left arm)
  const shoulderHalfW = torsoHalfW + 0.04;
  const armPoints: THREE.Vector3[] = [];
  for (let x = torsoCx + shoulderHalfW; x <= torsoCx + 0.72; x += 0.04) {
    // Raycast top-down from y = 1.55 to find upper arm silhouette
    const topHit = castSingle(
      model,
      new THREE.Vector3(x, 1.55, torsoCz),
      new THREE.Vector3(0, -1, 0)
    );
    if (topHit && topHit.point.y > 0.75 && topHit.point.y < 1.48) {
      // Find front-back center at this x, y
      const yProbe = topHit.point.y - 0.03;
      const f = castSingle(model, new THREE.Vector3(x, yProbe, 1.5), new THREE.Vector3(0, 0, -1));
      const b = castSingle(model, new THREE.Vector3(x, yProbe, -1.5), new THREE.Vector3(0, 0, 1));
      const zMid = f && b ? (f.point.z + b.point.z) / 2 : torsoCz;
      armPoints.push(new THREE.Vector3(x, yProbe, zMid));
    }
  }

  const armShoulder =
    armPoints[0] ?? new THREE.Vector3(torsoCx + shoulderHalfW, shoulderY, torsoCz);
  const armWrist =
    armPoints[Math.max(0, armPoints.length - 3)] ??
    new THREE.Vector3(torsoCx + 0.56, 0.96, torsoCz);
  const armBicep = armShoulder.clone().lerp(armWrist, 0.28);
  const armElbow = armShoulder.clone().lerp(armWrist, 0.52);

  return {
    torsoCx,
    torsoCz,
    neckY,
    shoulderY,
    bustY,
    underbustY,
    highWaistY,
    waistY,
    lowerWaistY,
    highHipY,
    hipY,
    crotchY,
    thighY,
    kneeY,
    ankleY,
    torsoHalfW,
    shoulderHalfW,
    leftLegCx,
    leftLegCz,
    armShoulder,
    armBicep,
    armElbow,
    armWrist,
  };
}

function withDoubleSide<T>(model: THREE.Object3D, fn: () => T): T {
  const saved: Array<{ mat: THREE.Material; side: THREE.Side }> = [];
  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        if (mat.side !== THREE.DoubleSide) {
          saved.push({ mat, side: mat.side });
          mat.side = THREE.DoubleSide;
        }
      });
    }
  });
  try {
    return fn();
  } finally {
    saved.forEach(({ mat, side }) => {
      mat.side = side;
    });
  }
}

function convexHullXZ(pts: THREE.Vector3[], center: THREE.Vector3, offset: number): THREE.Vector3[] {
  if (pts.length < 4) return pts;
  const y = pts[0].y;
  const sorted = [...pts].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.z - b.z));
  const cross = (o: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) =>
    (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x);

  const lower: THREE.Vector3[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: THREE.Vector3[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  const hull = lower.concat(upper);
  if (hull.length < 3) return pts;

  // Order starting from front (+Z, x ~ center.x) so tape animation starts at front center
  let startIdx = 0;
  let bestScore = -Infinity;
  hull.forEach((p, idx) => {
    const score = (p.z - center.z) - Math.abs(p.x - center.x) * 0.5;
    if (score > bestScore) {
      bestScore = score;
      startIdx = idx;
    }
  });
  const ordered = [...hull.slice(startIdx), ...hull.slice(0, startIdx)];
  return ordered.map((p) => {
    const out = new THREE.Vector3(p.x - center.x, 0, p.z - center.z).normalize();
    return new THREE.Vector3(p.x + out.x * offset, y, p.z + out.z * offset);
  });
}

function sampleRingPoints(
  model: THREE.Object3D,
  center: THREE.Vector3,
  _radius: number,
  segments = 56,
  maxHalfWidth?: number,
  offset = 0.016
): THREE.Vector3[] {
  return withDoubleSide(model, () => {
    const rawPts: THREE.Vector3[] = [];
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const outDir = new THREE.Vector3(Math.sin(theta), 0, Math.cos(theta));
      const origin = center.clone().addScaledVector(outDir, 0.48);
      ray.set(origin, outDir.clone().negate());
      const hits = ray.intersectObject(model, true);
      if (hits.length > 0) {
        // Pick outermost hit that belongs to the torso/limb (skipping arms outside maxHalfWidth)
        const chosen = maxHalfWidth
          ? hits.find(
              (h) =>
                Math.abs(h.point.x - center.x) <= maxHalfWidth &&
                h.point.distanceTo(center) < 0.35
            )
          : hits[0];
        if (chosen) {
          rawPts.push(chosen.point.clone());
        }
      }
    }
    return convexHullXZ(rawPts, center, offset);
  });
}

function projectSurfacePoint(
  model: THREE.Object3D,
  target: THREE.Vector3,
  fromDir: THREE.Vector3,
  offset = 0.016
): THREE.Vector3 {
  const origin = target.clone().addScaledVector(fromDir, 1.2);
  const hit = castSingle(model, origin, fromDir.clone().negate());
  if (hit) {
    return hit.point.clone().addScaledVector(fromDir, offset);
  }
  return target.clone();
}

function interpolateAndProject(
  model: THREE.Object3D,
  anchors: THREE.Vector3[],
  fromDir: THREE.Vector3,
  steps = 16,
  offset = 0.016
): THREE.Vector3[] {
  const rawCurve = new THREE.CatmullRomCurve3(anchors);
  const samples = rawCurve.getPoints(steps);
  return samples.map((p) => projectSurfacePoint(model, p, fromDir, offset));
}

export function buildMeasurement3D(
  m: MeasurementDefinition,
  model: THREE.Object3D,
  cal: BodyCalibration
): BuiltTape3D {
  const frontDir = new THREE.Vector3(0, 0, 1);
  const backDir = new THREE.Vector3(0, 0, -1);
  const sideDir = new THREE.Vector3(1, 0, 0);

  // Helper for torso circumference
  const makeTorsoRing = (y: number, maxHalfW: number, label: string): BuiltTape3D => {
    const center = new THREE.Vector3(cal.torsoCx, y, cal.torsoCz);
    const pts = sampleRingPoints(model, center, 0.38, 56, maxHalfW, 0.016);
    if (pts.length < 6) {
      // Safe fallback ellipse
      const fallback: THREE.Vector3[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        fallback.push(
          new THREE.Vector3(
            cal.torsoCx + Math.sin(a) * 0.16,
            y,
            cal.torsoCz + Math.cos(a) * 0.12
          )
        );
      }
      return {
        curve: new THREE.CatmullRomCurve3(fallback, true),
        closed: true,
        landmarks: [{ position: fallback[0], label }],
      };
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const frontPin = pts[0];
    return {
      curve,
      closed: true,
      landmarks: [{ position: frontPin, label }],
    };
  };

  switch (m.id) {
    case 'neck_circumference':
      return makeTorsoRing(cal.neckY, 0.11, 'Collarbone Base');
    case 'full_bust_chest':
      return makeTorsoRing(cal.bustY, cal.torsoHalfW + 0.075, 'Fullest Bust / Chest');
    case 'underbust':
      return makeTorsoRing(cal.underbustY, cal.torsoHalfW + 0.055, 'Underbust Ribcage');
    case 'high_waist':
      return makeTorsoRing(cal.highWaistY, cal.torsoHalfW + 0.02, 'High Waist');
    case 'natural_waist':
      return makeTorsoRing(cal.waistY, cal.torsoHalfW + 0.02, 'Natural Waist Crease');
    case 'lower_waist':
      return makeTorsoRing(cal.lowerWaistY, cal.torsoHalfW + 0.04, 'Trouser Waistband');
    case 'high_hip':
      return makeTorsoRing(cal.highHipY, cal.torsoHalfW + 0.06, 'High Hip');
    case 'full_hip_seat':
      return makeTorsoRing(cal.hipY, cal.torsoHalfW + 0.08, 'Fullest Hip / Seat');

    case 'thigh_circumference': {
      const center = new THREE.Vector3(cal.leftLegCx, cal.thighY, cal.leftLegCz);
      const pts = sampleRingPoints(model, center, 0.16, 28, 0.13, 0.008);
      const curve = new THREE.CatmullRomCurve3(pts.length >= 6 ? pts : [center], pts.length >= 6);
      return { curve, closed: true, landmarks: [{ position: pts[0] ?? center, label: 'Upper Thigh' }] };
    }
    case 'knee_circumference': {
      const center = new THREE.Vector3(cal.leftLegCx, cal.kneeY, cal.leftLegCz);
      const pts = sampleRingPoints(model, center, 0.14, 24, 0.11, 0.008);
      const curve = new THREE.CatmullRomCurve3(pts.length >= 6 ? pts : [center], pts.length >= 6);
      return { curve, closed: true, landmarks: [{ position: pts[0] ?? center, label: 'Kneecap Center' }] };
    }
    case 'ankle_hem_circumference': {
      const center = new THREE.Vector3(cal.leftLegCx, cal.ankleY, cal.leftLegCz);
      const pts = sampleRingPoints(model, center, 0.12, 24, 0.09, 0.008);
      const curve = new THREE.CatmullRomCurve3(pts.length >= 6 ? pts : [center], pts.length >= 6);
      return { curve, closed: true, landmarks: [{ position: pts[0] ?? center, label: 'Ankle Bone' }] };
    }

    case 'bicep_circumference':
    case 'wrist_circumference': {
      const c = m.id === 'bicep_circumference' ? cal.armBicep : cal.armWrist;
      const r = m.id === 'bicep_circumference' ? 0.068 : 0.045;
      const axis = cal.armWrist.clone().sub(cal.armShoulder).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const basis1 = new THREE.Vector3().crossVectors(axis, up).normalize();
      const basis2 = new THREE.Vector3().crossVectors(axis, basis1).normalize();
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 24; i++) {
        const theta = (i / 24) * Math.PI * 2;
        const radial = basis1
          .clone()
          .multiplyScalar(Math.cos(theta))
          .addScaledVector(basis2, Math.sin(theta));
        const origin = c.clone().addScaledVector(radial, 0.14);
        const hit = castSingle(model, origin, radial.clone().negate());
        if (hit && hit.point.distanceTo(c) < 0.1) {
          pts.push(hit.point.clone().addScaledVector(radial, 0.007));
        } else {
          pts.push(c.clone().addScaledVector(radial, r));
        }
      }
      return {
        curve: new THREE.CatmullRomCurve3(pts, true),
        closed: true,
        landmarks: [{ position: pts[0], label: m.id === 'bicep_circumference' ? 'Mid-Bicep' : 'Wrist Bone' }],
      };
    }

    case 'armhole_scye_depth': {
      const top = cal.armShoulder.clone().add(new THREE.Vector3(-0.02, 0.04, 0));
      const front = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW - 0.01, cal.bustY + 0.04, cal.torsoCz + 0.08);
      const under = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW + 0.01, cal.bustY - 0.01, cal.torsoCz);
      const back = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW - 0.01, cal.bustY + 0.04, cal.torsoCz - 0.08);
      const pts = [top, front, under, back];
      return {
        curve: new THREE.CatmullRomCurve3(pts, true),
        closed: true,
        landmarks: [
          { position: top, label: 'Shoulder Tip' },
          { position: under, label: 'Underarm Base' },
        ],
      };
    }

    case 'shoulder_width': {
      const left = new THREE.Vector3(cal.torsoCx - cal.shoulderHalfW, cal.shoulderY, cal.torsoCz - 0.02);
      const mid = new THREE.Vector3(cal.torsoCx, cal.neckY - 0.01, cal.torsoCz - 0.05);
      const right = new THREE.Vector3(cal.torsoCx + cal.shoulderHalfW, cal.shoulderY, cal.torsoCz - 0.02);
      const pts = interpolateAndProject(model, [left, mid, right], backDir, 14);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Left Acromion' },
          { position: pts[Math.floor(pts.length / 2)], label: 'C7 Bone' },
          { position: pts[pts.length - 1], label: 'Right Acromion' },
        ],
      };
    }

    case 'shoulder_slope': {
      const hps = new THREE.Vector3(cal.torsoCx + 0.06, cal.neckY - 0.01, cal.torsoCz);
      const tip = new THREE.Vector3(cal.torsoCx + cal.shoulderHalfW, cal.shoulderY, cal.torsoCz);
      const pts = interpolateAndProject(model, [hps, tip], new THREE.Vector3(0, 1, 0.2).normalize(), 10);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'High Point Shoulder' },
          { position: pts[pts.length - 1], label: 'Shoulder Tip' },
        ],
      };
    }

    case 'across_chest': {
      const l = new THREE.Vector3(cal.torsoCx - cal.torsoHalfW + 0.02, cal.bustY + 0.06, cal.torsoCz);
      const r = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW - 0.02, cal.bustY + 0.06, cal.torsoCz);
      const pts = interpolateAndProject(model, [l, r], frontDir, 12);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Left Armscye' },
          { position: pts[pts.length - 1], label: 'Right Armscye' },
        ],
      };
    }

    case 'across_back': {
      const l = new THREE.Vector3(cal.torsoCx - cal.torsoHalfW + 0.02, cal.bustY + 0.05, cal.torsoCz);
      const r = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW - 0.02, cal.bustY + 0.05, cal.torsoCz);
      const pts = interpolateAndProject(model, [l, r], backDir, 12);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Left Back Crease' },
          { position: pts[pts.length - 1], label: 'Right Back Crease' },
        ],
      };
    }

    case 'front_waist_length': {
      const start = new THREE.Vector3(cal.torsoCx + 0.065, cal.neckY - 0.01, cal.torsoCz);
      const bust = new THREE.Vector3(cal.torsoCx + 0.065, cal.bustY, cal.torsoCz);
      const end = new THREE.Vector3(cal.torsoCx + 0.06, cal.waistY, cal.torsoCz);
      const pts = interpolateAndProject(model, [start, bust, end], frontDir, 16);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'HPS' },
          { position: pts[Math.floor(pts.length / 2)], label: 'Over Bust' },
          { position: pts[pts.length - 1], label: 'Natural Waist' },
        ],
      };
    }

    case 'back_waist_length': {
      const start = new THREE.Vector3(cal.torsoCx, cal.neckY - 0.01, cal.torsoCz);
      const end = new THREE.Vector3(cal.torsoCx, cal.waistY, cal.torsoCz);
      const pts = interpolateAndProject(model, [start, end], backDir, 16);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'C7 Neck Bone' },
          { position: pts[pts.length - 1], label: 'Natural Waist' },
        ],
      };
    }

    case 'bust_point_to_bust_point': {
      const l = new THREE.Vector3(cal.torsoCx - 0.085, cal.bustY, cal.torsoCz);
      const r = new THREE.Vector3(cal.torsoCx + 0.085, cal.bustY, cal.torsoCz);
      const pts = interpolateAndProject(model, [l, r], frontDir, 10);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Left Apex' },
          { position: pts[pts.length - 1], label: 'Right Apex' },
        ],
      };
    }

    case 'shoulder_to_bust_point': {
      const hps = new THREE.Vector3(cal.torsoCx + 0.06, cal.neckY - 0.01, cal.torsoCz);
      const apex = new THREE.Vector3(cal.torsoCx + 0.085, cal.bustY, cal.torsoCz);
      const pts = interpolateAndProject(model, [hps, apex], frontDir, 12);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'HPS' },
          { position: pts[pts.length - 1], label: 'Bust Apex' },
        ],
      };
    }

    case 'waist_to_hip_depth': {
      const w = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW, cal.waistY, cal.torsoCz);
      const h = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW + 0.02, cal.hipY, cal.torsoCz);
      const pts = interpolateAndProject(model, [w, h], sideDir, 10);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Waist' },
          { position: pts[pts.length - 1], label: 'Full Hip' },
        ],
      };
    }

    case 'full_sleeve_length': {
      const pts = interpolateAndProject(
        model,
        [cal.armShoulder, cal.armElbow, cal.armWrist],
        new THREE.Vector3(0, 0.7, 0.7).normalize(),
        18,
        0.012
      );
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Shoulder Bone' },
          { position: pts[Math.floor(pts.length / 2)], label: 'Elbow' },
          { position: pts[pts.length - 1], label: 'Wrist Bone' },
        ],
      };
    }

    case 'outseam': {
      const top = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW + 0.01, cal.lowerWaistY, cal.torsoCz);
      const hip = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW + 0.03, cal.hipY, cal.torsoCz);
      const ankle = new THREE.Vector3(cal.leftLegCx + 0.06, cal.ankleY, cal.leftLegCz);
      const pts = interpolateAndProject(model, [top, hip, ankle], sideDir, 18);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Waistband' },
          { position: pts[pts.length - 1], label: 'Ankle / Hem' },
        ],
      };
    }

    case 'inseam': {
      const top = new THREE.Vector3(cal.torsoCx + 0.03, cal.crotchY - 0.01, cal.leftLegCz + 0.02);
      const ankle = new THREE.Vector3(cal.leftLegCx - 0.03, cal.ankleY, cal.leftLegCz + 0.02);
      const pts = interpolateAndProject(model, [top, ankle], frontDir, 16);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Crotch Point' },
          { position: pts[pts.length - 1], label: 'Ankle Bone' },
        ],
      };
    }

    case 'crotch_depth': {
      const w = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW, cal.waistY, cal.torsoCz);
      const seat = new THREE.Vector3(cal.torsoCx + cal.torsoHalfW + 0.02, cal.crotchY, cal.torsoCz);
      const pts = interpolateAndProject(model, [w, seat], sideDir, 10);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'Waist' },
          { position: pts[pts.length - 1], label: 'Chair Seat Level' },
        ],
      };
    }

    case 'full_garment_length':
    default: {
      const hps = new THREE.Vector3(cal.torsoCx + 0.065, cal.neckY - 0.01, cal.torsoCz);
      const bust = new THREE.Vector3(cal.torsoCx + 0.07, cal.bustY, cal.torsoCz);
      const hem = new THREE.Vector3(cal.leftLegCx, cal.ankleY + 0.04, cal.leftLegCz);
      const pts = interpolateAndProject(model, [hps, bust, hem], frontDir, 20);
      return {
        curve: new THREE.CatmullRomCurve3(pts),
        closed: false,
        landmarks: [
          { position: pts[0], label: 'HPS' },
          { position: pts[pts.length - 1], label: 'Desired Hem' },
        ],
      };
    }
  }
}
