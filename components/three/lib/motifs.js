/** Traditional motifs drawn with EnamelPainter, centred on the origin. */
import { enamel } from "@/lib/designTokens";
import { inks } from "./painter";

const TAU = Math.PI * 2;

/** Pointed petal rising from the origin, `length` tall. */
export function petalPath(length, width, belly = 0.55) {
  const path = new Path2D();
  path.moveTo(0, 0);
  path.bezierCurveTo(-width * 0.7, -length * 0.12, -width * 0.62, -length * belly - length * 0.12, 0, -length);
  path.bezierCurveTo(width * 0.62, -length * belly - length * 0.12, width * 0.7, -length * 0.12, 0, 0);
  return path;
}

/** Side-on lotus, about `size` wide, sitting on the origin. */
export function lotus(p, size, color = enamel.lotus, light = "#ffd3df") {
  const petals = [
    [-1.12, 0.62], [1.12, 0.62], [-0.72, 0.78], [0.72, 0.78], [-0.36, 0.9], [0.36, 0.9], [0, 1],
  ];
  petals.forEach(([angle, scale]) => {
    p.at(0, 0, () => {
      const length = size * 0.62 * scale;
      const path = petalPath(length, size * 0.3);
      p.fill(path, { ...inks.enamel(color, 0.6), fill: p.gradient(0, -length, [[0, light], [0.45, color], [1, light]]) });
      p.stroke(path, size * 0.022, inks.gold);
    }, { rotate: angle });
  });
  const base = new Path2D();
  base.ellipse(0, size * 0.03, size * 0.3, size * 0.07, 0, 0, TAU);
  p.fill(base, inks.gold);
}

/** Open flower seen from above. */
export function blossom(p, radius, color, { petals = 8, heart = enamel.turmeric, line = 0.07 } = {}) {
  for (let i = 0; i < petals; i++) {
    p.at(0, 0, () => {
      const path = petalPath(radius, radius * (5.6 / petals), 0.62);
      p.fill(path, inks.enamel(color, 0.62));
      if (line) p.stroke(path, radius * line, inks.gold);
    }, { rotate: (i * TAU) / petals });
  }
  p.dot(0, 0, radius * 0.3, inks.gold);
  p.dot(0, 0, radius * 0.19, inks.enamel(heart, 0.8));
}

export function leaf(p, length, color = enamel.leaf) {
  const path = petalPath(length, length * 0.42);
  p.fill(path, inks.enamel(color, 0.58));
  p.stroke(path, length * 0.05, inks.gold);
  const vein = new Path2D();
  vein.moveTo(0, -length * 0.12);
  vein.lineTo(0, -length * 0.78);
  p.stroke(vein, length * 0.035, inks.gold);
}

/** Flowering vine climbing `height` upward from the origin. */
export function vine(p, height, { sway = 14, colors = [enamel.magenta, enamel.pearl], size = 15, step = 62 } = {}) {
  const stem = new Path2D();
  stem.moveTo(0, 0);
  const count = Math.max(1, Math.round(height / step));
  const gap = height / count;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1;
    stem.quadraticCurveTo(side * sway * 1.6, -(i + 0.5) * gap, 0, -(i + 1) * gap);
  }
  p.stroke(stem, 3, inks.gold);
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1;
    const y = -(i + 0.5) * gap;
    p.at(side * sway * 0.6, y + gap * 0.22, () => leaf(p, size * 1.35), { rotate: side * 1.15 });
    p.at(-side * sway * 0.35, y - gap * 0.2, () => leaf(p, size * 1.2), { rotate: -side * 0.95 });
    p.at(side * sway * 0.75, y, () => blossom(p, size, colors[i % colors.length], { petals: 6 }));
  }
}

/** Evenly spaced dots along a polyline of [x, y] points. */
export function dotsAlong(p, points, gap, radius, ink) {
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const length = Math.hypot(x1 - x0, y1 - y0);
    let at = carry;
    while (at <= length) {
      p.dot(x0 + ((x1 - x0) * at) / length, y0 + ((y1 - y0) * at) / length, radius, ink);
      at += gap;
    }
    carry = at - length;
  }
}
