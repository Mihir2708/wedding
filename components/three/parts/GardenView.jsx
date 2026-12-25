"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, MeshBasicMaterial, SRGBColorSpace, TextureLoader } from "three";
import { enamel } from "@/lib/designTokens";
import { paintScaled } from "../lib/materials";
import { blossom, leaf } from "../lib/motifs";
import { inks } from "../lib/painter";

const W = 640;
const H = 960;

function dome(p, x, base, r, ink) {
  const path = new Path2D();
  path.moveTo(x - r, base);
  path.bezierCurveTo(x - r * 1.35, base - r * 0.9, x - r * 0.5, base - r * 1.25, x, base - r * 1.75);
  path.bezierCurveTo(x + r * 0.5, base - r * 1.25, x + r * 1.35, base - r * 0.9, x + r, base);
  path.rect(x - r * 0.86, base, r * 1.72, r * 1.9);
  path.rect(x - r * 0.05, base - r * 2.3, r * 0.1, r * 0.6);
  p.fill(path, ink);
}

/* [sky from top to water, sun, tint of the palace and garden in front] */
const hours = {
  dusk: [["#c9607a", "#ee8f62", "#fbc47f", "#fff0c4", "#f3b877", "#c97a63", "#6d3a5c"], "#fffbe6", "#ffffff"],
  dawn: [["#8fb7dd", "#bcd3e6", "#f7d9d0", "#fff1dc", "#cfe0e4", "#8fb4c4", "#4a7f96"], "#fffdf2", "#ffeef0"],
  noon: [["#2f8fc4", "#5fb3d4", "#a6d8dc", "#eafbe9", "#6cc2c0", "#2f93a0", "#0d5a70"], "#ffffff", "#f2fff4"],
  night: [["#0b1440", "#1c2a66", "#4a4690", "#a8719a", "#54407c", "#272560", "#0b0f33"], "#fdf6dc", "#8f86c8"],
};

const sky = ([bands, sun]) => paintScaled(W, H, inks.matte("#f6c07a"), (p) => {
  const all = new Path2D();
  all.rect(0, 0, W, H);
  p.fill(all, { ...inks.matte("#f6c07a"), fill: p.gradient(0, H, [0, 0.16, 0.36, 0.55, 0.585, 0.75, 1].map((at, i) => [at, bands[i]])) });
  const veil = (alpha, draw) => {
    p.color.globalAlpha = alpha;
    draw();
    p.color.globalAlpha = 1;
  };
  for (let i = 0; i < 16; i++) veil(0.09, () => p.dot(W / 2, H * 0.45, 40 + i * 15, inks.matte("#fff3c8")));
  p.dot(W / 2, H * 0.45, 62, inks.matte(sun));
  /* Long evening clouds */
  for (let i = 0; i < 34; i++) {
    const cloud = new Path2D();
    const y = 90 + ((i * 71) % 330);
    cloud.ellipse((i * 193) % W, y, 70 + ((i * 47) % 110), 5 + ((i * 13) % 9), 0, 0, Math.PI * 2);
    veil(0.2, () => p.fill(cloud, inks.matte(i % 3 ? bands[3] : bands[0])));
  }
  /* Hills across the lake */
  [[bands[5], 512, 34], [bands[6], 536, 22]].forEach(([color, base, swell]) => {
    const hill = new Path2D();
    hill.moveTo(0, H * 0.585);
    for (let x = 0; x <= W; x += 16) hill.lineTo(x, base - Math.sin(x * 0.011 + base) * swell - Math.sin(x * 0.031) * 7);
    hill.lineTo(W, H * 0.585);
    p.fill(hill, inks.matte(color));
  });
  /* Sunlit ripples */
  for (let i = 0; i < 90; i++) {
    const ripple = new Path2D();
    const y = H * 0.59 + (i * i) / 21;
    const spread = 60 + i * 2.6;
    ripple.ellipse(W / 2 + (((i * 97) % 100) / 100 - 0.5) * spread * 1.6, y, 12 + ((i * 31) % 46), 1.4 + i * 0.025, 0, 0, Math.PI * 2);
    veil(0.5, () => p.fill(ripple, inks.matte(i % 4 ? bands[3] : bands[5])));
  }
});

