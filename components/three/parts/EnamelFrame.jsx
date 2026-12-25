"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { MathUtils, Object3D, Vector2 } from "three";
import { enamel, palette } from "@/lib/designTokens";
import { between, cue } from "@/lib/cues";
import {
  cuspedArch, doorway, extrudeMapped, insideOutline, moulding, pathFrom, roundedRect, shapeFrom, shift, spaced,
} from "../lib/geometry";
import { enamelMaterial, gold, paintScaled, pearl } from "../lib/materials";
import { blossom, dotsAlong, leaf, lotus, vine } from "../lib/motifs";
import { inks } from "../lib/painter";
import { getQuality, prefersReducedMotion } from "../lib/quality";

const PX = 256; // texture pixels per unit

/* Deeper than the tokens, because glossy enamel lightens under the key light. */
const fired = { marigold: "#dd4f06", turmeric: "#e89a06", magenta: "#b3124f" };

export const frameColours = {
  marigold: { top: fired.marigold, bottom: fired.turmeric, spray: enamel.magenta },
  cobalt: { top: enamel.cobalt, bottom: fired.turmeric, spray: enamel.pearl },
  magenta: { top: fired.magenta, bottom: enamel.leaf, spray: enamel.turmeric },
  ruby: { top: "#7d0f26", bottom: "#b4820f", spray: enamel.pearl },
  garden: { top: fired.magenta, bottom: "#0d6b45", spray: enamel.pearl },
  peacock: { top: palette.peacock, bottom: fired.magenta, spray: enamel.turmeric },
};

/* Frame proportions, in units, with the origin at the centre. */
function layoutFrame(shape) {
  if (shape === "arch") {
    const arch = { width: 1.02, rise: 0.66, foils: 9 };
    return { width: 1.56, height: 2.2, arch, leg: 0.52, archY: 0.12, crown: 0.86 };
  }
  if (shape === "wide") {
    const arch = { width: 3.5, rise: 0.62, foils: 15 };
    return { width: 4.5, height: 2.7, arch, leg: 1.24, archY: 0.32, crown: 0 };
  }
  if (shape === "hall") {
    const arch = { width: 2.9, rise: 0.8, foils: 13 };
    return { width: 3.8, height: 4, arch, leg: 2.16, archY: 0.58, crown: 0 };
  }
  const arch = { width: 2.04, rise: 1.2, foils: 11 };
  return { width: 3, height: 4, arch, leg: 1.86, archY: 0.3, crown: 0 };
}

function outerShape({ width, height, crown }) {
  if (!crown) return { shape: roundedRect(width, height, 0.12), outline: null };
  const springing = height / 2 - crown;
  const top = shift(cuspedArch({ width, rise: crown, foils: 1, detail: 48 }), 0, springing);
  const outline = [new Vector2(-width / 2, -height / 2), ...top, new Vector2(width / 2, -height / 2)];
  return { shape: shapeFrom(outline), outline };
}

