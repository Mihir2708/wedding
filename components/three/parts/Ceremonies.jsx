"use client";

/** One small moving model for each ceremony, about 2.4 units across. */
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { DoubleSide, MeshStandardMaterial, Object3D } from "three";
import { cue, settle } from "@/lib/cues";
import { useSlot } from "../InSlot";
import { moulding, petalRelief, turned } from "../lib/geometry";
import { enamelMaterial, gold, paintScaled, pearl, ruby } from "../lib/materials";
import { blossom } from "../lib/motifs";
import { inks } from "../lib/painter";
import Flames from "./Flame";
import Garland from "./Garland";
import { paintPetal } from "./Mandala";
import Marigolds from "./Marigolds";

const TAU = Math.PI * 2;

/** Runs `animate(grown, time)` while the model is on screen. */
function useModel(cueName, animate) {
  const slot = useSlot();
  useFrame(({ clock }) => {
    if (slot.current.visible) animate(settle(cue(cueName).p, 0.2, 0.75, 1.2), clock.elapsedTime);
  });
}

const useParts = (create) => {
  const [parts] = useState(create);
  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose?.()), [parts]);
  return parts;
};

const glossy = (color, extra) => new MeshStandardMaterial({ color, roughness: 0.4, envMapIntensity: 0.6, side: DoubleSide, ...extra });
const petal = (width, dome = 0.12, curl = 0.2) => petalRelief({ length: 1, width, dome, curl, along: 9, across: 6 });

/** Rings of petals that open from bud to flower as `open` runs 0 → 1. */
function PetalRings({ rings, geometry, materials, state, spin = 0 }) {
  const meshes = useRef([]);
  const dummy = useMemo(() => { const o = new Object3D(); o.rotation.order = "ZXY"; return o; }, []);
  const slot = useSlot();
  useFrame(({ clock }) => {
    if (!slot.current.visible) return;
    rings.forEach(([count, radius, length, width, tilt, z], r) => {
      const open = Math.max(0, Math.min(1.1, state.current * 1.7 - r * 0.2));
      const breath = Math.sin(clock.elapsedTime * 1.1 - r * 0.5) * 0.05;
      for (let i = 0; i < count; i++) {
        const angle = ((i + (r % 2) / 2) / count) * TAU + clock.elapsedTime * spin * (r % 2 ? -1 : 1);
        dummy.position.set(-Math.sin(angle) * radius * open, Math.cos(angle) * radius * open, z);
        dummy.rotation.set(tilt + breath + (1 - open) * 1.1, 0, angle);
        dummy.scale.set(width * open, length * open, length * open).addScalar(0.0001);
        dummy.updateMatrix();
        meshes.current[r].setMatrixAt(i, dummy.matrix);
      }
      meshes.current[r].instanceMatrix.needsUpdate = true;
    });
  });
  return rings.map(([count], r) => (
    <instancedMesh key={r} ref={(node) => { if (node) meshes.current[r] = node; }} args={[geometry, materials[r % materials.length], count]} frustumCulled={false} castShadow receiveShadow />
  ));
}

