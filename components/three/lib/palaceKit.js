/**
 * Palace kit: carved bays, pavilions, domes, eaves and parapets that collect
 * into a few merged meshes, so a whole façade costs only a handful of draws.
 */
import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Euler, ExtrudeGeometry, Float32BufferAttribute, MathUtils, Matrix4, PlaneGeometry, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { doorway, moulding, pathFrom, shift, spaced, turned } from "./geometry";

export const tones = {
  coral: "#dc7650",
  rose: "#cc5c4e",
  ochre: "#e49a4c",
  cream: "#ffe0b6",
  dome: "#efb35f",
};

const matrix = new Matrix4();
const euler = new Euler();
const quaternion = new Quaternion();

export class PalaceKit {
  constructor(detail = 1) {
    this.detail = detail;
    this.parts = new Map();
    this.stamps = new Map();
    this.origin = new Matrix4();
  }

  seg(n, min = 6) {
    return Math.max(min, Math.round(n * this.detail));
  }

  /** Runs `draw` with everything offset, turned or mirrored together. */
  at({ x = 0, y = 0, z = 0, ry = 0, scale = 1 }, draw) {
    const previous = this.origin.clone();
    quaternion.setFromEuler(euler.set(0, ry, 0));
    this.origin.multiply(matrix.compose(new Vector3(x, y, z), quaternion, new Vector3(scale, scale, scale)));
    draw(this);
    this.origin.copy(previous);
  }