function paintFace(layout, colours, label) {
  const { width, height, arch, leg, archY, crown } = layout;
  const small = Boolean(crown);
  const top = archY + arch.rise;
  const W = width * PX;
  const H = height * PX;
  const X = (x) => (x + width / 2) * PX;
  const Y = (y) => (height / 2 - y) * PX;

  return paintScaled(W, H, inks.enamel(colours.bottom, 0.4), (p) => {
    /* Two grounds meeting at a scalloped gold line */
    const divide = Y(archY - (small ? 0.12 : 0.05));
    const upper = new Path2D();
    const scallops = Math.round(W / 48);
    const step = W / scallops;
    upper.moveTo(0, 0);
    upper.lineTo(W, 0);
    upper.lineTo(W, divide);
    for (let i = scallops; i > 0; i--) upper.arc((i - 0.5) * step, divide, step / 2, 0, Math.PI);
    upper.closePath();
    p.fill(upper, inks.enamel(colours.top, 0.52));
    p.stroke(upper, 5, inks.gold);

    const outline = doorway({ ...arch, leg }).map((v) => new Vector2(v.x, v.y + archY));
    const gap = small ? 0.2 : 0.36;

    if (small) {
      p.at(X(0), Y(height / 2 - 0.2), () => lotus(p, 62));
      [-1, 1].forEach((side) => {
        p.at(X(side * 0.4), Y(0.62), () => { blossom(p, 15, colours.spray, { petals: 6 }); });
        p.at(X(side * 0.625), Y(-0.46), () => vine(p, 142, { size: 9, sway: 7, step: 44, colors: [enamel.pearl] }));
        p.at(X(side * 0.62), Y(-0.985), () => { leaf(p, 24); p.at(0, 0, () => leaf(p, 24), { rotate: -side * 1.3 }); blossom(p, 12, enamel.pearl, { petals: 6 }); });
      });
    } else {
      [-1, 1].forEach((side) => {
        const x = side * (width / 2 - gap - 0.02);
        const flat = Math.min(1, (height / 2 - top) / 0.5 + 0.12);
        p.at(X(x), Y(height / 2 - 0.12 - 0.5 * flat), () => lotus(p, 128 * flat));
        p.at(X(side * (width / 2 - 0.27)), Y(-height / 2 + 0.42), () =>
          vine(p, (height - 1.5) * PX, { size: 19, sway: 13, step: 82, colors: [colours.spray, enamel.pearl] }));
        /* Sprays filling the spandrels */
        p.at(X(side * 0.304 * arch.width), Y(top + 0.12 * flat), () => {
          [-0.95, -0.3, 0.35].forEach((angle) => p.at(0, 0, () => leaf(p, 62 * flat), { rotate: side * angle + side * 0.5 }));
          blossom(p, 31 * flat, colours.spray, { petals: 8 });
        });
        p.at(X(side * 0.127 * arch.width), Y(top + 0.24 * flat), () => blossom(p, 17 * flat, enamel.pearl, { petals: 6, heart: enamel.ruby }));
      });
      p.at(X(0), Y(top + 0.2 * Math.min(1, (height / 2 - top) / 0.5)), () => blossom(p, 24, colours.spray, { petals: 8 }));
      const rail = Y(-height / 2 + 0.25);
      const last = Math.round((width - 0.92) / 0.52) * 2;
      for (let i = 0; i <= last; i++) {
        const x = X((i - last / 2) * 0.26);
        p.at(x, rail, () => {
          if (i % 2) { leaf(p, 26); p.at(0, 0, () => leaf(p, 26), { rotate: Math.PI }); }
          else blossom(p, 21, i % 4 ? enamel.pearl : colours.spray, { petals: 8 });
        });
      }
    }

    /* Halo of dots around the opening */
    const halo = outline.map((v) => {
      const above = Math.max(0, v.y - archY);
      const grow = 1 + (small ? 0.2 : 0.15) * (above > 0 || Math.abs(v.x) > arch.width * 0.45 ? 1 : 0);
      return [X(v.x * grow), Y(archY + above * (small ? 1.2 : 1.13) + Math.min(0, v.y - archY))];
    });
    dotsAlong(p, halo, small ? 15 : 21, small ? 3 : 4.6, inks.enamel(enamel.pearl, 0.95));

    /* Border: gold rule, pearls, gold rule */
    if (!small) {
      const inset = (d) => {
        const path = new Path2D();
        path.roundRect(d, d, W - 2 * d, H - 2 * d, 20);
        return path;
      };
      p.stroke(inset(17), 7, inks.gold);
      p.stroke(inset(43), 4, inks.gold);
      const d = 30;
      dotsAlong(p, [[d, d], [W - d, d], [W - d, H - d], [d, H - d], [d, d]], 19, 4.4, inks.enamel(enamel.pearl, 0.95));
    } else {
      const rim = outerShape(layout).outline.map((v) => [X(v.x * 0.905), Y((v.y + 0.12) * 0.925 - 0.12)]);
      dotsAlong(p, [...rim, rim[0]], 12.5, 3, inks.enamel(enamel.pearl, 0.95));
      const plate = new Path2D();
      plate.roundRect(X(-0.5), Y(-0.55), 1.0 * PX, 0.36 * PX, 16);
      p.fill(plate, inks.enamel("#6d0d1f", 0.3));
      p.stroke(plate, 6, inks.gold);
      if (label) p.text(label, X(0), Y(-0.735), 56, { ...inks.gold, metal: 0.35, color: "#ffdc93", rough: 0.4 });
    }
  });
}

