import * as THREE from 'three';
import type { CutShape } from '../../data/maison-reference';

/**
 * Helper to push a triangle with explicit outward winding and recompute flat normals.
 */
function addTri(
  positions: number[],
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number]
) {
  positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
}

function finalizeFacetGeometry(positions: number[]): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an accurate faceted Round Brilliant diamond (table, star/bezel crown facets,
 * girdle, and pavilion facets converging cleanly at the culet).
 */
export function buildRoundBrilliantGeometry(radius = 0.38): THREE.BufferGeometry {
  const segments = 16;
  const tableR = radius * 0.56;
  const crownH = radius * 0.34;
  const girdleTop = radius * 0.035;
  const girdleBot = -radius * 0.035;
  const pavilionD = -radius * 0.88;

  const positions: number[] = [];
  const topCenter: [number, number, number] = [0, crownH, 0];
  const culet: [number, number, number] = [0, pavilionD, 0];

  const ring = (r: number, y: number, offset = 0): [number, number, number][] =>
    Array.from({ length: segments }, (_, i) => {
      const a = (i / segments) * Math.PI * 2 + offset;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });

  const tableRing = ring(tableR, crownH);
  const crownMidRing = ring(radius * 0.82, crownH * 0.52, Math.PI / segments);
  const girdleTopRing = ring(radius, girdleTop);
  const girdleBotRing = ring(radius, girdleBot);
  const pavMidRing = ring(radius * 0.54, pavilionD * 0.48, Math.PI / segments);

  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments;

    // Flat table fan
    addTri(positions, topCenter, tableRing[next], tableRing[i]);

    // Upper crown star & kite facets
    addTri(positions, tableRing[i], tableRing[next], crownMidRing[i]);
    addTri(positions, tableRing[i], crownMidRing[i], girdleTopRing[i]);
    addTri(positions, crownMidRing[i], tableRing[next], girdleTopRing[next]);
    addTri(positions, crownMidRing[i], girdleTopRing[next], girdleTopRing[i]);

    // Girdle bevel
    addTri(positions, girdleTopRing[i], girdleTopRing[next], girdleBotRing[next]);
    addTri(positions, girdleTopRing[i], girdleBotRing[next], girdleBotRing[i]);

    // Pavilion upper & lower main facets
    addTri(positions, girdleBotRing[i], girdleBotRing[next], pavMidRing[i]);
    addTri(positions, girdleBotRing[i], pavMidRing[i], culet);
    addTri(positions, pavMidRing[i], girdleBotRing[next], culet);
  }

  return finalizeFacetGeometry(positions);
}

/**
 * Generates an architectural step-cut Emerald / Rectangular octagon gemstone.
 */