/* Ganesh Sthapana: a kalash rises turning, crowned with leaves and coconut. */
function Kalash({ cueName }) {
  const all = useRef(null);
  const p = useParts(() => ({
    pot: turned([[0, -0.95], [0.34, -0.93], [0.3, -0.86], [0.42, -0.8], [0.74, -0.5], [0.82, -0.16], [0.7, 0.14], [0.42, 0.32], [0.36, 0.42], [0.52, 0.52], [0.48, 0.55], [0.3, 0.46]], { segments: 48, smooth: 3 }),
    nut: turned([[0, 0.38], [0.24, 0.44], [0.33, 0.64], [0.28, 0.88], [0.14, 1.08], [0.03, 1.22], [0, 1.25]], { segments: 24, smooth: 3, ribs: 9, ribDepth: 0.05 }),
    leaf: petal(0.4, 0.1, 0.35),
    green: glossy("#1f7a3a"),
    husk: glossy("#8a5a2b", { roughness: 0.9 }),
  }));
  useModel(cueName, (grown, t) => {
    all.current.position.y = (grown - 1) * 2.4 + Math.sin(t * 0.9) * 0.05;
    all.current.rotation.y = (1 - grown) * 6 + t * 0.35;
    all.current.scale.setScalar(Math.max(0.01, grown));
  });
  return (
    <group ref={all}>
      <mesh geometry={p.pot} material={gold()} castShadow receiveShadow />
      <mesh geometry={p.nut} material={p.husk} castShadow />
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position-y={0.46} rotation-y={(i / 9) * TAU}>
          <mesh geometry={p.leaf} material={p.green} position-z={0.3} rotation-x={0.75} scale={0.72} castShadow />
        </group>
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} material={i % 2 ? ruby() : pearl()} position={[Math.sin((i / 16) * TAU) * 0.83, -0.2, Math.cos((i / 16) * TAU) * 0.83]}><sphereGeometry args={[0.05, 12, 8]} /></mesh>
      ))}
    </group>
  );
}

/* Mehndi: henna patterns bloom outwards ring by ring. */
function Henna({ cueName }) {
  const state = useRef(0);
  const p = useParts(() => ({ petal: petal(1, 0.1, 0.08), dark: enamelMaterial(paintPetal(["#3b1206", "#7a2b10", "#c8692c"])), warm: enamelMaterial(paintPetal(["#7a2b10", "#b4521c", "#f0a24a"])) }));
  useModel(cueName, (grown) => { state.current = grown; });
  return (
    <group>
      <PetalRings state={state} geometry={p.petal} materials={[p.dark, p.warm]} spin={0.1} rings={[[22, 0.74, 0.42, 0.3, -0.05, 0], [18, 0.56, 0.4, 0.27, -0.1, 0.05], [14, 0.38, 0.38, 0.24, -0.15, 0.1], [10, 0.22, 0.32, 0.2, -0.22, 0.15], [7, 0.08, 0.24, 0.15, -0.3, 0.2]]} />
      <mesh material={gold()} position-z={0.28} scale={[1, 1, 0.6]}><sphereGeometry args={[0.12, 20, 14]} /></mesh>
    </group>
  );
}

/* Haldi: marigolds pour down into a brass bowl of turmeric. */
function Turmeric({ cueName }) {
  const bowl = useRef(null);
  const shower = useRef(null);
  const slot = useSlot();
  const dummy = useMemo(() => new Object3D(), []);
  const { heap, falling } = useMemo(() => ({
    heap: Array.from({ length: 34 }, (_, i) => { const r = Math.sqrt(i / 34) * 0.68; return [Math.cos(i * 2.4) * r, -0.42 + (0.68 - r) * 0.4, Math.sin(i * 2.4) * r * 0.9 + 0.1, 0.27, i % 3]; }),
    falling: Array.from({ length: 22 }, (_, i) => [0, 0, 0, 0.2, i % 5 === 4 ? 4 : i % 3]),
  }), []);
  const p = useParts(() => ({ bowl: turned([[0, -1], [0.3, -0.98], [0.26, -0.9], [0.62, -0.74], [0.88, -0.5], [0.96, -0.36], [0.9, -0.35], [0.7, -0.52], [0, -0.6]], { segments: 48, smooth: 3, ribs: 24, ribDepth: 0.03 }) }));
  useModel(cueName, (grown, t) => {
    bowl.current.scale.setScalar(Math.max(0.01, grown));
    bowl.current.rotation.set(0.25, Math.sin(t * 0.5) * 0.3, Math.sin(t * 0.8) * 0.03);
    for (let i = 0; i < 22; i++) {
      const cycle = (t * 0.42 + i / 22) % 1;
      const y = 1.5 - cycle * cycle * 1.85;
      dummy.position.set(Math.sin(i * 5.1) * 0.62 + Math.sin(t + i) * 0.05, y, Math.cos(i * 3.3) * 0.4 + 0.25);
      dummy.rotation.set(t * 2 + i, t * 1.6 + i * 2, i);
      dummy.scale.setScalar(Math.max(0, grown) * 0.2 * Math.min(1, cycle * 6) * Math.min(1, (1 - cycle) * 8));
      dummy.updateMatrix();
      shower.current.setMatrixAt(i, dummy.matrix);
    }
    shower.current.instanceMatrix.needsUpdate = slot.current.visible;
  });
  return (
    <>
      <group ref={bowl}><mesh geometry={p.bowl} material={gold()} castShadow receiveShadow /><Marigolds spots={heap} /></group>
      <Marigolds meshRef={shower} spots={falling} />
    </>
  );
}

