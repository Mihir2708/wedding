/** Shared materials: aged gold, pearl, velvet, sandstone, lattice and paper. */
import { Color, DoubleSide, FrontSide, MeshStandardMaterial } from "three";
import { enamel, palette } from "@/lib/designTokens";
import { blossom, leaf, lotus, petalPath } from "./motifs";
import { EnamelPainter, inks } from "./painter";
import { getQuality } from "./quality";

const cache = new Map();

/** Creates a material once and reuses it everywhere. */
function shared(name, create) {
  return () => {
    if (!cache.has(name)) cache.set(name, create());
    return cache.get(name);
  };
}

export function disposeMaterials() {
  cache.forEach((material) => {
    Object.values(material).forEach((value) => value?.isTexture && value.dispose());
    material.dispose();
  });
  cache.clear();
}

/* Repeatable noise, so every visit renders the same surface. */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Soft blotches and grain in the relief and roughness layers. */
function weather(p, { seed = 7, blotches = 260, grain = 5200, strength = 0.12, tint = "#000000" }) {
  const random = createRandom(seed);
  const spot = (layer, x, y, radius, color, alpha) => {
    layer.globalAlpha = alpha;
    layer.fillStyle = color;
    layer.beginPath();
    layer.arc(x, y, radius, 0, Math.PI * 2);
    layer.fill();
    layer.globalAlpha = 1;
  };
  for (let i = 0; i < blotches; i++) {
    const x = random() * p.width;
    const y = random() * p.height;
    const radius = 10 + random() * 46;
    const tone = random() > 0.5 ? "#ffffff" : "#000000";
    spot(p.relief, x, y, radius, tone, strength * 0.35);
    spot(p.color, x, y, radius, random() > 0.5 ? "#ffffff" : tint, strength * 0.22);
  }
  for (let i = 0; i < grain; i++) {
    const x = random() * p.width;
    const y = random() * p.height;
    spot(p.relief, x, y, 0.6 + random() * 1.3, random() > 0.5 ? "#ffffff" : "#000000", strength * 1.5);
  }
}

const sized = (value) => Math.round(value * getQuality().texture);

/** Paints in full-size coordinates whatever the texture budget is. */
export function paintScaled(width, height, base, draw) {
  const scale = getQuality().texture;
  const p = new EnamelPainter(sized(width), sized(height), base);
  p.at(0, 0, () => draw(p), { scale });
  return p;
}

/*
 * Everything uses MeshStandardMaterial. Fewer shader types means far less
 * compiling before the first frame.
 */
export const gold = shared("gold", () =>
  new MeshStandardMaterial({ color: "#f3c469", metalness: 1, roughness: 0.25, envMapIntensity: 1.35 }));

export const pearl = shared("pearl", () =>
  new MeshStandardMaterial({ color: enamel.pearl, roughness: 0.25, metalness: 0 }));

export const ruby = shared("ruby", () =>
  new MeshStandardMaterial({ color: "#a30a2a", roughness: 0.12, metalness: 0.15 }));

/** Enamel surface built from a finished painter. */
export function enamelMaterial(painter, options = {}) {
  return new MeshStandardMaterial({
    ...painter.textures(),
    metalness: 1,
    roughness: 1.25,
    bumpScale: 1.1,
    envMapIntensity: 0.55,
    ...options,
  });
}

/** Ruby silk panel with a gold lotus medallion, set inside small arches. */
export const rubyPanel = shared("rubyPanel", () => {
  const silk = { color: "#7c1024", metal: 0, rough: 0.6, height: 0.4 };
  const p = paintScaled(384, 512, silk, (q) => {
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 9; col++) {
        q.dot(col * 48 + (row % 2) * 24, row * 46, 3, { color: "#b0344a", metal: 0, rough: 0.5, height: 0.5 });
      }
    }
    q.at(192, 236, () => {
      for (let i = 0; i < 16; i++) {
        q.at(0, 0, () => q.stroke(petalPath(i % 2 ? 72 : 88, 30), 3.5, inks.gold), { rotate: (i * Math.PI) / 8 });
      }
      q.dot(0, 0, 46, silk);
      const ring = new Path2D();
      ring.arc(0, 0, 46, 0, Math.PI * 2);
      q.stroke(ring, 4, inks.gold);
      q.at(0, 24, () => lotus(q, 74, "#e8b34f", "#ffe9b0"));
    });
  });
  return enamelMaterial(p);
});

const sandstoneTile = () => {
  const p = new EnamelPainter(512, 512, { color: "#ffffff", metal: 0, rough: 0.86, height: 0.55 });
  const joint = new Path2D();
  for (let row = 0; row <= 4; row++) {
    joint.moveTo(0, row * 128);
    joint.lineTo(512, row * 128);
    for (let col = 0; col < 2; col++) {
      const x = col * 256 + (row % 2) * 128;
      joint.moveTo(x, row * 128);
      joint.lineTo(x, (row + 1) * 128);
    }
  }
  p.stroke(joint, 2.5, { color: "#e3cbb4", metal: 0, rough: 0.95, height: 0.3 });
  weather(p, { seed: 23, blotches: 240, grain: 3600, strength: 0.13, tint: "#8a4a22" });
  return p.textures({ repeat: true });
};

