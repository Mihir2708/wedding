/**
 * The palace façade, described with the carving kit. It is not built in the
 * browser: `npm run bake:palace` turns it into the files in public/models.
 */
import { CylinderGeometry } from "three";
import { PalaceKit, tones } from "./palaceKit";

const pavilions = {
  chhatri: { r: 1, h: 2.15, tone: tones.ochre },
  balcony: { r: 1, h: 2.3, dome: false, bracket: true, tone: tones.coral },
  kiosk: { r: 1, h: 2.6, bracket: true, tone: tones.cream },
};

/*
 * Built in four groups, so the palace can rise piece by piece: the gatehouse,
 * then the towers, the wings and the end towers.
 */
export function buildPalace(detail) {
  const kit = new PalaceKit(detail);
  const groups = [];
  const close = (last) => groups.push(kit.build({ recess: [-0.5, 0.12], keepStamps: !last }));
  const mirror = (draw) => [-1, 1].forEach(draw);
  /* The three pavilion types are modelled at radius 1 and stamped. */
  const pavilion = (type, { r, ...at }) => kit.stamp(type, (unit) => unit.pavilion(pavilions[type]), { ...at, scale: r });

  /* Plinth and steps */
  kit.box("stone", 14.2, 0.24, 1.6, { y: 0.12, z: -0.4, tone: tones.ochre });
  kit.band(14.2, 0.16, 0.02, { y: 0.13, z: 0.41 });
  [0, 1, 2].forEach((i) => kit.box("stone", 2.9 - i * 0.24, 0.08, 0.7 - i * 0.16, { y: 0.04 + i * 0.08, z: 0.62, tone: tones.cream }));

  /* Gatehouse */
  mirror((side) => kit.box("stone", 1.1, 4.2, 0.7, { x: side * 1.15, y: 2.34, z: -0.55, tone: tones.coral }));
  kit.box("stone", 1.3, 2.4, 0.7, { y: 3.24, z: -0.55, tone: tones.coral });
  kit.bay({ y: 0.24, z: 0.14, w: 3.0, h: 2.75, archW: 1.62, rise: 0.98, leg: 1.18, foils: 11, depth: 0.16, fill: "open", tone: tones.ochre });
  kit.bay({ y: 0.24, z: -0.02, w: 1.7, h: 2.3, archW: 1.16, rise: 0.72, leg: 1.02, foils: 9, depth: 0.1, fill: "open", tone: tones.rose, spandrel: false });
  kit.band(3.0, 0.22, 0.06, { y: 3.1, z: 0.14 });
  mirror((side) => {
    kit.pilaster(2.7, 0.2, 0.05, { x: side * 1.38, y: 1.6, z: 0.15 });
    [0.3, 1.0, 1.7].forEach((y) => kit.niche(0.3, 0.6, { x: side * 1.09, y, z: 0.17 }));
  });
  for (let i = -3; i <= 3; i++) kit.rosette(0.075, { x: i * 0.33, y: 2.72 - Math.abs(i) * 0.012, z: 0.155 });
  kit.cornice(3.05, 0.4, { y: 3.21, z: -0.04, size: 0.12 });
  for (let i = -1; i <= 1; i++) {
    kit.bay({ x: i * 0.92, y: 3.36, z: 0.06, w: 0.92, h: 1.02, archW: 0.56, rise: 0.36, leg: 0.42, depth: 0.14, tone: i ? tones.coral : tones.ochre });
  }
  kit.band(2.86, 0.14, 0.05, { y: 3.44, z: 0.15 });
  kit.cornice(2.8, 0.4, { y: 4.38, z: -0.1, size: 0.1 });
  kit.box("stone", 2.7, 0.5, 0.2, { y: 4.62, z: -0.3, tone: tones.rose });
  kit.bangla(3.15, 0.55, 0.72, { y: 4.72, z: -0.2 });
  mirror((side) => pavilion("chhatri", { x: side * 1.42, y: 4.48, z: -0.02, r: 0.22 }));

  close();

  /* Octagonal towers with stacked balconies */
  mirror((side) => {
    const x = side * 2.14;
    kit.add("stone", turned8(0.52, 4.3), { x, y: 0.2, z: -0.28, tone: tones.rose, tile: 0.9 });
    [1.62, 3.02].forEach((y) => pavilion("balcony", { x, y, z: -0.16, r: 0.42 }));
    kit.bay({ x, y: 0.24, z: 0.26, w: 0.74, h: 0.86, archW: 0.4, rise: 0.27, leg: 0.4, depth: 0.1, tone: tones.ochre });
    pavilion("chhatri", { x, y: 4.5, z: -0.28, r: 0.46 });
  });

  close();

  /* Two-storey wings */
  mirror((side) => {
    for (let i = 0; i < 3; i++) {
      const x = side * (3.12 + i * 1.0);
      kit.bay({ x, y: 0.24, z: -0.1, w: 1.0, h: 1.36, archW: 0.62, rise: 0.4, leg: 0.6, tone: i % 2 ? tones.ochre : tones.coral, fill: i % 2 ? "shade" : "glow" });
      kit.bay({ x, y: 1.86, z: -0.1, w: 1.0, h: 1.12, archW: 0.5, rise: 0.33, leg: 0.44, tone: i % 2 ? tones.coral : tones.rose });
    }
    const x = side * 4.12;
    kit.box("stone", 3.0, 2.8, 0.4, { x, y: 1.6, z: -0.52, tone: tones.coral });
    kit.band(3.0, 0.16, 0.06, { x, y: 1.7, z: -0.08 });
    kit.cornice(3.0, 0.3, { x, y: 1.76, z: -0.2, size: 0.08 });
    pavilion("kiosk", { x, y: 1.98, z: -0.06, r: 0.3 });
    kit.band(3.0, 0.15, 0.05, { x, y: 3.05, z: -0.1 });
    kit.cornice(3.0, 0.3, { x, y: 3.12, z: -0.24, size: 0.09 });
    kit.parapet(3.0, { x, y: 3.24, z: -0.12 });
    [-0.95, 0.95].forEach((dx) => pavilion("chhatri", { x: x + dx, y: 3.3, z: -0.42, r: 0.23 }));

    /* Painted band under each upper window */
    for (let i = 0; i < 3; i++) kit.niche(0.2, 0.42, { x: side * (2.72 + i * 1.0), y: 2.3, z: -0.07 });
  });
  close();

  /* End towers */
  mirror((side) => {
    const end = side * 6.12;
    kit.add("stone", turned8(0.6, 3.2), { x: end, y: 0.2, z: -0.3, tone: tones.ochre, tile: 0.9 });
    kit.bay({ x: end, y: 0.24, z: 0.32, w: 0.82, h: 1.2, archW: 0.46, rise: 0.3, leg: 0.56, depth: 0.1, tone: tones.coral });
    pavilion("balcony", { x: end, y: 2.0, z: -0.2, r: 0.46 });
    pavilion("chhatri", { x: end, y: 3.4, z: -0.3, r: 0.52 });
  });

  close(true);
  return groups;
}

/** Eight-sided tower shaft standing on the origin. */
function turned8(r, h) {
  const geometry = new CylinderGeometry(r, r * 1.04, h, 8);
  geometry.rotateY(Math.PI / 8);
  geometry.translate(0, h / 2, 0);
  return geometry;
}