/* Cut-out layers are painted on a clear canvas. */
function cutout(draw) {
  const p = paintScaled(W, H, inks.matte("#000000"), () => {});
  p.layers.forEach((layer) => layer.clearRect(0, 0, p.width, p.height));
  p.at(0, 0, () => draw(p), { scale: p.width / W });
  return p;
}

const lakePalace = () => cutout((p) => {
  /* Reflection broken into ripples that thin out towards the viewer */
  for (let i = 0; i < 22; i++) {
    const y = 574 + i * 6.4;
    const half = i < 9 ? 128 - i * 3 : Math.max(8, 74 - (i - 9) * 5);
    const sway = Math.sin(i * 2.3) * (2 + i * 0.5);
    const ripple = new Path2D();
    ripple.ellipse(320 + sway, y, half, Math.max(1.1, 3.4 - i * 0.1), 0, 0, Math.PI * 2);
    p.fill(ripple, inks.matte(i % 3 ? "#a9525a" : "#bd6a62"));
  }
  const far = inks.matte("#c96d4c");
  const near = inks.matte("#9c4538");
  [[70, 26], [570, 26], [180, 20], [470, 20]].forEach(([x, r]) => dome(p, x, 500, r, far));
  const wall = new Path2D();
  wall.rect(0, 520, W, 46);
  p.fill(wall, far);
  dome(p, 320, 452, 58, near);
  [[230, 32], [410, 32]].forEach(([x, r]) => dome(p, x, 486, r, near));
  const block = new Path2D();
  block.rect(196, 500, 248, 70);
  p.fill(block, near);
  for (let i = 0; i < 7; i++) {
    const window = new Path2D();
    window.roundRect(212 + i * 32, 520, 18, 42, 9);
    p.fill(window, inks.matte("#ffd27a"));
  }
});

const foreground = () => cutout((p) => {
  /* Marble balustrade with pierced panels */
  const top = H - 236;
  const marble = { ...inks.matte("#fff0dc"), fill: p.gradient(top, H, [[0, "#fff6e6"], [1, "#e9b894"]]) };
  const rail = new Path2D();
  rail.roundRect(-10, top, W + 20, 30, 8);
  rail.rect(-10, top + 40, W + 20, 9);
  rail.rect(-10, H - 48, W + 20, 48);
  p.fill(rail, marble);
  for (let i = 0; i < 11; i++) {
    const x = 20 + i * 60;
    const post = new Path2D();
    post.moveTo(x - 7, top + 48);
    post.bezierCurveTo(x - 24, top + 92, x - 24, top + 118, x - 6, top + 144);
    post.lineTo(x - 13, H - 48);
    post.lineTo(x + 13, H - 48);
    post.lineTo(x + 6, top + 144);
    post.bezierCurveTo(x + 24, top + 118, x + 24, top + 92, x + 7, top + 48);
    post.closePath();
    p.fill(post, marble);
    p.stroke(post, 2, inks.matte("#c98a63"));
  }
  /* Marigolds and roses heaped along the rail */
  for (let i = 0; i < 26; i++) {
    const x = i * 26 - 4;
    const y = top - 4 - Math.abs(Math.sin(i * 1.7)) * 16;
    if (i % 2) p.at(x, y, () => leaf(p, 34, "#1b7a4a"), { rotate: Math.sin(i * 2.1) * 1.4 });
    p.at(x, y, () => blossom(p, 17 + ((i * 7) % 6), [enamel.marigold, enamel.turmeric, enamel.magenta][i % 3], { petals: 10, line: 0, heart: "#c8500f" }), { rotate: i });
  }
  /* Tied silk curtains */
  [-1, 1].forEach((side) => {
    p.at(side < 0 ? 0 : W, 0, () => {
      const drape = new Path2D();
      drape.moveTo(-20, -10);
      drape.lineTo(228, -10);
      drape.bezierCurveTo(212, 190, 172, 330, 74, 452);
      drape.bezierCurveTo(118, 560, 128, 700, 122, H);
      drape.lineTo(-20, H);
      drape.closePath();
      p.fill(drape, { ...inks.matte("#8c1a30"), fill: p.gradient(0, H, [[0, "#a3203a"], [0.46, "#5e0c1f"], [0.6, "#94203a"], [1, "#6d1026"]]) });
      p.clip(drape, () => {
        for (let i = 0; i < 9; i++) {
          const fold = new Path2D();
          fold.moveTo(6 + i * 27, -10);
          fold.bezierCurveTo(4 + i * 25, 200, 14 + i * 15, 340, 12 + i * 7, 452);
          fold.bezierCurveTo(10 + i * 12, 600, 6 + i * 14, 760, 4 + i * 14, H);
          p.stroke(fold, i % 2 ? 9 : 5, inks.matte(i % 2 ? "#5a0b1d" : "#c23a55"));
        }
      });
      const hem = new Path2D();
      hem.moveTo(228, -10);
      hem.bezierCurveTo(212, 190, 172, 330, 74, 452);
      hem.bezierCurveTo(118, 560, 128, 700, 122, H);
      p.stroke(hem, 9, inks.matte("#eebb5b"));
      p.at(44, 452, () => { blossom(p, 34, "#eebb5b", { petals: 10, line: 0, heart: enamel.ruby }); });
    }, { flip: side > 0 });
  });
});