/* Sangeet: a dhol played by two sticks, each beat sending out a ring. */
function Dhol({ cueName }) {
  const drum = useRef(null);
  const sticks = useRef([]);
  const waves = useRef([]);
  const p = useParts(() => ({
    shell: turned([[0.46, -0.72], [0.56, -0.5], [0.64, -0.2], [0.66, 0], [0.64, 0.2], [0.56, 0.5], [0.46, 0.72]], { segments: 40, smooth: 3 }).rotateZ(Math.PI / 2),
    wood: enamelMaterial(paintScaled(512, 256, inks.enamel("#0f6f80", 0.4), (q) => {
      for (let i = 0; i < 8; i++) q.at(32 + i * 64, 128, () => blossom(q, 28, i % 2 ? "#e89a06" : "#c81e63", { petals: 8 }));
      [18, 238].forEach((y) => { const line = new Path2D(); line.moveTo(0, y); line.lineTo(512, y); q.stroke(line, 12, inks.gold); });
    })),
    rope: moulding(Array.from({ length: 33 }, (_, i) => ({ x: i % 2 ? 0.62 : -0.62, y: (i / 32) * TAU })), 0.014, { sides: 5 }),
    skin: glossy("#fff0d6", { roughness: 0.8 }),
  }));
  /* Bend the flat zigzag rope around the barrel. */
  useMemo(() => {
    const { position } = p.rope.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const angle = position.getY(i);
      const r = 0.68 - (Math.abs(x) / 0.72) ** 2 * 0.16 + position.getZ(i);
      position.setXYZ(i, x, Math.cos(angle) * r, Math.sin(angle) * r);
    }
    p.rope.computeVertexNormals();
  }, [p]);
  useModel(cueName, (grown, t) => {
    /* Garba rhythm: strong, light, light, strong */
    const beat = (t * 1.9) % 4;
    const hit = Math.exp(-(beat % 1) * 7) * [1, 0.5, 0.55, 0.9][Math.floor(beat)];
    drum.current.scale.setScalar(Math.max(0.01, grown) * (1 + hit * 0.07));
    drum.current.rotation.set(0.35 + hit * 0.08, -0.5 + Math.sin(t * 0.95) * 0.12, 0.16 + Math.sin(t * 1.9) * 0.05);
    sticks.current.forEach((stick, i) => { stick.rotation.z = (i ? -1 : 1) * (0.5 - Math.exp(-((beat + (i ? 0 : 1)) % 2) * 5) * 0.55); });
    waves.current.forEach((wave, i) => {
      const age = (t * 0.95 + i / 3) % 1;
      wave.scale.setScalar(Math.max(0.01, grown) * (0.75 + age * 0.75));
      wave.material.opacity = (1 - age) * 0.6 * Math.min(1, age * 5) * Math.min(1, grown);
    });
  });
  return (
    <>
      <group ref={drum}>
        <mesh geometry={p.shell} material={p.wood} castShadow receiveShadow />
        <mesh geometry={p.rope} material={pearl()} />
        {[-1, 1].map((s, i) => (
          <group key={s} position-x={s * 0.72}>
            <mesh rotation-z={Math.PI / 2} material={p.skin}><cylinderGeometry args={[0.47, 0.47, 0.03, 32]} /></mesh>
            <mesh rotation-y={Math.PI / 2} material={gold()}><torusGeometry args={[0.47, 0.045, 10, 36]} /></mesh>
            <group position={[s * 0.5, 0.62, 0.3]} ref={(node) => { if (node) sticks.current[i] = node; }}>
              <mesh position={[-s * 0.2, -0.28, 0]} rotation-z={-s * 0.6} material={gold()} castShadow><cylinderGeometry args={[0.022, 0.035, 0.75, 10]} /></mesh>
            </group>
          </group>
        ))}
      </group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position-z={-0.3} ref={(node) => { if (node) waves.current[i] = node; }}>
          <torusGeometry args={[0.9, 0.012, 8, 64]} />
          <meshStandardMaterial color="#d9962e" metalness={0.8} roughness={0.35} transparent />
        </mesh>
      ))}
    </>
  );
}

