"use client";

import { useFrame } from "@react-three/fiber";
import { use, useMemo, useRef } from "react";
import { Color, Float32BufferAttribute, PlaneGeometry } from "three";
import { cue } from "@/lib/cues";
import { palaceCore } from "../lib/baked";
import { cuspedArch, turned } from "../lib/geometry";
import { gold, sandstone } from "../lib/materials";
import { stage } from "../lib/stage";
import Birds from "../parts/Birds";
import Garland from "../parts/Garland";
import Marigolds from "../parts/Marigolds";
import Palace from "../parts/Palace";

const here = () => stage.world === "palace";

/** Paved forecourt, pale down the middle where the light will fall. */
function Forecourt() {
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(46, 26, 23, 13).rotateX(-Math.PI / 2).translate(0, 0, 9);
    const { position, uv } = plane.attributes;
    const colors = [];
    const near = new Color("#ffd3a0");
    const far = new Color("#c97a55");
    const color = new Color();
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, position.getX(i) * 0.4, position.getZ(i) * 0.4);
      color.lerpColors(near, far, Math.min(1, Math.abs(position.getX(i)) / 9));
      colors.push(color.r, color.g, color.b);
    }
    plane.setAttribute("color", new Float32BufferAttribute(colors, 3));
    return plane;
  }, []);
  return <mesh geometry={geometry} material={sandstone()} receiveShadow />;
}

/* Brass urns of marigolds along the approach. The camera passes between them. */
const urns = [[-1.75, 1.7], [1.75, 1.7], [-1.95, 4], [1.95, 4], [-2.3, 6.6], [2.3, 6.6]];

function Urns() {
  const pot = useMemo(() => turned([[0.12, 0], [0.24, 0.03], [0.14, 0.1], [0.3, 0.3], [0.34, 0.46], [0.22, 0.6], [0.3, 0.68], [0.27, 0.7]], { segments: 28, smooth: 3 }), []);
  const flowers = useMemo(() => urns.flatMap(([x, z], u) => Array.from({ length: 26 }, (_, i) => {
    const angle = i * 2.4;
    const r = Math.sqrt(i / 26) * 0.38;
    return [x + Math.cos(angle) * r, 0.92 + (0.38 - r) * 0.72 + (i % 3) * 0.02, z + Math.sin(angle) * r, 0.19, (i + u) % 5 === 0 ? 3 : i % 3];
  })), []);
  return (
    <>
      {urns.map(([x, z], i) => <mesh key={i} geometry={pot} material={gold()} position={[x, 0.12, z]} castShadow />)}
      {urns.map(([x, z], i) => (
        <mesh key={`base-${i}`} material={sandstone()} position={[x, 0.06, z]} receiveShadow castShadow>
          <PlinthGeometry />
        </mesh>
      ))}
      <Marigolds spots={flowers} />
    </>
  );
}

function PlinthGeometry() {
  return (
    <boxGeometry args={[0.62, 0.14, 0.62]} onUpdate={(geometry) => {
      if (!geometry.attributes.color) geometry.setAttribute("color", new Float32BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).fill(0.85), 3));
    }} />
  );
}

/* Flower strings hung along the great arch. */
const toran = cuspedArch({ width: 1.5, rise: 0.9, foils: 11, detail: 4 })
  .filter((_, i) => i % 3 === 1)
  .map((v, i) => [v.x, v.y + 1.44, 0.2, i % 2 ? 0.34 : 0.2]);

/** First scene: sunrise over the palace, then down its face and in at the gate. */
export default function PalaceScene() {
  use(palaceCore()); // before anything is made, so nothing is made twice
  const group = useRef(null);
  useFrame(() => { group.current.visible = here(); }, -2);
  return (
    <group ref={group}>
      <Palace />
      <Forecourt />
      <Urns />
      <Garland strings={toran} size={0.07} active={here} grow={() => cue("intro").p * 3 - 2} />
      <Birds from={[-13, 5, -9]} active={here} />
    </group>
  );
}
