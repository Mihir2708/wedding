"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { DoubleSide, MathUtils, MeshStandardMaterial, Object3D } from "three";
import { between } from "@/lib/cues";
import InTrack from "../InTrack";
import { moulding, petalRelief, turned } from "../lib/geometry";
import { gold, pearl, ruby } from "../lib/materials";
import { Pendulum } from "../lib/pendulum";
import { stage, useHomeView } from "../lib/stage";
import Chain from "./Chain";
import Flames from "./Flame";

const TAU = Math.PI * 2;

/** Brass peacock with an enamel tail, standing inside the lamp ring. */
function Peacock() {
  const tail = useRef(null);
  const parts = useMemo(() => ({
    feather: petalRelief({ length: 1, width: 0.3, dome: 0.1, curl: 0.12, along: 8, across: 4 }),
    body: turned([[0, -0.3], [0.1, -0.26], [0.18, -0.12], [0.19, 0.02], [0.13, 0.16], [0.07, 0.28], [0.05, 0.42], [0.07, 0.5], [0.055, 0.58], [0, 0.62]], { segments: 20, smooth: 3 }),
    crest: moulding([{ x: 0, y: 0 }, { x: 0.02, y: 0.07 }, { x: 0.05, y: 0.13 }], 0.006, { sides: 5 }),
    blue: new MeshStandardMaterial({ color: "#0b5aa8", metalness: 0.55, roughness: 0.22 }),
    green: new MeshStandardMaterial({ color: "#0c8a6e", metalness: 0.5, roughness: 0.28, side: DoubleSide }),
  }), []);
  const dummy = useMemo(() => new Object3D(), []);
  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose()), [parts]);
  useFrame(({ clock }) => {
    /* The tail opens and closes slowly, like a bird showing off. */
    const fan = 0.72 + Math.sin(clock.elapsedTime * 0.55) * 0.28;
    let n = 0;
    [[13, 0.62, 0], [11, 0.48, 0.02], [9, 0.34, 0.04]].forEach(([count, length, z]) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / (count - 1) - 0.5) * 3.3 * fan;
        dummy.position.set(0, -0.12, -0.08 + z);
        dummy.rotation.set(-0.12, 0, angle);
        dummy.scale.set(length, length, length * 0.6);
        dummy.updateMatrix();
        tail.current.setMatrixAt(n++, dummy.matrix);
      }
    });
    tail.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={tail} args={[parts.feather, parts.green, 33]} frustumCulled={false} castShadow />
      <mesh geometry={parts.body} material={parts.blue} castShadow scale={[1, 1, 0.85]} />
      <mesh position={[0, 0.53, 0.07]} rotation-x={Math.PI / 2} material={gold()}><coneGeometry args={[0.022, 0.1, 8]} /></mesh>
      {[-0.35, 0, 0.35].map((r) => (
        <group key={r} position-y={0.58} rotation-z={r}>
          <mesh geometry={parts.crest} material={gold()} />
          <mesh position={[0.05, 0.14, 0]} material={gold()}><sphereGeometry args={[0.015, 8, 6]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.04, 0.17]} material={ruby()}><sphereGeometry args={[0.035, 12, 8]} /></mesh>
    </group>
  );
}

/**
 * Peacock lamp on a long chain. It is lowered in at the first ceremony, hangs
 * between the scrolls all the way down the section, and is drawn up at the end.
 */
export default function PeacockLamp({ track, scale = 0.72 }) {
  const { width, height } = useHomeView();
  const screenWidth = useThree((state) => state.size.width);
  const portrait = screenWidth < 768; // the same width at which the scrolls stack
  const hang = useRef(null);
  const lamp = useRef(null);
  const chain = useRef(null);
  const swing = useMemo(() => new Pendulum({ stiffness: 7, damping: 0.55, breeze: 0.3 }), []);
  const parts = useMemo(() => ({
    bowl: turned([[0, -0.2], [0.05, -0.18], [0.03, -0.12], [0.2, -0.08], [0.44, 0.02], [0.52, 0.12], [0.46, 0.13], [0.3, 0.07], [0, 0.05]], { segments: 40, smooth: 3 }),
    ring: moulding(Array.from({ length: 40 }, (_, i) => ({ x: Math.cos((i / 40) * TAU) * 0.72, y: Math.sin((i / 40) * TAU) * 0.86 })), 0.032, { closed: true }),
  }), []);
  const wicks = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * TAU + 0.45;
    return [Math.sin(angle) * 0.46, -0.72, Math.cos(angle) * 0.46, 0.2];
  }), []);
  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose()), [parts]);

  const size = portrait ? 0.42 : Math.min(scale, width * 0.075);
  const animate = (_, time, delta, { size: screen }) => {
    const element = document.querySelector(`[data-track="${track}"]`);
    const { top, height: tall } = element.getBoundingClientRect();
    const through = MathUtils.clamp((screen.height * 0.6 - top) / (tall - screen.height * 0.2), 0, 1);
    /* Pinned to the screen for the whole section, not to its first screen. */
    const lowered = between(through, 0.075, 0.13) - between(through, 0.93, 1);
    hang.current.parent.position.y = 0;
    swing.step(time, delta);
    hang.current.position.set(portrait ? width * 0.36 : Math.sin(through * 7 * Math.PI) * width * 0.035, // leans away from each scroll
      height / 2 + 0.6 + (1 - lowered) * 4.4, portrait ? -0.45 : 0.25);
    hang.current.rotation.set(swing.x * 0.55, 0, swing.z * 0.7);
    const drop = portrait ? 1.6 : 2.5 + through * 2.1 + Math.sin(through * 7 * TAU) * 0.35;
    lamp.current.position.y = -drop;
    chain.current.position.y = -drop + size * 1.02 + 6; // its last link meets the lamp
    lamp.current.rotation.y = Math.sin(time * 0.4) * 0.5 + through * 9;
    const flat = hang.current;
    Object.assign(stage.glow, {
      x: flat.position.x + Math.sin(flat.rotation.z) * drop, y: flat.position.y - drop - 0.4, z: 1.1,
      intensity: (5 + Math.sin(time * 9) * 0.35 + Math.sin(time * 14) * 0.25) * lowered, color: "#ffb04a",
    });
  };

  return (
    <InTrack name={track} onFrame={animate}>
      <group ref={hang}>
        <group ref={chain}><Chain length={6} link={0.04} /></group>
        <group ref={lamp} scale={size}>
          <mesh geometry={parts.ring} material={gold()} castShadow />
          <mesh position-y={0.93} material={gold()}><sphereGeometry args={[0.1, 18, 12]} /></mesh>
          <group position-y={-0.1} scale={0.95}><Peacock /></group>
          <mesh geometry={parts.bowl} material={gold()} position-y={-0.82} castShadow />
          <Flames spots={wicks} />
          {Array.from({ length: 9 }, (_, i) => {
            const angle = (i / 9) * TAU;
            return <mesh key={i} material={pearl()} position={[Math.sin(angle) * 0.44, -0.98, Math.cos(angle) * 0.44]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.035, 10, 8]} /></mesh>;
          })}
          <mesh position-y={-1.1} material={ruby()} scale={[1, 1.7, 1]}><sphereGeometry args={[0.07, 14, 10]} /></mesh>
        </group>
      </group>
    </InTrack>
  );
}
