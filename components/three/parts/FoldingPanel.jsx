"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BoxGeometry } from "three";
import { between, cue, settle } from "@/lib/cues";
import { useSlot } from "../InSlot";
import { moulding, roundedRect } from "../lib/geometry";
import { gold, ruby, velvet } from "../lib/materials";
import { blossom, dotsAlong, leaf } from "../lib/motifs";
import { inks } from "../lib/painter";
import { prefersReducedMotion } from "../lib/quality";

const leafMaterial = (w, h) => velvet(w * 150, h * 150, (p) => {
  const W = w * 150;
  const H = h * 150;
  const box = (d) => {
    const path = new Path2D();
    path.roundRect(d, d, W - 2 * d, H - 2 * d, 14);
    return path;
  };
  p.stroke(box(20), 4, inks.gold);
  dotsAlong(p, [[29, 29], [W - 29, 29], [W - 29, H - 29], [29, H - 29], [29, 29]], 12, 2, inks.gold);
  [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => p.at(x ? W - 24 : 24, y ? H - 24 : 24, () => {
    [0.15, 0.785, 1.42].forEach((a) => p.at(0, 0, () => leaf(p, 60, "#c7913d"), { rotate: Math.PI - a }));
    p.at(17, 17, () => blossom(p, 18, "#e89a06", { petals: 8 }));
  }, { rotate: (i * Math.PI) / 2 }));
}, { base: "#6d0f20", dark: "#520a18" });

/**
 * Three velvet leaves that unfold like a screen, left and right (`axis="x"`)
 * or up and down (`axis="y"`). A gold border then runs around the whole
 * panel, and rubies set themselves in the corners.
 */
export default function FoldingPanel({ cueName, width, height, axis = "x", from = 0, to = 0.7, whole = false }) {
  const slot = useSlot();
  const all = useRef(null);
  const wings = useRef([]);
  const edge = useRef(null);
  const gems = useRef([]);
  const still = useMemo(() => prefersReducedMotion(), []);
  const w = axis === "x" ? width / 3 : width;
  const h = axis === "x" ? height : height / 3;
  const parts = useMemo(() => {
    const border = moulding(roundedRect(width + 0.06, height + 0.06, 0.09).getPoints(6), 0.05, { steps: 260, sides: 10 });
    /* `whole` paints one design across all three leaves instead of one each. */
    const leaves = [0, 1, 2].map((third) => {
      const leaf = new BoxGeometry(w, h, 0.06);
      if (whole) {
        const { uv } = leaf.attributes;
        for (let i = 0; i < uv.count; i++) {
          if (axis === "x") uv.setX(i, (uv.getX(i) + third) / 3);
          else uv.setY(i, (uv.getY(i) + third) / 3);
        }
      }
      return leaf;
    });
    return { face: whole ? leafMaterial(width, height) : leafMaterial(w, h), leaves, border, length: border.index.count };
  }, [width, height, w, h, whole, axis]);
  useEffect(() => () => {
    Object.values(parts.face).forEach((value) => value?.isTexture && value.dispose());
    parts.face.dispose();
    parts.border.dispose();
    parts.leaves.forEach((leaf) => leaf.dispose());
  }, [parts]);

  useFrame(() => {
    if (!slot.current.visible) return;
    const p = still ? 1 : (cue(cueName).p - from) / (to - from);
    const come = settle(p, 0, 0.34, 0.8);
    const leave = Math.max(0, slot.current.progress - 0.86) * 3;
    all.current.position.set(0, (come - 1) * 1.2, (1 - come) * 3 - 0.1);
    all.current.rotation.set((1 - come) * -0.9 - leave * 0.6, (1 - come) * 0.7, 0);
    wings.current.forEach((wing, i) => {
      const side = i ? 1 : -1;
      const open = settle(p, 0.26 + i * 0.12, 0.66 + i * 0.12, 0.6);
      wing.rotation[axis === "x" ? "y" : "x"] = (axis === "x" ? -side : side) * (1 - open) * 3.02;
    });
    const drawn = between(p, 0.74, 1);
    edge.current.visible = drawn > 0;
    parts.border.setDrawRange(0, Math.floor((parts.length * drawn) / 6) * 6);
    gems.current.forEach((gem, i) => gem.scale.setScalar(Math.max(0.0001, settle(p, 0.78 + i * 0.05, 0.92 + i * 0.05, 2.4))));
  });

  const panel = (third) => (
    <>
      <mesh geometry={parts.leaves[third]} material={parts.face} castShadow receiveShadow />
      <mesh material={gold()} position-z={-0.005}><boxGeometry args={[w + 0.02, h + 0.02, 0.045]} /></mesh>
    </>
  );
  return (
    <group ref={all}>
      {panel(1)}
      {[-1, 1].map((side, i) => {
        const hinge = axis === "x" ? [(side * w) / 2, 0, 0.034] : [0, (side * h) / 2, 0.034];
        const centre = axis === "x" ? [(side * w) / 2, 0, -0.034] : [0, (side * h) / 2, -0.034];
        return (
          <group key={side} position={hinge} ref={(node) => { if (node) wings.current[i] = node; }}>
            <group position={centre}>{panel(i * 2)}</group>
          </group>
        );
      })}
      <mesh ref={edge} geometry={parts.border} material={gold()} position-z={0.04} />
      {[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y], i) => (
        <group key={i} position={[(x * width) / 2, (y * height) / 2, 0.08]} ref={(node) => { if (node) gems.current[i] = node; }}>
          <mesh material={gold()} scale={[1, 1, 0.45]}><sphereGeometry args={[0.13, 20, 12]} /></mesh>
          <mesh material={ruby()} position-z={0.05} scale={[1, 1, 0.6]}><sphereGeometry args={[0.08, 18, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
}