/* Jaan: the groom's parasol turns above strings of flowers. */
function Parasol({ cueName }) {
  const all = useRef(null);
  const top = useRef(null);
  const grownRef = useRef(0);
  const slot = useSlot();
  const p = useParts(() => {
    const canopy = turned([[0.001, 0.92], [0.22, 0.86], [0.55, 0.66], [0.86, 0.34], [1.02, 0.06]], { segments: 64, smooth: 4 });
    const { position } = canopy.attributes;
    for (let i = 0; i < position.count; i++) {
      const r = Math.hypot(position.getX(i), position.getZ(i));
      const a = Math.atan2(position.getZ(i), position.getX(i));
      position.setY(i, position.getY(i) - Math.abs(Math.sin(a * 6)) * r * r * 0.12);
    }
    canopy.computeVertexNormals();
    return {
      canopy,
      silk: enamelMaterial(paintScaled(1024, 256, { color: "#b3142f", metal: 0, rough: 0.5, height: 0.4 }, (q) => {
        for (let i = 0; i < 12; i++) {
          const stripe = new Path2D();
          stripe.rect(i * 85.33, 0, 42, 256);
          if (i % 2) q.fill(stripe, { color: "#e57a10", metal: 0, rough: 0.5, height: 0.4 });
          q.at(i * 85.33 + 21, 90, () => blossom(q, 20, "#ffd36a", { petals: 8 }));
        }
        const hem = new Path2D();
        hem.rect(0, 0, 1024, 26);
        q.fill(hem, inks.gold);
      }), { side: DoubleSide }),
    };
  });
  const strings = useMemo(() => Array.from({ length: 12 }, (_, i) => [Math.sin((i / 12) * TAU) * 1, 0.02, Math.cos((i / 12) * TAU) * 1, i % 2 ? 0.55 : 0.32]), []);
  useModel(cueName, (grown, t) => {
    grownRef.current = grown;
    all.current.position.set((1 - grown) * -2.6, Math.abs(Math.sin(t * 1.7)) * 0.08 - 0.05, 0);
    all.current.rotation.set(0.3, 0, Math.sin(t * 1.7) * 0.07);
    top.current.rotation.y = t * 0.7;
    all.current.scale.setScalar(Math.max(0.01, grown) * 0.95);
  });
  return (
    <group ref={all}>
      <group ref={top}>
        <mesh geometry={p.canopy} material={p.silk} castShadow receiveShadow />
        <Garland strings={strings} size={0.085} active={() => slot.current.visible} grow={() => grownRef.current} />
      </group>
      <mesh material={gold()} position-y={-0.05} castShadow><cylinderGeometry args={[0.025, 0.03, 2.1, 10]} /></mesh>
      <mesh material={gold()} position-y={1.02} scale={[1, 1.6, 1]}><sphereGeometry args={[0.07, 16, 12]} /></mesh>
    </group>
  );
}

