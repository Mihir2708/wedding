"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { ExtrudeGeometry, MeshStandardMaterial, Shape } from "three";
import { turned } from "../lib/geometry";
import { enamelMaterial, gold, paintScaled } from "../lib/materials";
import { blossom, dotsAlong } from "../lib/motifs";
import { inks } from "../lib/painter";
import { stage } from "../lib/stage";

let kit;
/** Camel modelled in relief: rounded body, jointed legs and Kutchi blanket. */
function camelKit() {
  if (kit) return kit;
  const body = new Shape();
  body.moveTo(-0.8, 1.2);
  body.bezierCurveTo(-0.62, 1.4, -0.5, 1.42, -0.4, 1.5);
  body.bezierCurveTo(-0.26, 1.7, -0.2, 1.96, -0.06, 1.97);
  body.bezierCurveTo(0.1, 1.96, 0.14, 1.62, 0.32, 1.48);
  body.bezierCurveTo(0.5, 1.38, 0.64, 1.28, 0.78, 1.27);
  body.bezierCurveTo(0.98, 1.3, 1.02, 1.62, 1.06, 1.92);
  body.bezierCurveTo(1.07, 2.06, 1.1, 2.14, 1.17, 2.17);
  body.bezierCurveTo(1.28, 2.19, 1.38, 2.1, 1.5, 2.06);
  body.bezierCurveTo(1.62, 2.03, 1.67, 1.94, 1.61, 1.88);
  body.bezierCurveTo(1.53, 1.83, 1.4, 1.88, 1.32, 1.84);
  body.bezierCurveTo(1.26, 1.7, 1.28, 1.36, 1.14, 1.12);
  body.bezierCurveTo(1.02, 0.92, 0.82, 0.84, 0.62, 0.84);
  body.bezierCurveTo(0.3, 0.86, 0.05, 0.78, -0.2, 0.84);
  body.bezierCurveTo(-0.45, 0.94, -0.62, 0.86, -0.78, 0.94);
  body.bezierCurveTo(-0.88, 1.0, -0.88, 1.12, -0.8, 1.2);
  const soft = (depth, bevel) => ({ depth, bevelEnabled: true, bevelSize: bevel * 0.7, bevelThickness: bevel, bevelSegments: 6, curveSegments: 12 });

  const cloth = new Shape();
  cloth.moveTo(-0.5, 0.86);
  cloth.lineTo(-0.44, 1.5);
  cloth.bezierCurveTo(-0.28, 1.72, -0.22, 2.06, -0.06, 2.07);
  cloth.bezierCurveTo(0.12, 2.06, 0.16, 1.7, 0.36, 1.52);
  cloth.lineTo(0.42, 0.86);
  cloth.quadraticCurveTo(-0.04, 0.72, -0.5, 0.86);
  const blanket = new ExtrudeGeometry(cloth, { depth: 0.42, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -0.21);
  const { position, uv } = blanket.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, (position.getX(i) + 0.55) / 1.05, (position.getY(i) - 0.72) / 1.38);

  kit = {
    body: new ExtrudeGeometry(body, soft(0.1, 0.15)).translate(0, 0, -0.05),
    blanket,
    thigh: turned([[0, 0.12], [0.13, 0.06], [0.15, -0.08], [0.09, -0.3], [0.06, -0.46], [0.07, -0.5], [0, -0.53]], { segments: 14, smooth: 2 }),
    shin: turned([[0, 0.05], [0.07, 0], [0.045, -0.12], [0.036, -0.32], [0.05, -0.38], [0.095, -0.43], [0.1, -0.46], [0, -0.46]], { segments: 14, smooth: 2 }),
    hide: new MeshStandardMaterial({ color: "#c98a4a", roughness: 0.85, envMapIntensity: 0.4 }),
    cloth: enamelMaterial(paintScaled(512, 640, { color: "#8f1029", metal: 0, rough: 0.75, height: 0.4 }, (p) => {
      [["#e07a10", 40, 60], ["#0f6f80", 150, 50], ["#b3124f", 250, 70], ["#e07a10", 380, 50], ["#0c6b4c", 490, 60]].forEach(([color, y, h], row) => {
        const band = new Path2D();
        band.rect(0, y, 512, h);
        p.fill(band, { color, metal: 0, rough: 0.75, height: 0.5 });
        p.stroke(band, 4, inks.gold);
        for (let i = 0; i < 8; i++) p.at(32 + i * 64, y + h / 2, () => blossom(p, h * 0.36, row % 2 ? "#ffe2a0" : "#fff6e6", { petals: 6 }));
      });
      [120, 225, 350, 465, 585].forEach((y) => dotsAlong(p, [[0, y], [512, y]], 20, 5, { color: "#dfeaf2", metal: 1, rough: 0.12, height: 0.8 }));
    })),
  };
  return kit;
}