export function buildEmeraldCutGeometry(radius = 0.36): THREE.BufferGeometry {
  const makeOctagon = (sx: number, sz: number, y: number, chamfer = 0.24): [number, number, number][] => {
    const cX = sx * (1 - chamfer);
    const cZ = sz * (1 - chamfer);
    return [
      [cX, y, sz],
      [sx, y, cZ],
      [sx, y, -cZ],
      [cX, y, -sz],
      [-cX, y, -sz],
      [-sx, y, -cZ],
      [-sx, y, cZ],
      [-cX, y, sz],
    ];
  };

  const rx = radius * 0.88;
  const rz = radius * 1.18;

  const layers = [
    makeOctagon(rx * 0.62, rz * 0.68, radius * 0.36, 0.22), // Table
    makeOctagon(rx * 0.82, rz * 0.86, radius * 0.2, 0.24),  // Crown step 1
    makeOctagon(rx, rz, radius * 0.04, 0.25),               // Girdle top
    makeOctagon(rx, rz, -radius * 0.04, 0.25),              // Girdle bottom
    makeOctagon(rx * 0.72, rz * 0.78, -radius * 0.34, 0.24),// Pavilion step 1
    makeOctagon(rx * 0.42, rz * 0.48, -radius * 0.62, 0.24),// Pavilion step 2
  ];

  const topCenter: [number, number, number] = [0, radius * 0.36, 0];
  const keelFront: [number, number, number] = [0, -radius * 0.82, rz * 0.2];
  const keelBack: [number, number, number] = [0, -radius * 0.82, -rz * 0.2];
  const positions: number[] = [];

  // Table
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    addTri(positions, topCenter, layers[0][next], layers[0][i]);
  }

  // Step rings
  for (let l = 0; l < layers.length - 1; l++) {
    const a = layers[l];
    const b = layers[l + 1];
    for (let i = 0; i < 8; i++) {
      const next = (i + 1) % 8;
      addTri(positions, a[i], a[next], b[next]);
      addTri(positions, a[i], b[next], b[i]);
    }
  }

  // Keel line closure
  const last = layers[layers.length - 1];
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    const midZ = (last[i][2] + last[next][2]) * 0.5;
    const target = midZ >= 0 ? keelFront : keelBack;
    addTri(positions, last[i], last[next], target);
  }
  addTri(positions, last[1], last[2], keelBack);
  addTri(positions, last[1], keelBack, keelFront);
  addTri(positions, last[5], last[6], keelFront);
  addTri(positions, last[5], keelFront, keelBack);

  return finalizeFacetGeometry(positions);
}

/**
 * Generates a sculpted Pear Teardrop brilliant gemstone.
 */
export function buildPearGeometry(radius = 0.37): THREE.BufferGeometry {
  const segments = 18;
  const pearPoint = (scale: number, y: number, i: number, offset = 0): [number, number, number] => {
    const t = (i / segments) * Math.PI * 2 + offset;
    // Asymmetric teardrop contour along Z
    const sinT = Math.sin(t);
    const cosT = Math.cos(t);
    const taper = 1 - 0.38 * sinT;
    const x = cosT * radius * 0.86 * scale * taper;
    const z = (sinT * 1.24 + (sinT > 0 ? Math.pow(sinT, 2) * 0.22 : 0)) * radius * scale;
    return [x, y, z];
  };

  const positions: number[] = [];
  const topCenter: [number, number, number] = [0, radius * 0.34, -radius * 0.08];
  const culet: [number, number, number] = [0, -radius * 0.84, -radius * 0.08];

  const tableRing = Array.from({ length: segments }, (_, i) => pearPoint(0.56, radius * 0.34, i));
  const crownMid = Array.from({ length: segments }, (_, i) => pearPoint(0.82, radius * 0.18, i, Math.PI / segments));
  const girdleTop = Array.from({ length: segments }, (_, i) => pearPoint(1.0, radius * 0.035, i));
  const girdleBot = Array.from({ length: segments }, (_, i) => pearPoint(1.0, -radius * 0.035, i));
  const pavMid = Array.from({ length: segments }, (_, i) => pearPoint(0.56, -radius * 0.42, i, Math.PI / segments));

  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments;
    addTri(positions, topCenter, tableRing[next], tableRing[i]);
    addTri(positions, tableRing[i], tableRing[next], crownMid[i]);
    addTri(positions, tableRing[i], crownMid[i], girdleTop[i]);
    addTri(positions, crownMid[i], tableRing[next], girdleTop[next]);
    addTri(positions, crownMid[i], girdleTop[next], girdleTop[i]);
    addTri(positions, girdleTop[i], girdleTop[next], girdleBot[next]);
    addTri(positions, girdleTop[i], girdleBot[next], girdleBot[i]);
    addTri(positions, girdleBot[i], girdleBot[next], pavMid[i]);
    addTri(positions, girdleBot[i], pavMid[i], culet);
    addTri(positions, pavMid[i], girdleBot[next], culet);
  }

  return finalizeFacetGeometry(positions);
}

/**
 * Generates an Antique Cushion-cut square gemstone with soft pillowed corners.
 */