export const sandstone = shared("sandstone", () =>
  new MeshStandardMaterial({ ...sandstoneTile(), metalnessMap: null, metalness: 0, roughness: 0.9, bumpScale: 1.6, vertexColors: true, envMapIntensity: 0.45 }));

/** Carved and painted floral band; one tile per unit of width. */
export const frieze = shared("frieze", () => {
  const p = new EnamelPainter(512, 256, inks.matte("#f7dfbd", 0.35));
  const rail = new Path2D();
  [10, 246].forEach((y) => { rail.moveTo(0, y); rail.lineTo(512, y); });
  p.stroke(rail, 12, inks.matte("#fff0d8", 0.9));
  for (let i = 0; i < 2; i++) {
    p.at(i * 256 + 128, 128, () => blossom(p, 74, "#c8442f", { petals: 8, line: 0.09 }));
    [0, 256].forEach((edge) => p.at(i * 256 + edge, 128, () => {
      [-1, 1].forEach((side) => {
        p.at(0, side * 14, () => leaf(p, 70, "#1b7a72"), { rotate: side > 0 ? Math.PI : 0 });
        p.at(side * 10, 0, () => leaf(p, 46, "#1b7a72"), { rotate: (side * Math.PI) / 2 });
      });
      p.dot(0, 0, 13, inks.gold);
    }));
  }
  const maps = p.textures({ repeat: true });
  return new MeshStandardMaterial({ ...maps, metalness: 1, roughness: 1, bumpScale: 1.6, vertexColors: true, envMapIntensity: 0.6 });
});

/** Lamplit window lattice (jaali). */
export const jaaliGlow = shared("jaaliGlow", () => {
  const p = new EnamelPainter(256, 256, inks.matte("#ffb648", 0));
  const lattice = new Path2D();
  for (let i = -4; i <= 8; i++) {
    lattice.moveTo(i * 64, 0);
    lattice.lineTo(i * 64 + 256, 256);
    lattice.moveTo(i * 64, 256);
    lattice.lineTo(i * 64 + 256, 0);
  }
  p.stroke(lattice, 20, inks.matte("#7a3a1e", 1));
  const { map, bumpMap } = p.textures({ repeat: true });
  return new MeshStandardMaterial({
    map, bumpMap, bumpScale: 2, roughness: 0.7, emissive: "#ff9a2e", emissiveMap: map, emissiveIntensity: 0.3, vertexColors: true,
  });
});

export const shade = shared("shade", () =>
  new MeshStandardMaterial({ color: "#4a1c12", roughness: 1, vertexColors: true }));

/** Handmade paper embossed with a faint floral damask. */
export const paper = shared("paper", () => {
  const p = new EnamelPainter(1024, 1024, { color: palette.ivory, metal: 0, rough: 0.92, height: 0.5 });
  const raised = { color: "#f7e4cd", metal: 0, rough: 0.8, height: 0.66 };
  const emboss = (x, y) => p.at(x, y, () => {
    for (let i = 0; i < 8; i++) {
      p.at(0, 0, () => p.stroke(petalPath(i % 2 ? 92 : 128, i % 2 ? 40 : 54), 3, raised), { rotate: (i * Math.PI) / 4 });
    }
    p.dot(0, 0, 11, raised);
    for (let i = 0; i < 16; i++) p.at(0, 0, () => p.dot(0, -150, 4, raised), { rotate: (i * Math.PI) / 8 });
  });
  [[256, 256], [768, 768]].forEach(([x, y]) => emboss(x, y));
  weather(p, { seed: 41, blotches: 320, grain: 16000, strength: 0.07, tint: "#c98f55" });
  const { map, bumpMap } = p.textures({ repeat: true });
  /* Cancels the warm key light, so the page reads as ivory and not peach. */
  const color = new Color().setRGB(1.04, 1.2, 1.4);
  return new MeshStandardMaterial({ map, bumpMap, color, bumpScale: 0.8, roughness: 0.94, envMapIntensity: 0.35 });
});

/** Deep silk behind page text, and the wood of frame boxes. */
export const backcloth = shared("backcloth", () => {
  const cloth = velvet(720, 640, null, { base: "#520816", dark: "#3d0510" });
  cloth.side = FrontSide;
  return cloth;
});
export const teak = shared("teak", () => new MeshStandardMaterial({ color: "#6b2c16", roughness: 0.6, envMapIntensity: 0.5 }));

/** Maroon velvet with a woven gold field, for scrolls, panels and card covers. */
export function velvet(width, height, draw, { base = "#74101f", dark = "#560a17" } = {}) {
  const p = paintScaled(width, height, { color: base, metal: 0, rough: 0.78, height: 0.4 }, (q) => {
    for (let row = 0; row * 44 < height + 44; row++) {
      for (let col = 0; col * 44 < width + 44; col++) {
        const x = col * 44 + (row % 2) * 22;
        q.at(x, row * 44, () => {
          for (let i = 0; i < 4; i++) q.at(0, 0, () => q.fill(petalPath(15, 9), { color: dark, metal: 0, rough: 0.9, height: 0.3 }), { rotate: (i * Math.PI) / 2 });
          q.dot(0, 0, 1.8, { color: "#c08a3c", metal: 0.6, rough: 0.5, height: 0.6 });
        });
      }
    }
    draw?.(q);
  });
  return enamelMaterial(p, { envMapIntensity: 0.35, side: DoubleSide });
}