/* Lagna: sacred fire, with seven lamps for the seven steps circling it. */
function SacredFire({ cueName }) {
  const all = useRef(null);
  const orbit = useRef(null);
  const grownRef = useRef(0);
  const p = useParts(() => ({ diya: turned([[0, -0.08], [0.1, -0.07], [0.2, 0.02], [0.22, 0.06], [0.17, 0.05], [0, 0]], { segments: 24, smooth: 3 }), clay: glossy("#b4552c", { roughness: 0.85 }) }));
  const fire = useMemo(() => (t) => [[0, 0, 0, 1.25], [-0.2, 0, 0.1, 0.85], [0.21, 0, 0.08, 0.95], [-0.08, 0, 0.22, 0.6], [0.11, 0, 0.24, 0.52]].map(([x, y, z, s], i) => [
    x + Math.sin(t * 3 + i * 2) * 0.03, y - 0.28, z, s * Math.max(0.01, grownRef.current) * (1 + Math.sin(t * 5 + i * 1.3) * 0.08),
  ]), []);
  const lamps = useMemo(() => Array.from({ length: 7 }, (_, i) => [Math.sin((i / 7) * TAU) * 1.02, 0.05, Math.cos((i / 7) * TAU) * 1.02, 0.24]), []);
  useModel(cueName, (grown, t) => {
    grownRef.current = grown;
    all.current.scale.setScalar(Math.max(0.01, grown));
    all.current.rotation.set(0.42, 0, 0);
    orbit.current.rotation.y = t * 0.55 + (1 - grown) * 5;
  });
  return (
    <group ref={all} position-y={-0.15}>
      {[[1.15, -0.62], [0.92, -0.46], [0.72, -0.3]].map(([w, y], i) => (
        <mesh key={i} material={i === 1 ? gold() : p.clay} position-y={y} rotation-y={Math.PI / 4} castShadow receiveShadow><boxGeometry args={[w, 0.17, w]} /></mesh>
      ))}
      <Flames spots={fire} />
      <group ref={orbit} position-y={-0.62}>
        {lamps.map(([x, , z], i) => <mesh key={i} geometry={p.diya} material={gold()} position={[x, 0, z]} castShadow />)}
        <Flames spots={lamps} />
      </group>
    </group>
  );
}

/* Ashirwad: a lotus opens around a pearl. */
function Lotus({ cueName }) {
  const all = useRef(null);
  const state = useRef(0);
  const p = useParts(() => ({ petal: petal(1, 0.16, 0.3), pink: glossy("#ea5b8c"), pale: glossy("#ffb3c9"), white: glossy("#ffe9ee") }));
  useModel(cueName, (grown, t) => {
    state.current = grown;
    all.current.rotation.set(-0.35 + Math.sin(t * 0.6) * 0.06, Math.sin(t * 0.45) * 0.14, 0);
  });
  return (
    <group ref={all}>
      <PetalRings state={state} geometry={p.petal} materials={[p.pink, p.pink, p.pale, p.white]} rings={[[12, 0.2, 0.92, 0.5, 0.12, 0], [10, 0.16, 0.78, 0.46, 0.36, 0.06], [8, 0.12, 0.6, 0.4, 0.66, 0.1], [6, 0.08, 0.42, 0.32, 0.95, 0.14]]} />
      <mesh material={gold()} position-z={0.18}><sphereGeometry args={[0.13, 20, 14]} /></mesh>
      <mesh material={pearl()} position-z={0.32}><sphereGeometry args={[0.075, 18, 12]} /></mesh>
    </group>
  );
}

const models = { kalash: Kalash, mehndi: Henna, marigold: Turmeric, dhol: Dhol, toran: Parasol, mandap: SacredFire, lotus: Lotus };

export default function Ceremony({ motif, cueName }) {
  const Model = models[motif] ?? Lotus;
  return <Model cueName={cueName} />;
}