/** Half of a pierced screen, hinged at x = 0 and reaching towards +x or −x. */
function shutterGeometry(outline, side) {
  const half = outline.filter((v) => (side < 0 ? v.x <= 1e-4 : v.x >= -1e-4));
  const hinge = side * Math.max(...half.map((v) => Math.abs(v.x)));
  const edge = -side * 0.006;
  const ring = side < 0
    ? [...half, new Vector2(edge * -1, half[half.length - 1].y), new Vector2(edge * -1, half[0].y)]
    : [new Vector2(edge * -1, half[half.length - 1].y), new Vector2(edge * -1, half[0].y), ...half];
  const local = shift(ring, -hinge, 0);
  const shape = shapeFrom(local);

  const cell = 0.17;
  const border = 0.105;
  for (let row = -40; row < 40; row++) {
    for (let col = -12; col < 12; col++) {
      const cx = (col + (row % 2 ? 0.5 : 0)) * cell;
      const cy = row * cell * 0.62;
      const probes = [[border, 0], [-border, 0], [0, border], [0, -border], [border * 0.8, border * 0.8], [-border * 0.8, border * 0.8]];
      if (!probes.every(([dx, dy]) => insideOutline({ x: cx + dx, y: cy + dy }, local))) continue;
      const w = cell * 0.4;
      const h = cell * 0.5;
      shape.holes.push(pathFrom([
        new Vector2(cx, cy - h), new Vector2(cx + w, cy), new Vector2(cx, cy + h), new Vector2(cx - w, cy),
      ]));
    }
  }
  return {
    hinge,
    geometry: extrudeMapped(shape, { depth: 0.018, bevel: 0.005, segments: 1, bounds: { x: 0, y: 0, width: 0.6, height: 0.6 } }),
    rim: moulding([...local, local[0]], 0.022, { z: 0.028, sides: 6 }),
  };
}