const texturesOf = (painter) => {
  const { map, bumpMap, roughnessMap } = painter.textures();
  bumpMap.dispose();
  roughnessMap.dispose();
  return map;
};

/* The palace and garden are painted once and tinted for each hour. */
let cutouts;
const sharedCutouts = () => (cutouts ??= [lakePalace(), foreground()].map(texturesOf));

/**
 * Painted lake garden in three separated layers. Fills a frame until a real
 * photograph is set, with true depth as the viewpoint moves. `reveal()` 0→1
 * draws the layers together from far apart while the light comes up.
 */
export default function GardenView({ width = 2.2, height = 3.3, y = 0, hour = "dusk", photo, reveal }) {
  const group = useRef(null);
  const layers = useMemo(() => {
    const paints = hours[hour];
    if (photo) {
      const map = new TextureLoader().load(photo, (texture) => {
        /* Crop like CSS "cover", never stretch a face. */
        const ratio = (texture.image.width / texture.image.height) / (width / height);
        texture.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
        texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
      });
      map.colorSpace = SRGBColorSpace;
      return [{ z: -0.12, tint: new Color("#ffffff"), own: true, material: new MeshBasicMaterial({ map, toneMapped: false }) }];
    }
    const [palace, garden] = sharedCutouts();
    return [texturesOf(sky(paints)), palace, garden].map((map, i) => ({
      z: [-0.3, -0.2, -0.05][i],
      own: i === 0,
      tint: new Color(i ? paints[2] : "#ffffff"),
      material: new MeshBasicMaterial({ map, transparent: i > 0, alphaTest: i > 0 ? 0.35 : 0, toneMapped: false }),
    }));
  }, [hour, photo, width, height]);

  useEffect(() => () => layers.forEach(({ material, own }) => { if (own) material.map.dispose(); material.dispose(); }), [layers]);

  useFrame(({ clock }) => {
    if (!group.current.parent.visible) return;
    const shown = reveal ? reveal() : 1;
    group.current.children.forEach((mesh, i) => {
      const { tint, material } = layers[i];
      material.color.copy(tint).multiplyScalar(0.12 + 0.88 * shown);
      const grow = 1 + (1 - shown) * [0.06, 0.2, 0.1][i] + (photo ? 0 : Math.sin(clock.elapsedTime * 0.35 + i) * 0.008 * (i + 1));
      mesh.scale.setScalar(grow);
      mesh.position.y = y - (1 - shown) * [0, 0.25, 0.7][i];
    });
  });

  return (
    <group ref={group}>
      {layers.map(({ z, material }) => (
        <mesh key={z} position={[0, y, z]} material={material}>
          <planeGeometry args={[width, height]} />
        </mesh>
      ))}
    </group>
  );
}