export function buildCushionGeometry(radius = 0.36): THREE.BufferGeometry {
  const geo = buildRoundBrilliantGeometry(radius * 1.04);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    // Superellipse push toward soft cushion corners
    const cosA = Math.abs(Math.cos(angle));
    const sinA = Math.abs(Math.sin(angle));
    const superFactor = Math.pow(Math.pow(cosA, 3.2) + Math.pow(sinA, 3.2), -1 / 3.2);
    const blend = 0.58 + 0.42 * superFactor;
    pos.setX(i, (x / (r || 1)) * r * blend);
    pos.setZ(i, (z / (r || 1)) * r * blend);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildGemstoneGeometry(shape: CutShape, radius = 0.38): THREE.BufferGeometry {
  switch (shape) {
    case 'emerald-cut': {
      return buildEmeraldCutGeometry(radius);
    }
    case 'oval': {
      const geo = buildRoundBrilliantGeometry(radius);
      geo.scale(0.84, 1.0, 1.24);
      geo.computeVertexNormals();
      return geo;
    }
    case 'pear': {
      return buildPearGeometry(radius);
    }
    case 'cushion': {
      return buildCushionGeometry(radius);
    }
    case 'round':
    default: {
      return buildRoundBrilliantGeometry(radius);
    }
  }
}

/**
 * Generates a comfort-fit ring shank profile (D-shape or knife-edge outer ridge)
 * using LatheGeometry rotated cleanly so the ring stands upright in the XY plane.
 */
export function buildRingShankGeometry(
  innerRadius: number,
  width: number,
  thickness: number,
  knifeEdge = false
): THREE.BufferGeometry {
  const halfW = width * 0.5;
  const pts: THREE.Vector2[] = [];

  if (knifeEdge) {
    pts.push(new THREE.Vector2(innerRadius, -halfW * 0.78));
    pts.push(new THREE.Vector2(innerRadius + thickness * 0.14, -halfW));
    pts.push(new THREE.Vector2(innerRadius + thickness * 0.62, -halfW * 0.42));
    pts.push(new THREE.Vector2(innerRadius + thickness * 1.12, 0));
    pts.push(new THREE.Vector2(innerRadius + thickness * 0.62, halfW * 0.42));
    pts.push(new THREE.Vector2(innerRadius + thickness * 0.14, halfW));
    pts.push(new THREE.Vector2(innerRadius, halfW * 0.78));
    pts.push(new THREE.Vector2(innerRadius, -halfW * 0.78));
  } else {
    const profileSteps = 16;
    for (let i = 0; i <= profileSteps; i++) {
      const t = (i / profileSteps) * Math.PI * 2;
      // Slightly flatter inner comfort arc, fuller rounded outer dome
      const xOff = Math.cos(t);
      const r =
        innerRadius +
        thickness * 0.5 +
        (xOff >= 0 ? xOff * thickness * 0.54 : xOff * thickness * 0.46);
      const y = Math.sin(t) * halfW;
      pts.push(new THREE.Vector2(r, y));
    }
  }

  const lathe = new THREE.LatheGeometry(pts, 96);
  // Orient so ring sits vertically standing upright facing viewer
  lathe.rotateX(Math.PI / 2);
  // Hide the lathe phi=0 seam inside the top stone basket (12 o'clock)
  lathe.rotateZ(Math.PI / 2);
  lathe.computeVertexNormals();

  // Weld normal vectors along the phi=0 and phi=2*PI seam columns for silky smooth reflections
  const normals = lathe.attributes.normal as THREE.BufferAttribute;
  const rows = pts.length;
  const lastOffset = 96 * rows;
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();
  for (let i = 0; i < rows; i++) {
    n0.fromBufferAttribute(normals, i);
    n1.fromBufferAttribute(normals, lastOffset + i);
    n0.add(n1).normalize();
    normals.setXYZ(i, n0.x, n0.y, n0.z);
    normals.setXYZ(lastOffset + i, n0.x, n0.y, n0.z);
  }
  normals.needsUpdate = true;

  return lathe;
}
