"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { PlaneGeometry } from "three";
import { between, cue, settle } from "@/lib/cues";
import { useSlot } from "../InSlot";
import { turned } from "../lib/geometry";
import { gold, pearl, ruby, velvet } from "../lib/materials";
import { blossom, dotsAlong, leaf, lotus } from "../lib/motifs";
import { inks } from "../lib/painter";
import { Pendulum } from "../lib/pendulum";
import { pointer } from "../lib/stage";

export const SCROLL = { width: 3, height: 4.3 };
const W = 2.35;
const H = 3.5;
const TOP = 1.85;
const COLS = 14;
const ROWS = 36;

let kit;
/** Cloth, roller ends and tassels are modelled once for all seven scrolls. */
function scrollKit() {
  if (kit) return kit;
  const px = 200;
  const w = W * px;
  const h = H * px;
  const cloth = velvet(w, h, (p) => {
    [[14, 9], [58, 4]].forEach(([d, line]) => {
      const path = new Path2D();
      path.rect(d, d, w - 2 * d, h - 2 * d);
      p.stroke(path, line, inks.gold);
    });
    dotsAlong(p, [[66, 66], [w - 66, 66], [w - 66, h - 66], [66, h - 66], [66, 66]], 15, 2.6, inks.gold);
    /* Leaf and flower border */
    const border = (length, place) => {
      const n = Math.round(length / 46);
      for (let i = 0; i < n; i++) place(((i + 0.5) * length) / n, i);
    };
    [0, 1].forEach((far) => {
      border(w - 90, (at, i) => p.at(45 + at, far ? h - 36 : 36, () => (i % 2 ? blossom(p, 15, "#e89a06", { petals: 8 }) : leaf(p, 27, "#c7913d")), { rotate: Math.PI / 2 }));
      border(h - 90, (at, i) => p.at(far ? w - 36 : 36, 45 + at, () => (i % 2 ? blossom(p, 15, "#e89a06", { petals: 8 }) : leaf(p, 27, "#c7913d")), {}));
    });
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => p.at(x ? w - 78 : 78, y ? h - 78 : 78, () => {
      [0, 0.75, -0.75].forEach((a) => p.at(0, 0, () => leaf(p, 52, "#c7913d"), { rotate: (Math.PI * 3) / 4 + a }));
    }, { rotate: (i * Math.PI) / 2 }));
    p.at(w / 2, h - 96, () => lotus(p, 74, "#d9a03c", "#ffe9b0"));
  });
  const finial = turned([[0, 0], [0.09, 0.02], [0.13, 0.06], [0.1, 0.12], [0.17, 0.2], [0.2, 0.28], [0.15, 0.37], [0.08, 0.41], [0.12, 0.47], [0.07, 0.54], [0.03, 0.62], [0, 0.68]], { segments: 24, smooth: 3 }).rotateZ(-Math.PI / 2);
  const tassel = turned([[0, 0], [0.045, -0.02], [0.05, -0.07], [0.03, -0.1], [0.075, -0.16], [0.085, -0.24], [0.05, -0.27], [0.075, -0.32], [0.11, -0.62], [0.105, -0.64], [0, -0.63]], { segments: 26, ribs: 13, ribDepth: 0.16 });
  kit = { cloth, finial, tassel };
  return kit;
}

/* Every ceremony arrives in its own way. `a` runs 1 → 0 as it settles. */
const arrivals = {
  drop: (n, a) => { n.position.y = a * 4.5; n.rotation.x = a * 0.6; },
  swing: (n, a, side) => { n.position.x = side * a * 2.6; n.rotation.z = side * a * 1.5; n.position.y = a * 1.4; },
  spin: (n, a) => { n.rotation.y = a * Math.PI * 2; n.position.z = a * 2.6; },
  beat: (n, a, side) => { n.position.y = Math.abs(Math.sin(a * 9)) * a * 1.5; n.position.x = side * a * 2; n.rotation.z = Math.sin(a * 9) * 0.25 * a; },
  march: (n, a, side) => { n.position.x = side * a * 5; n.rotation.y = side * -a * 1.1; n.position.y = Math.sin(a * 14) * 0.12 * Math.min(1, a * 4); },
  rise: (n, a) => { n.position.y = -a * 3.4; n.position.z = a * 1.5; n.rotation.x = -a * 1.1; },
  bloom: (n, a) => { n.scale.setScalar(Math.max(0.01, 1 - a * 0.9)); n.rotation.z = a * -2.2; n.position.z = a * 2; },
};

