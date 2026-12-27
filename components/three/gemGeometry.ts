import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import type { Shape } from "../../data/products";

const emeraldCorners = [[1, .57], [.73, .82], [-.73, .82], [-1, .57], [-1, -.57], [-.73, -.82], [.73, -.82], [1, -.57]];
export const outlineSegments = (shape: Shape) => shape === "Emerald" ? emeraldCorners.length : 16;

export function gemOutline(shape: Shape, index: number): number[] {
  if (shape === "Emerald") return emeraldCorners[Math.floor(index) % emeraldCorners.length];
  const angle = index * 2 * Math.PI / outlineSegments(shape);
  const x = Math.cos(angle), z = Math.sin(angle);
  if (shape === "Cushion") {
    const power = 3.2;
    const factor = (Math.abs(x) ** power + Math.abs(z) ** power) ** (-1 / power);
    return [x * factor, z * factor];
  }
  if (shape === "Oval") return [x, z * .73];
  if (shape === "Pear") return [x * 1.13, z * .79 * (1 - x * .39)];
  return [x, z];
}

export function gemGeometry(shape: Shape) {
  const count = outlineSegments(shape);
  const levels = [
    { scale: .62, y: .29 }, { scale: .83, y: .2 }, { scale: 1, y: .055 },
    { scale: .98, y: -.015 }, { scale: .49, y: -.32 },
  ];
  const vertices: Vector3[] = [];
  levels.forEach(({ scale, y }, level) => {
    for (let index = 0; index < count; index++) {
      const [x, z] = gemOutline(shape, index + (level === 1 || level === 4 ? .5 : 0));
      vertices.push(new Vector3(x * scale, y, z * scale));
    }
  });
  const positions: number[] = [];
  const face = (a: Vector3, b: Vector3, c: Vector3) => {
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    const middle = a.clone().add(b).add(c);
    const points = normal.dot(middle) > 0 ? [a, b, c] : [a, c, b];
    for (const point of points) positions.push(point.x, point.y, point.z);
  };
  for (let index = 0; index < count; index++) {
    const next = (index + 1) % count;
    face(new Vector3(0, .29, 0), vertices[index], vertices[next]);
    for (let layer = 0; layer < levels.length - 1; layer++) {
      const offset = layer * count;
      face(vertices[offset + index], vertices[offset + next], vertices[offset + count + index]);
      face(vertices[offset + next], vertices[offset + count + next], vertices[offset + count + index]);
    }
    const bottom = (levels.length - 1) * count;
    face(vertices[bottom + index], vertices[bottom + next], new Vector3(0, -.56, 0));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(Array.from({ length: positions.length / 3 }, (_, index) => index));
  geometry.computeVertexNormals();
  return geometry;
}
