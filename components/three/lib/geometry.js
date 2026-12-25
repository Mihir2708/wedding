/** Procedural geometry shared by the frames, mandalas and palace. */
import {
  BufferGeometry,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Path,
  Shape,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";

/**
 * Outline of a multifoil (cusped) palace arch, from the left springing point,
 * over the top, to the right one. The origin is midway between them.
 */
export function cuspedArch({ width, rise, foils = 9, depth = 0.3, detail = 9 }) {
  const a = width / 2;
  const offset = a * 0.42; // moves the arc centres apart, giving a pointed crown
  const natural = Math.sqrt(a * a + 2 * a * offset);
  const lift = rise / natural;
  const radius = a + offset;
  const crown = Math.atan2(natural, offset);

  /* t runs 0 → 1 from the left springing to the crown, 1 → 2 down the right. */
  const base = (t) => {
    const right = t > 1;
    const angle = (right ? 2 - t : t) * crown;
    const x = offset - radius * Math.cos(angle);
    return new Vector2(right ? -x : x, radius * Math.sin(angle) * lift);
  };

  const points = [];
  for (let i = 0; i < foils; i++) {
    const t0 = (i * 2) / foils;
    const t1 = ((i + 1) * 2) / foils;
    const from = base(t0);
    const to = base(t1);
    const chord = from.distanceTo(to);
    const isCrown = i === (foils - 1) / 2;
    for (let j = i === 0 ? 0 : 1; j <= detail; j++) {
      const s = j / detail;
      const spot = isCrown ? base(t0 + (t1 - t0) * s) : from.clone().lerp(to, s);
      if (!isCrown) {
        const bulge = Math.pow(Math.sin(Math.PI * s), 0.75) * chord * depth;
        spot.x += (-(to.y - from.y) / chord) * bulge;
        spot.y += ((to.x - from.x) / chord) * bulge;
      }
      points.push(spot);
    }
  }
  return points;
}

/** Full doorway outline: legs `leg` tall below a cusped arch. */
export function doorway({ leg, ...arch }) {
  const crown = cuspedArch(arch);
  const a = arch.width / 2;
  return [new Vector2(-a, -leg), ...crown, new Vector2(a, -leg)];
}

export const shift = (points, x, y) => points.map((p) => new Vector2(p.x + x, p.y + y));

export function roundedRect(width, height, radius) {
  const x = width / 2;
  const y = height / 2;
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  return shape;
}

export const pathFrom = (points) => new Path(points);
export const shapeFrom = (points) => new Shape(points);

/** Extrudes a shape and maps its front face to the unit square of its bounds. */
export function extrudeMapped(shape, { depth, bevel = 0.03, bounds, segments = 2, curve = 10 }) {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: segments,
    curveSegments: curve,
  });
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(
      i,
      (position.getX(i) - bounds.x) / bounds.width,
      (position.getY(i) - bounds.y) / bounds.height,
    );
  }
  return geometry;
}

/** Smooth moulding that follows an outline. */
export function moulding(points, radius, { closed = false, z = 0, sides = 8, steps } = {}) {
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(p.x, p.y, z)),
    closed,
    "catmullrom",
    0.15,
  );
  return new TubeGeometry(curve, steps ?? points.length * 2, radius, sides, closed);
}

/** Positions at even spacing along an outline, for beads and pearls. */
export function spaced(points, gap) {
  const result = [];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    const length = from.distanceTo(to);
    let at = carry;
    while (at <= length) {
      result.push(from.clone().lerp(to, at / length));
      at += gap;
    }
    carry = at - length;
  }
  return result;
}

export function insideOutline(point, outline) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i];
    const b = outline[j];
    if (a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

/** Turned profile from [radius, height] pairs, smoothed into a curve. */
export function turned(profile, { segments = 32, smooth = 0, ribs = 0, ribDepth = 0.06 } = {}) {
  let points = profile.map(([r, y]) => new Vector2(Math.max(r, 0.0001), y));
  if (smooth) {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(p.x, p.y, 0)), false, "catmullrom", 0.4);
    points = curve.getPoints(profile.length * smooth).map((p) => new Vector2(Math.max(p.x, 0.0001), p.y));
  }
  const geometry = new LatheGeometry(points, segments);
  if (ribs) {
    const { position } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const groove = Math.abs(Math.sin((Math.atan2(z, x) * ribs) / 2));
      const scale = 1 - ribDepth + ribDepth * Math.pow(groove, 0.6);
      position.setX(i, x * scale);
      position.setZ(i, z * scale);
    }
    geometry.computeVertexNormals();
  }
  return geometry;
}

/**
 * A single raised petal lying along +Y from the origin, domed across its width
 * and curling at the tip. UVs cover the full unit square.
 */
export function petalRelief({ length, width, dome = 0.16, curl = 0.1, along = 16, across = 12 }) {
  const positions = [];
  const uvs = [];
  const index = [];
  for (let i = 0; i <= along; i++) {
    /* Rows crowd towards the tip, where the outline turns fastest. */
    const t = 1 - Math.pow(1 - i / along, 1.9);
    const half = (width / 2) * (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, t * 0.56 + 0.1))) *
      Math.pow(Math.max(0, 1 - Math.pow(t, 4.6)), 0.56);
    for (let j = 0; j <= across; j++) {
      const s = (j / across) * 2 - 1;
      const crease = 1 - Math.exp(-Math.abs(s) * 7) * 0.22;
      const rise = dome * Math.sqrt(Math.max(0, 1 - s * s * 0.96)) * crease * Math.pow(Math.sin(Math.PI * Math.min(0.97, t * 0.82 + 0.12)), 0.7);
      positions.push(s * half, t * length, rise + curl * t * t);
      uvs.push((s + 1) / 2, t);
    }
  }
  const row = across + 1;
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * row + j;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