/**
 * Velvet scroll hanging from a gold roller. The cloth unrolls from the top
 * while the lower roller turns, and four tassels swing on their own cords.
 */
export default function VelvetScroll({ cueName, side, arrival }) {
  const slot = useSlot();
  const body = useRef(null);
  const roller = useRef(null);
  const bar = useRef(null);
  const cords = useRef([]);
  const { cloth, finial, tassel } = scrollKit();
  const geometry = useMemo(() => new PlaneGeometry(W, H, COLS, ROWS), []);
  const swings = useMemo(() => Array.from({ length: 4 }, (_, i) => new Pendulum({ phase: i * 1.7, stiffness: 11 + i, damping: 0.8, breeze: 0.55 })), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }, rawDelta) => {
    if (!slot.current.visible) return;
    const t = clock.elapsedTime;
    const delta = Math.min(rawDelta, 0.05);
    const { p } = cue(cueName);
    const node = body.current;
    node.position.set(0, 0, 0);
    node.rotation.set(0, 0, 0);
    node.scale.setScalar(1);
    arrivals[arrival](node, 1 - settle(p, 0, 0.4, 0.7), side);
    const leave = Math.max(0, slot.current.progress - 0.84) * 3;
    node.rotation.x -= leave * 0.8;
    node.rotation.y += pointer.x * 0.05;

    const open = 0.1 + between(p, 0.36, 0.9) * (H - 0.1);
    const { position } = geometry.attributes;
    for (let row = 0; row <= ROWS; row++) {
      const along = (row / ROWS) * H;
      const y = Math.min(along, open);
      for (let col = 0; col <= COLS; col++) {
        const i = row * (COLS + 1) + col;
        const u = col / COLS - 0.5;
        const loose = Math.sin((y / H) * Math.PI);
        const wave = Math.sin(y * 2.4 - t * 1.5 + side) * 0.035 + Math.sin(u * 9 + t * 0.9) * 0.022;
        position.setXYZ(i, u * W * (1 - loose * 0.02), TOP - y, wave * loose);
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();

    /* The roll gets thinner as cloth leaves it, and turns to match. */
    const left = 1 - open / H;
    roller.current.position.y = TOP - open;
    bar.current.rotation.x = -open * 7;
    bar.current.scale.set(1, 1 + left * 0.9, 1 + left * 0.9);
    swings.forEach((swing, i) => {
      swing.step(t, delta);
      cords.current[i].rotation.set(swing.x * 0.9, 0, swing.z * 1.6 - node.rotation.z * 0.7);
    });
  });

  const cord = (i, x) => (
    <group key={i} position={[x, -0.06, 0.08]} ref={(node) => { if (node) cords.current[i] = node; }}>
      <mesh material={gold()} position-y={-0.2}><cylinderGeometry args={[0.012, 0.012, 0.42, 6]} /></mesh>
      <mesh geometry={tassel} material={ruby()} position-y={-0.4} scale={i < 2 ? 1.15 : 0.9} castShadow />
      <mesh material={gold()} position-y={-0.68} scale={[1, 0.45, 1]}><sphereGeometry args={[0.085, 14, 10]} /></mesh>
    </group>
  );
  const rod = (
    <>
      <mesh material={gold()} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.085, 0.085, W + 0.12, 20]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * (W / 2 + 0.05)} rotation-y={s < 0 ? Math.PI : 0} scale={0.72}>
          <mesh geometry={finial} material={gold()} castShadow />
        </group>
      ))}
    </>
  );
  return (
    <group ref={body}>
      <mesh geometry={geometry} material={cloth} castShadow receiveShadow frustumCulled={false} />
      <group position-y={TOP}>
        {rod}
        {cord(0, -W / 2 - 0.16)}
        {cord(1, W / 2 + 0.16)}
      </group>
      <group ref={roller}>
        <group ref={bar}>
          <mesh material={cloth} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.1, 0.1, W, 20]} /></mesh>
          {rod}
        </group>
        {cord(2, -0.5)}
        {cord(3, 0.5)}
        <mesh material={pearl()} position={[0, -0.13, 0.06]}><sphereGeometry args={[0.05, 14, 10]} /></mesh>
      </group>
    </group>
  );
}