  add(material, geometry, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, tone = "#ffffff", tile = 0 } = {}) {
    const part = geometry;
    if (!part.index) part.setIndex(Array.from({ length: part.attributes.position.count }, (_, i) => i));
    Object.keys(part.attributes).forEach((key) => {
      if (!["position", "normal", "uv"].includes(key)) part.deleteAttribute(key);
    });
    quaternion.setFromEuler(euler.set(rx, ry, rz));
    part.applyMatrix4(matrix.compose(new Vector3(x, y, z), quaternion, new Vector3(sx, sy, sz)));
    part.applyMatrix4(this.origin);

    const { position, normal, uv } = part.attributes;
    const color = new Color(tone);
    const colors = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      if (tile) {
        const side = Math.abs(normal.getX(i)) > 0.7;
        uv.setXY(i, (side ? position.getZ(i) : position.getX(i)) * tile, position.getY(i) * tile);
      }
      /* Soft occlusion: undersides darken, as they would below an eave. */
      const light = 1 - Math.max(0, -normal.getY(i)) * 0.35;
      colors.set([color.r * light, color.g * light, color.b * light], i * 3);
    }
    part.setAttribute("color", new Float32BufferAttribute(colors, 3));
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push(part);
  }

  /**
   * Places a copy of a finished detail. It is modelled once per `key`, at unit
   * size, and only moved afterwards.
   */
  stamp(key, draw, { x = 0, y = 0, z = 0, scale = 1 }) {
    if (!this.stamps.has(key)) {
      const kit = new PalaceKit(this.detail);
      draw(kit);
      this.stamps.set(key, kit.build());
    }
    const place = matrix.compose(new Vector3(x, y, z), quaternion.identity(), new Vector3(scale, scale, scale)).clone();
    this.stamps.get(key).forEach(({ material, geometry }) => {
      if (!this.parts.has(material)) this.parts.set(material, []);
      this.parts.get(material).push(geometry.clone().applyMatrix4(place).applyMatrix4(this.origin));
    });
  }

  box(material, w, h, d, options = {}) {
    this.add(material, new BoxGeometry(w, h, d), { tile: material === "stone" ? 0.9 : 0, ...options });
  }

  /** Painted, carved band. The pattern keeps its scale whatever the width. */
  band(w, h, d, options = {}) {
    const geometry = new BoxGeometry(w, h, d);
    const { uv } = geometry.attributes;
    const repeat = Math.max(1, Math.round(w / (h * 2)));
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * repeat);
    this.add("frieze", geometry, options);
  }

  cornice(w, d, { x = 0, y = 0, z = 0, size = 0.1, tone = tones.cream } = {}) {
    this.box("stone", w + size * 0.5, size * 0.4, d + size * 0.5, { x, y: y + size * 0.2, z, tone });
    this.box("stone", w + size * 1.5, size * 0.35, d + size * 1.5, { x, y: y + size * 0.9, z, tone });
    const teeth = Math.max(3, Math.round(w / (size * 1.1)));
    for (let i = 0; i < teeth; i++) {
      this.box("stone", size * 0.45, size * 0.4, size * 0.5, { x: x - w / 2 + ((i + 0.5) * w) / teeth, y: y + size * 0.52, z: z + d / 2 + size * 0.28, tone });
    }
  }

  column(h, r, options = {}) {
    const profile = [
      [r * 1.7, 0], [r * 1.7, h * 0.05], [r * 1.25, h * 0.07], [r * 1.45, h * 0.12], [r * 0.95, h * 0.17],
      [r * 1.02, h * 0.45], [r * 0.84, h * 0.76], [r * 1.25, h * 0.79], [r * 0.9, h * 0.82], [r * 1.5, h * 0.91], [r * 1.75, h * 0.94], [r * 1.75, h],
    ];
    this.add("stone", turned(profile, { segments: this.seg(14, 8) }), { tone: tones.cream, ...options });
  }

  kalash(size, options = {}) {
    const profile = [
      [0.3, 0], [0.34, 0.05], [0.16, 0.12], [0.3, 0.24], [0.36, 0.36], [0.28, 0.48], [0.1, 0.55], [0.18, 0.62], [0.09, 0.7], [0.12, 0.78], [0.045, 0.88], [0.03, 1.15], [0.001, 1.4],
    ].map(([r, y]) => [r * size, y * size]);
    this.add("gold", turned(profile, { segments: this.seg(10, 6), smooth: 1 }), options);
  }

  /** Bulbous ribbed dome sitting on a lotus collar. */
  dome(r, { x = 0, y = 0, z = 0, tone = tones.dome, ribs = 16, height = 1.18 } = {}) {
    const profile = [
      [0.9, 0], [1.0, 0.14], [1.03, 0.3], [0.96, 0.52], [0.78, 0.74], [0.52, 0.92], [0.26, 1.04], [0.1, 1.12], [0.02, 1.18],
    ].map(([a, b]) => [a * r, (b * height * r) / 1.18]);
    this.add("stone", turned(profile, { segments: this.seg(ribs * 4, ribs * 3), smooth: 2, ribs, ribDepth: 0.075 }), { x, y, z, tone, tile: 0.5 });
    this.add("gold", new TorusGeometry(r * 0.93, r * 0.035, 6, this.seg(40, 20)), { x, y: y + r * 0.02, z, rx: Math.PI / 2 });
    const petals = this.seg(18, 12);
    for (let i = 0; i < petals; i++) {
      const angle = (i / petals) * Math.PI * 2;
      this.add("stone", new SphereGeometry(r * 0.13, 6, 4), {
        x: x + Math.sin(angle) * r * 0.97, y: y + r * 0.07, z: z + Math.cos(angle) * r * 0.97, ry: angle, sy: 1.25, sz: 0.5, tone: tones.cream,
      });
    }
    const crown = y + height * r;
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      this.add("gold", new SphereGeometry(r * 0.09, 5, 4), {
        x: x + Math.sin(angle) * r * 0.13, y: crown - r * 0.03, z: z + Math.cos(angle) * r * 0.13, ry: angle, sy: 0.45,
      });
    }
    this.kalash(r * 0.46, { x, y: crown, z });
  }

  /** Wall panel pierced by a cusped arch, with a glowing or dark interior. */
  bay({ x = 0, y = 0, z = 0, w, h, archW, rise, leg, foils = 7, depth = 0.12, fill = "glow", tone = tones.coral, columns = true, spandrel = true }) {
    const wall = new Shape();
    wall.moveTo(-w / 2, 0);
    wall.lineTo(w / 2, 0);
    wall.lineTo(w / 2, h);
    wall.lineTo(-w / 2, h);
    wall.closePath();
    const detail = this.seg(7, 4);
    const outline = shift(doorway({ width: archW, rise, leg, foils, detail }), 0, leg);
    wall.holes.push(pathFrom(outline));
    this.add("stone", new ExtrudeGeometry(wall, { depth, bevelEnabled: false }), { x, y, z: z - depth, tone, tile: 0.9 });

    /* Three nested mouldings give the arch a carved, stepped edge. */
    [[0, 0.02, 0.012, "stone"], [0.045, 0.014, 0.008, "gold"], [0.085, 0.02, 0.006, "stone"]].forEach(([grow, radius, forward, material]) => {
      const line = shift(doorway({ width: archW + grow * 2, rise: rise + grow, leg, foils, detail }), 0, leg);
      const k = Math.min(1, w * 0.9);
      this.add(material, moulding(line, radius * k, { sides: 6, steps: line.length }), { x, y, z: z + forward, tone: tones.cream });
    });

    if (fill !== "open") {
      const back = new PlaneGeometry(archW * 1.04, leg + rise);
      const { uv } = back.attributes;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * archW * 3, uv.getY(i) * (leg + rise) * 3);
      this.add(fill === "glow" ? "glow" : "shade", back, { x, y: y + (leg + rise) / 2, z: z - depth * 0.85 });
    }
    if (columns) {
      const r = Math.min(0.05, w * 0.034);
      [-1, 1].forEach((side) => this.column(leg * 1.04, r, { x: x + side * (archW / 2 + r * 2.4), y, z: z + r * 1.2 }));
    }
    if (spandrel) {
      [-1, 1].forEach((side) => this.rosette(w * 0.062, { x: x + side * w * 0.355, y: y + Math.min(h * 0.88, leg + rise * 0.96), z: z + 0.012 }));
    }
  }

  rosette(r, { x, y, z }) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      this.add("stone", new SphereGeometry(r * 0.42, 6, 4), { x: x + Math.sin(angle) * r * 0.62, y: y + Math.cos(angle) * r * 0.62, z, rz: -angle, sx: 0.62, sy: 1.1, sz: 0.4, tone: tones.cream });
    }
    this.add("gold", new SphereGeometry(r * 0.3, 8, 6), { x, y, z: z + r * 0.12, sz: 0.7 });
  }

  /** Kangura battlements along a wall top. */
  parapet(w, { x = 0, y = 0, z = 0, size = 0.17, tone = tones.cream } = {}) {
    const count = Math.max(2, Math.round(w / size));
    const gap = w / count;
    const merlon = new Shape();
    const a = gap * 0.42;
    merlon.moveTo(-a, 0);
    merlon.lineTo(a, 0);
    merlon.lineTo(a, size * 0.45);
    merlon.quadraticCurveTo(a * 1.05, size * 0.85, 0, size * 1.25);
    merlon.quadraticCurveTo(-a * 1.05, size * 0.85, -a, size * 0.45);
    for (let i = 0; i < count; i++) {
      this.add("stone", new ExtrudeGeometry(merlon, { depth: 0.045, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 5 }), {
        x: x - w / 2 + (i + 0.5) * gap, y, z: z - 0.03, tone, tile: 0.9,
      });
    }
  }

  /** Upright carved strip, for the sides of a gateway. */
  pilaster(h, w, d, { x = 0, y = 0, z = 0 } = {}) {
    this.at({ x, y, z }, () => {
      const geometry = new BoxGeometry(h, w, d);
      const { uv } = geometry.attributes;
      const repeat = Math.max(1, Math.round(h / (w * 2)));
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * repeat);
      this.add("frieze", geometry, { rz: Math.PI / 2 });
      [-1, 1].forEach((side) => this.box("stone", w * 0.16, h, d * 1.5, { x: side * w * 0.58, tone: tones.cream }));
    });
  }

  /** Blind niche: a small arch with a painted flower inside. */
  niche(w, h, { x, y, z }) {
    this.bay({ x, y, z, w, h, archW: w * 0.68, rise: w * 0.42, leg: h * 0.42, foils: 5, depth: 0.05, fill: "shade", tone: tones.cream, columns: false, spandrel: false });
    this.rosette(w * 0.17, { x, y: y + h * 0.42, z: z - 0.02 });
  }

  /**
   * Octagonal pavilion: balustrade, columns, cusped arches, eave and dome.
   * `bracket` adds the carved bowl that carries a balcony on a wall.
   */
  pavilion({ x = 0, y = 0, z = 0, r, h, dome = true, bracket = false, tone = tones.ochre }) {
    const sides = 8;
    const facet = 2 * r * Math.tan(Math.PI / sides);
    const turn = Math.PI / sides;
    const rail = h * 0.26;
    if (bracket) {
      const bowl = [[0.03, -0.95], [0.16, -0.86], [0.12, -0.78], [0.34, -0.6], [0.5, -0.42], [0.56, -0.36], [0.82, -0.2], [1.08, -0.05], [1.12, 0]].map(([a, b]) => [a * r, b * r]);
      this.add("stone", turned(bowl, { segments: 40, ribs: 16, ribDepth: 0.1 }), { x, y, z, tone: tones.cream, tile: 0.7 });
      this.add("gold", new SphereGeometry(r * 0.08, 10, 8), { x, y: y - r * 0.99, z });
    }
    const drum = (radius, height, at, colour) => this.add("stone", new CylinderGeometry(radius, radius, height, sides), { x, y: y + at + height / 2, z, ry: turn, tone: colour, tile: 0.9 });
    const out = 1 / Math.cos(turn);
    drum(r * 1.1 * out, h * 0.04, 0, tones.cream);
    drum(r * 1.07 * out, h * 0.035, rail, tones.cream);
    this.add("shade", new CylinderGeometry(r * 0.62, r * 0.62, h * 0.66, 8), { x, y: y + rail + h * 0.33, z });

    const archW = facet * 0.72;
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * Math.PI * 2;
      if (Math.cos(angle) < -0.3) continue; // never seen from the front
      this.at({ x, y, z, ry: angle }, () => {
        this.band(facet * 1.02, rail * 0.84, r * 0.06, { y: h * 0.04 + rail * 0.42, z: r });
        this.bay({
          y: rail + h * 0.03, z: r, w: facet, h: h * 0.71, archW, rise: archW * 0.62, leg: h * 0.36, foils: 7, depth: r * 0.09, fill: "open", tone, columns: false, spandrel: false,
        });
      });
      this.at({ x, y, z, ry: angle + turn }, () => this.column(h * 0.7, r * 0.06, { y: rail + h * 0.03, z: r * out * 1.02 }));
    }
    const eave = y + h * 0.99;
    this.add("stone", new CylinderGeometry(r * 1.04 * out, r * 1.42 * out, h * 0.13, sides), { x, y: eave, z, ry: turn, tone: tones.cream, tile: 0.9 });
    this.add("gold", new TorusGeometry(r * 1.42 * out, r * 0.022, 5, sides), { x, y: eave - h * 0.065, z, rx: Math.PI / 2, rz: turn });
    this.add("stone", new CylinderGeometry(r * 0.96 * out, r * 0.98 * out, h * 0.1, sides), { x, y: eave + h * 0.11, z, ry: turn, tone, tile: 0.9 });
    if (dome) this.dome(r * 0.94, { x, y: eave + h * 0.16, z });
  }

  /** Curved Bengal roof with a drooping eave, seen on Rajput pavilions. */
  bangla(w, d, h, { x = 0, y = 0, z = 0, tone = tones.dome } = {}) {
    const columns = this.seg(56, 28);
    const rows = this.seg(16, 8);
    const positions = [];
    const uvs = [];
    const index = [];
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      for (let i = 0; i <= columns; i++) {
        const u = (i / columns) * 2 - 1;
        const rib = Math.pow(Math.abs(Math.sin(u * Math.PI * 9)), 0.5) * 0.018;
        const arch = 1 - 0.62 * Math.pow(Math.abs(u), 2.1);
        positions.push(u * (w / 2) * (1 - 0.13 * v), h * arch * Math.sin((v * Math.PI) / 2) - h * 0.5 * u * u + rib, d * Math.cos((v * Math.PI) / 2) + rib);
        uvs.push(u, v);
      }
    }
    const row = columns + 1;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const a = j * row + i;
        index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    this.add("stone", geometry, { x, y, z, tone, tile: 0.5 });

    const line = (v, lift, forward) => Array.from({ length: 41 }, (_, i) => {
      const u = i / 20 - 1;
      const arch = 1 - 0.62 * Math.pow(Math.abs(u), 2.1);
      return new Vector3(u * (w / 2) * (1 - 0.13 * v), h * arch * Math.sin((v * Math.PI) / 2) - h * 0.5 * u * u + lift, forward);
    });
    this.add("gold", moulding(line(0, 0, 0), 0.03, { sides: 6 }), { x, y, z: z + d });
    this.add("stone", moulding(line(0, -0.06, 0), 0.045, { sides: 6 }), { x, y, z: z + d - 0.03, tone: tones.cream });
    spaced(line(1, 0, 0), w / 8.2).forEach((point) => this.kalash(h * 0.24, { x: x + point.x, y: y + point.y, z }));
  }

  /** `recess` [back, front]: walls darken towards `back`, like baked shadow. */
  build({ recess, keepStamps = false } = {}) {
    const merged = [...this.parts].map(([material, geometries]) => {
      const geometry = mergeGeometries(geometries);
      if (recess) {
        const { position, color } = geometry.attributes;
        for (let i = 0; i < position.count; i++) {
          const light = 0.56 + 0.44 * MathUtils.smoothstep(position.getZ(i), ...recess);
          color.setXYZ(i, color.getX(i) * light, color.getY(i) * light * light, color.getZ(i) * light * light);
        }
      }
      geometries.forEach((part) => part.dispose());
      return { material, geometry };
    });
    this.parts.clear();
    if (keepStamps) return merged;
    this.stamps.forEach((parts) => parts.forEach(({ geometry }) => geometry.dispose()));
    this.stamps.clear();
    return merged;
  }
}
