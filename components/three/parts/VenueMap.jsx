"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { RingGeometry } from "three";
import { between, cue, settle } from "@/lib/cues";
import { useSlot } from "../InSlot";
import { turned } from "../lib/geometry";
import { enamelMaterial, gold, paintScaled, pearl, ruby } from "../lib/materials";
import { blossom, leaf } from "../lib/motifs";
import { inks } from "../lib/painter";
import { pointer } from "../lib/stage";
import { Beads } from "./Mandala";

const TAU = Math.PI * 2;

/** Painted parchment map. It is an ornament, so it names no real place. */
const parchment = () => enamelMaterial(paintScaled(768, 768, inks.matte("#f8e6c6", 0.4), (p) => {
  const river = new Path2D();
  river.moveTo(-20, 560);
  river.bezierCurveTo(200, 470, 260, 690, 470, 600);
  river.bezierCurveTo(600, 545, 660, 660, 800, 580);
  p.stroke(river, 58, inks.matte("#0f6f80", 0.3));
  p.stroke(river, 44, inks.matte("#5fb7bf", 0.25));
  const roads = [[[60, 60], [240, 240], [384, 384]], [[384, 384], [520, 250], [740, 190]], [[384, 384], [330, 560], [360, 780]], [[384, 384], [560, 440], [780, 420]], [[384, 384], [220, 400], [-10, 330]]];
  roads.forEach(([a, b, c]) => {
    const road = new Path2D();
    road.moveTo(...a);
    road.quadraticCurveTo(...b, ...c);
    p.stroke(road, 20, inks.matte("#c98f55", 0.6));
    p.stroke(road, 11, inks.matte("#fff8e8", 0.7));
  });
  for (let i = 0; i < 26; i++) {
    const x = 90 + ((i * 167) % 600);
    const y = 90 + ((i * 113) % 420);
    if (Math.hypot(x - 384, y - 384) < 110) continue;
    if (i % 3) p.at(x, y, () => leaf(p, 40, "#4f8a4a"));
    else {
      const house = new Path2D();
      house.rect(x - 17, y - 12, 34, 26);
      house.moveTo(x - 23, y - 12);
      house.lineTo(x, y - 36);
      house.lineTo(x + 23, y - 12);
      p.fill(house, inks.matte(i % 2 ? "#c8553a" : "#d98a3c", 0.7));
    }
  }
  p.at(384, 384, () => blossom(p, 62, "#b3124f", { petals: 12 }));
}), { envMapIntensity: 0.3 });

/** The map opens like an iris, and then the pin drops in and bounces. */
export default function VenueMap({ cueName }) {
  const slot = useSlot();
  const all = useRef(null);
  const pin = useRef(null);
  const rim = useRef(null);
  const pulse = useRef(null);
  const parts = useMemo(() => ({
    face: parchment(),
    disc: new RingGeometry(0, 1.15, 72, 1),
    pin: turned([[0, 0], [0.05, 0.12], [0.16, 0.34], [0.2, 0.5], [0.16, 0.66], [0.07, 0.73], [0, 0.74]], { segments: 28, smooth: 3 }),
  }), []);
  const full = useMemo(() => {
    const { position, uv } = parts.disc.attributes;
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 2.3 + 0.5, position.getY(i) / 2.3 + 0.5);
    return { position: position.array.slice(), uv: uv.array.slice() };
  }, [parts]);
  useEffect(() => () => {
    Object.values(parts.face).forEach((value) => value?.isTexture && value.dispose());
    Object.values(parts).forEach((part) => part.dispose());
  }, [parts]);

  useFrame(({ clock }) => {
    if (!slot.current.visible) return;
    const { p } = cue(cueName);
    const t = clock.elapsedTime;
    const open = settle(p, 0.58, 0.82, 0.7);
    all.current.visible = open > 0.001;
    /* Iris: the edge travels outwards while the painting stays where it is. */
    const { position, uv } = parts.disc.attributes;
    for (let i = 0; i < position.array.length; i++) position.array[i] = full.position[i] * open;
    for (let i = 0; i < uv.array.length; i++) uv.array[i] = 0.5 + (full.uv[i] - 0.5) * open;
    position.needsUpdate = true;
    uv.needsUpdate = true;
    rim.current.scale.set(Math.max(0.001, open), Math.max(0.001, open), 1);
    rim.current.rotation.z = (1 - open) * 4 + t * 0.12;
    all.current.rotation.set(pointer.y * 0.08, pointer.x * 0.12, 0);

    const fall = Math.min(1, Math.max(0, (p - 0.8) / 0.18));
    const bounce = fall < 0.55 ? (1 - (fall / 0.55) ** 2) * 2.6 : Math.abs(Math.sin(((fall - 0.55) / 0.45) * Math.PI)) * 0.34 * (1 - (fall - 0.55) / 0.6);
    pin.current.visible = fall > 0;
    pin.current.position.y = bounce + (fall >= 1 ? Math.abs(Math.sin(t * 2.2)) * 0.09 : 0);
    pin.current.rotation.y = t * 0.8;
    const ring = (t * 0.6) % 1;
    pulse.current.scale.setScalar(0.12 + ring * 0.5);
    pulse.current.material.opacity = fall >= 1 ? (1 - ring) * 0.8 : 0;
  });
  return (
    <group ref={all} position-z={0.14}>
      <mesh geometry={parts.disc} material={parts.face} receiveShadow />
      <group ref={rim}>
        <mesh material={gold()} castShadow><torusGeometry args={[1.17, 0.055, 12, 96]} /></mesh>
        <Beads radius={1.27} count={48} size={0.026} z={0} material={pearl()} />
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} material={ruby()} position={[Math.cos((i / 8) * TAU) * 1.17, Math.sin((i / 8) * TAU) * 1.17, 0.05]}><sphereGeometry args={[0.06, 14, 10]} /></mesh>
        ))}
      </group>
      <group ref={pin} position-z={0.2} rotation-x={0.25}>
        <mesh geometry={parts.pin} material={ruby()} castShadow />
        <mesh position={[0, 0.5, 0]} material={gold()}><torusGeometry args={[0.2, 0.025, 8, 28]} /></mesh>
      </group>
      <mesh ref={pulse} position-z={0.03}><torusGeometry args={[1, 0.05, 8, 48]} /><meshStandardMaterial color="#a30a2a" transparent /></mesh>
    </group>
  );
}