function Pearls({ points, size, z, material }) {
  const mesh = useRef(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    points.forEach((point, i) => {
      dummy.position.set(point.x, point.y, z);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [points, size, z]);
  return (
    <instancedMesh ref={mesh} args={[undefined, material, points.length]}>
      <sphereGeometry args={[1, 10, 8]} />
    </instancedMesh>
  );
}

function buildFrame(shape, colours, withShutters, label) {
  const layout = layoutFrame(shape);
  const { width, height, arch, leg, archY } = layout;
  const small = shape === "arch";
  const place = (outline) => shift(outline, 0, archY);
  const opening = place(doorway({ ...arch, leg }));
  const step = small ? 0.045 : 0.075;
  const inner = place(doorway({ ...arch, width: arch.width - step * 2, rise: arch.rise - step, leg: leg - step }));

  const { shape: body, outline } = outerShape(layout);
  body.holes.push(pathFrom(opening));
  const reveal = shapeFrom(place(doorway({ ...arch, width: arch.width + 0.02, rise: arch.rise + 0.01, leg: leg + 0.01 })));
  reveal.holes.push(pathFrom(inner));

  const bounds = { x: -width / 2, y: -height / 2, width, height };
  const closed = [...opening, opening[0]];
  const edge = outline
    ? [...outline, outline[0]]
    : roundedRect(width - 0.02, height - 0.02, 0.12).getPoints(8);

  return {
    layout,
    inner,
    face: enamelMaterial(paintFace(layout, colours, label)),
    body: extrudeMapped(body, { depth: small ? 0.1 : 0.16, bevel: small ? 0.02 : 0.03, bounds }),
    reveal: extrudeMapped(reveal, { depth: small ? 0.26 : 0.42, bevel: 0.012, segments: 1, bounds }),
    lip: moulding(closed, small ? 0.024 : 0.042, { z: small ? 0.12 : 0.19 }),
    innerLip: moulding([...inner, inner[0]], small ? 0.012 : 0.02, { z: small ? 0.06 : 0.09, sides: 6 }),
    edge: moulding(edge, small ? 0.028 : 0.045, { z: small ? 0.09 : 0.14, steps: 260 }),
    pearls: spaced(place(doorway({ ...arch, width: arch.width + step * 2.1, rise: arch.rise + step * 1.1, leg })), small ? 0.055 : 0.085),
    shutters: withShutters ? [shutterGeometry(inner, -1), shutterGeometry(inner, 1)] : [],
  };
}

/**
 * Jharokha frame in painted enamel and gold.
 * `shape="window"` is 3 × 4 units, "wide" 4.5 × 2.7, "hall" 3.8 × 4 and
 * "arch" 1.56 × 2.2. `label` is painted on the plate of the small arch.
 * With `opens`, [cue name, from, to], pierced shutters swing on their hinges
 * between those two points of the cue.
 */
export default function EnamelFrame({ shape = "window", colour = "marigold", opens, label, children, ...props }) {
  const shutters = Boolean(opens);
  const leaves = useRef([]);
  const still = useMemo(() => prefersReducedMotion(), []);
  const parts = useMemo(() => buildFrame(shape, frameColours[colour], shutters, label), [shape, colour, shutters, label]);

  useEffect(() => () => {
    Object.values(parts).forEach((part) => part?.isBufferGeometry && part.dispose());
    parts.shutters.forEach(({ geometry, rim }) => { geometry.dispose(); rim.dispose(); });
    Object.values(parts.face).forEach((value) => value?.isTexture && value.dispose());
    parts.face.dispose();
  }, [parts]);

  useFrame(({ clock }) => {
    if (!shutters) return;
    const [name, from, to] = opens;
    const open = still ? 1 : between(cue(name).p, from, to);
    leaves.current.forEach((leaf, i) => {
      const side = i ? 1 : -1;
      /* Heavier than it looks: the second leaf follows the first. */
      const own = Math.min(1, Math.max(0, open * 1.18 - i * 0.18));
      leaf.rotation.y = side * (own * 2.05 + (still ? 0 : Math.sin(clock.elapsedTime * 0.9 + i) * 0.035 * own));
    });
  });

  const metal = gold();
  const small = shape === "arch";
  const cast = getQuality().name === "high" || !small;

  return (
    <group {...props}>
      <mesh geometry={parts.body} material={[parts.face, metal]} castShadow receiveShadow />
      <mesh geometry={parts.reveal} material={metal} position-z={small ? -0.18 : -0.32} receiveShadow />
      <mesh geometry={parts.lip} material={metal} castShadow={cast} />
      <mesh geometry={parts.innerLip} material={metal} />
      <mesh geometry={parts.edge} material={metal} />
      <Pearls points={parts.pearls} size={small ? 0.013 : 0.021} z={small ? 0.125 : 0.195} material={pearl()} />
      {children}
      {parts.shutters.map(({ geometry, rim, hinge }, i) => (
        <group key={i} position={[hinge, 0, 0.1]} ref={(node) => { if (node) leaves.current[i] = node; }}>
          <mesh geometry={geometry} material={metal} castShadow receiveShadow />
          <mesh geometry={rim} material={metal} castShadow />
        </group>
      ))}
    </group>
  );
}
