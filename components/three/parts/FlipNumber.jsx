"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { toGujaratiDigits } from "@/lib/gujarati";
import { gold } from "../lib/materials";
import { prefersReducedMotion } from "../lib/quality";

const SIZE = 256;

function numberFace() {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const c = canvas.getContext("2d");
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-noto-serif-gujarati");
  const draw = (value) => {
    const silk = c.createLinearGradient(0, 0, 0, SIZE);
    silk.addColorStop(0, "#8d1530");
    silk.addColorStop(0.5, "#6a0c20");
    silk.addColorStop(0.5, "#7c1128");
    silk.addColorStop(1, "#5a081a");
    c.fillStyle = silk;
    c.fillRect(0, 0, SIZE, SIZE);
    c.strokeStyle = "#d9a94f";
    c.lineWidth = 5;
    c.strokeRect(9, 9, SIZE - 18, SIZE - 18);
    const text = toGujaratiDigits(value, 2);
    c.font = `700 ${text.length > 2 ? 104 : 138}px ${family}, serif`;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const box = c.measureText(text);
    const y = SIZE / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    c.fillStyle = "#3a0410";
    c.fillText(text, SIZE / 2 + 3, y + 4);
    const leaf = c.createLinearGradient(0, 60, 0, 200);
    leaf.addColorStop(0, "#fff3cf");
    leaf.addColorStop(0.55, "#f3c766");
    leaf.addColorStop(1, "#ffe7ab");
    c.fillStyle = leaf;
    c.fillText(text, SIZE / 2, y);
    map.needsUpdate = true;
  };
  return { draw, material: new MeshStandardMaterial({ map, roughness: 0.5, envMapIntensity: 0.4 }) };
}

/* Upper or lower half of a unit square, cut at the hinge line. */
function halfPlane(upper) {
  const geometry = new PlaneGeometry(1, 0.5).translate(0, upper ? 0.25 : -0.25, 0);
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / 2 + (upper ? 0.5 : 0));
  return geometry;
}

/**
 * Split-flap number, one unit square. When `read()` changes, the upper flap
 * falls over its hinge and brings the lower half of the new number with it.
 */
export default function FlipNumber({ read, delay = 0, ...props }) {
  const flap = useRef(null);
  const still = useMemo(() => prefersReducedMotion(), []);
  const { faces, upper, lower, back } = useMemo(() => ({
    faces: [numberFace(), numberFace()], // showing, next
    upper: halfPlane(true),
    lower: halfPlane(false),
    back: halfPlane(false).rotateX(Math.PI),
  }), []);
  const state = useRef({ value: null, turn: 1, swap: false, meshes: [] });

  useEffect(() => () => {
    faces.forEach(({ material }) => { material.map.dispose(); material.dispose(); });
    [upper, lower, back].forEach((geometry) => geometry.dispose());
  }, [faces, upper, lower, back]);

  useFrame((_, delta) => {
    const now = state.current;
    const [topNext, lowOld, front, rear] = now.meshes;
    const value = read();
    if (value !== now.value && now.turn >= 1) {
      now.swap = !now.swap;
      const [next, old] = now.swap ? [faces[1], faces[0]] : [faces[0], faces[1]];
      if (now.value === null) old.draw(value);
      next.draw(value);
      topNext.material = next.material;
      rear.material = next.material;
      lowOld.material = old.material;
      front.material = old.material;
      now.value = value;
      now.turn = still ? 1 : -delay;
    }
    if (now.turn < 1) now.turn = Math.min(1, now.turn + Math.min(delta, 0.05) / 0.62);
    /* Falls faster and faster, then rebounds a touch as it lands. */
    const t = Math.max(0, now.turn);
    const fall = t < 0.72 ? (t / 0.72) ** 2.2 : 1 - Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.07;
    flap.current.rotation.x = fall * Math.PI;
  });

  return (
    <group {...props}>
      <mesh ref={(node) => { if (node) state.current.meshes[0] = node; }} geometry={upper} material={faces[0].material} />
      <mesh ref={(node) => { if (node) state.current.meshes[1] = node; }} geometry={lower} material={faces[0].material} />
      <group ref={flap} position-z={0.012}>
        <mesh ref={(node) => { if (node) state.current.meshes[2] = node; }} geometry={upper} material={faces[0].material} castShadow />
        <mesh ref={(node) => { if (node) state.current.meshes[3] = node; }} geometry={back} material={faces[0].material} />
      </group>
      <mesh rotation-z={Math.PI / 2} position-z={0.012} material={gold()}>
        <cylinderGeometry args={[0.006, 0.006, 1.02, 8]} />
      </mesh>
    </group>
  );
}