const hips = [[-0.58, 0.13], [-0.58, -0.13], [0.62, 0.13], [0.62, -0.13]];
/* A camel paces: both legs on one side move together. */
const beats = [0, Math.PI, 0.5, Math.PI + 0.5];

/** `walk` 0 stands still with a turning head, 1 is a full stride. */
export default function Camel({ walk = 1, phase = 0, ...props }) {
  const legs = useRef([]);
  const shins = useRef([]);
  const all = useRef(null);
  const tail = useRef(null);
  const p = useMemo(() => camelKit(), []);
  useFrame(({ clock }) => {
    if (stage.world !== "village") return;
    const t = clock.elapsedTime * 2.6 + phase;
    legs.current.forEach((leg, i) => {
      const s = Math.sin(t + beats[i]);
      leg.rotation.z = s * 0.42 * walk;
      shins.current[i].rotation.z = -Math.max(0, Math.cos(t + beats[i])) * 0.75 * walk;
    });
    all.current.position.y = Math.abs(Math.sin(t)) * 0.035 * walk + Math.sin(t * 0.4) * 0.008;
    all.current.rotation.z = Math.sin(t * 2 + 0.6) * 0.018 * walk + Math.sin(t * 0.25) * 0.012;
    all.current.rotation.x = Math.sin(t) * 0.03 * walk;
    tail.current.rotation.x = Math.sin(t * 0.9) * 0.35;
  });
  return (
    <group {...props}>
      <group ref={all}>
        <mesh geometry={p.body} material={p.hide} castShadow receiveShadow />
        <mesh geometry={p.blanket} material={p.cloth} castShadow receiveShadow />
        {[-0.46, -0.27, -0.06, 0.16, 0.38].flatMap((x) => [-1, 1].map((s) => (
          <mesh key={`${x}${s}`} material={gold()} position={[x, 0.76 + Math.abs(x + 0.04) * 0.18, s * 0.24]} scale={[1, 2.2, 1]}><sphereGeometry args={[0.032, 10, 8]} /></mesh>
        )))}
        <mesh material={gold()} position={[0.04, 2.1, 0]} scale={[1.5, 0.7, 1]}><sphereGeometry args={[0.12, 18, 12]} /></mesh>
        {[[1.18, 1.52, 0.27]].map(([x, y, r], i) => (
          <mesh key={i} material={gold()} position={[x, y, 0]} rotation={[Math.PI / 2, 0.4, 0]} scale={[0.95, 1.05, 1]}><torusGeometry args={[r, 0.028, 8, 28]} /></mesh>
        ))}
        {[-1, 1].map((s) => <mesh key={s} position={[1.3, 2.06, s * 0.185]}><sphereGeometry args={[0.04, 12, 10]} /><meshStandardMaterial color="#1a0d06" roughness={0.2} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={`ear${s}`} material={p.hide} position={[1.12, 2.24, s * 0.1]} rotation-z={0.4} scale={[0.6, 1.5, 0.5]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>)}
        <group ref={tail} position={[-0.86, 1.12, 0]}>
          <mesh material={p.hide} position-y={-0.2} rotation-z={-0.18}><cylinderGeometry args={[0.035, 0.018, 0.42, 8]} /></mesh>
          <mesh material={gold()} position={[-0.05, -0.44, 0]} scale={[1, 1.8, 1]}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
        </group>
      </group>
      {hips.map(([x, z], i) => (
        <group key={i} position={[x, 0.95, z]} ref={(node) => { if (node) legs.current[i] = node; }}>
          <mesh geometry={p.thigh} material={p.hide} castShadow />
          <group position-y={-0.49} ref={(node) => { if (node) shins.current[i] = node; }}>
            <mesh geometry={p.shin} material={p.hide} castShadow />
            <mesh material={gold()} position-y={-0.35} rotation-x={Math.PI / 2}><torusGeometry args={[0.055, 0.014, 6, 16]} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
