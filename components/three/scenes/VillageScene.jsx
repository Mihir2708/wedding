"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, Color, DoubleSide, Float32BufferAttribute, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from "three";
import { between, cue } from "@/lib/cues";
import { moulding, petalRelief, turned } from "../lib/geometry";
import { enamelMaterial, gold, paintScaled } from "../lib/materials";
import { blossom, dotsAlong, leaf } from "../lib/motifs";
import { inks } from "../lib/painter";
import { getQuality } from "../lib/quality";
import { stage } from "../lib/stage";
import Birds from "../parts/Birds";
import Camel from "../parts/Camel";
import Flames from "../parts/Flame";
import Garland from "../parts/Garland";
import Marigolds from "../parts/Marigolds";

const TAU = Math.PI * 2;
const here = () => stage.world === "village";
const noise = (i, k) => Math.abs(Math.sin((i + 1) * 12.9898 * k) * 43758.5453) % 1;

/* ───────── Huts ───────── */

/** Mud wall with white lippan relief and tiny mirrors, as in Kutch. */
const wallMaterial = (ground, accent) => enamelMaterial(paintScaled(2048, 512, inks.matte(ground, 0.35), (p) => {
  const white = inks.matte("#fffaf0", 0.85);
  const mirror = { color: "#e4eef5", metal: 1, rough: 0.08, height: 0.95 };
  const band = (y, h, color) => {
    const path = new Path2D();
    path.rect(0, y, 2048, h);
    p.fill(path, inks.matte(color, 0.45));
  };
  band(0, 46, accent);
  band(428, 84, accent);
  [52, 122, 420].forEach((y) => { const line = new Path2D(); line.moveTo(0, y); line.lineTo(2048, y); p.stroke(line, 8, white); });
  for (let i = 0; i < 32; i++) {
    const x = i * 64;
    const tooth = new Path2D();
    tooth.moveTo(x, 116);
    tooth.lineTo(x + 32, 62);
    tooth.lineTo(x + 64, 116);
    p.stroke(tooth, 7, white);
    p.dot(x + 32, 98, 8, mirror);
    p.dot(x, 72, 6, inks.matte(accent, 0.7));
    p.at(x + 32, 470, () => blossom(p, 24, i % 2 ? "#fff6e6" : "#e89a06", { petals: 6, line: 0 }));
  }
  for (let i = 0; i < 8; i++) {
    p.at(128 + i * 256, 270, () => {
      for (let r = 0; r < 3; r++) {
        const ring = new Path2D();
        ring.arc(0, 0, 34 + r * 30, 0, TAU);
        p.stroke(ring, 7, white);
        const n = 10 + r * 6;
        for (let k = 0; k < n; k++) p.dot(Math.cos((k / n) * TAU) * (49 + r * 30), Math.sin((k / n) * TAU) * (49 + r * 30), 5.5, k % 2 ? mirror : inks.matte(accent, 0.8));
      }
      blossom(p, 28, "#c8442f", { petals: 8, line: 0 });
      p.dot(0, 0, 9, mirror);
    });
    p.at(i * 256, 400, () => {
      p.at(0, 0, () => leaf(p, 110, "#2f7d4a"), {});
      [-0.5, 0.5].forEach((a) => p.at(0, -30, () => leaf(p, 84, "#2f7d4a"), { rotate: a }));
      p.at(0, -150, () => blossom(p, 26, "#e2540e", { petals: 8, line: 0 }));
    });
  }
}), { envMapIntensity: 0.45 });

const thatchMaterial = () => enamelMaterial(paintScaled(1024, 512, inks.matte("#c79143", 0.4), (p) => {
  for (let i = 0; i < 1500; i++) {
    const straw = new Path2D();
    const x = noise(i, 1.1) * 1024;
    const y = noise(i, 2.3) * 512;
    straw.moveTo(x, y);
    straw.lineTo(x + (noise(i, 3.1) - 0.5) * 16, y + 46 + noise(i, 4.7) * 50);
    p.stroke(straw, 2 + noise(i, 5.9) * 3, inks.matte(["#8a5a22", "#e6b765", "#b67a30", "#f1cb80"][i % 4], 0.3 + noise(i, 6.1) * 0.6));
  }
  [120, 260, 400].forEach((y) => { const tie = new Path2D(); tie.moveTo(0, y); tie.lineTo(1024, y); p.stroke(tie, 7, inks.matte("#6d3f16", 0.9)); });
}), { envMapIntensity: 0.25 });

function useVillageKit() {
  return useMemo(() => {
    const roof = turned([[1.5, -0.34], [1.42, -0.2], [1.1, 0.14], [0.68, 0.58], [0.26, 1.02], [0.08, 1.2], [0, 1.24]], { segments: 72, smooth: 2 });
    const { position } = roof.attributes;
    for (let i = 0; i < position.count; i++) {
      const r = Math.hypot(position.getX(i), position.getZ(i));
      const a = Math.atan2(position.getZ(i), position.getX(i));
      if (r > 1.3) position.setY(i, position.getY(i) - Math.abs(Math.sin(a * 23) * Math.sin(a * 11)) * 0.13);
    }
    roof.computeVertexNormals();
    return {
      wall: turned([[1.12, 0], [1.08, 0.1], [1.02, 0.7], [1.04, 1.4], [1.05, 1.5]], { segments: 72, smooth: 2 }),
      roof,
      knob: turned([[0.16, 0], [0.18, 0.05], [0.08, 0.1], [0.13, 0.2], [0.07, 0.3], [0.02, 0.44], [0, 0.46]], { segments: 18, smooth: 3 }),
      door: moulding([[-0.27, 0], [-0.27, 0.62], [-0.2, 0.84], [0, 0.98], [0.2, 0.84], [0.27, 0.62], [0.27, 0]].map(([x, y]) => ({ x, y })), 0.045, { sides: 8, steps: 40 }),
      thatch: thatchMaterial(),
      walls: [wallMaterial("#f3ddb9", "#b8442a"), wallMaterial("#e6b98a", "#8c2432"), wallMaterial("#f7ead0", "#1c6f7c")],
      lamplight: new MeshStandardMaterial({ color: "#5b2a10", emissive: "#ff9a32", emissiveIntensity: 0.3, roughness: 0.9 }),
      dark: new MeshStandardMaterial({ color: "#6b3418", roughness: 0.8 }),
    };
  }, []);
}

/** Round Kutchi bhunga. The door faces the visitor and glows after sunset. */
function Bhunga({ kit, wall = 0, delay = 0, ...props }) {
  const roof = useRef(null);
  const door = Array.from({ length: 3 }, (_, i) => (i - 1) * 0.14);
  const strings = useMemo(() => Array.from({ length: 9 }, (_, i) => [(i - 4) * 0.07, 1.06 - Math.abs(i - 4) * 0.012, 1.16, i % 2 ? 0.2 : 0.12]), []);
  useFrame(({ clock }) => {
    if (here()) roof.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + delay) * 0.006;
  });
  return (
    <group {...props}>
      <mesh geometry={kit.wall} material={kit.walls[wall]} castShadow receiveShadow />
      <group ref={roof} position-y={1.56}>
        <mesh geometry={kit.roof} material={kit.thatch} castShadow receiveShadow />
        <mesh geometry={kit.knob} material={gold()} position-y={1.2} />
      </group>
      <mesh position={[0, 0.46, 1.045]} material={kit.lamplight}><planeGeometry args={[0.52, 0.94]} /></mesh>
      <mesh geometry={kit.door} material={kit.dark} position={[0, 0, 1.07]} castShadow />
      {door.map((x) => <mesh key={x} material={kit.dark} position={[x * 1.3, 0.2, 1.06]}><boxGeometry args={[0.02, 0.4, 0.02]} /></mesh>)}
      {[-0.72, 0.72].map((angle) => (
        <group key={angle} rotation-y={angle}>
          <mesh position={[0, 0.82, 1.045]} material={kit.lamplight}><planeGeometry args={[0.26, 0.3]} /></mesh>
          <mesh position={[0, 0.82, 1.05]} rotation-z={Math.PI / 4} material={kit.dark}><torusGeometry args={[0.2, 0.03, 4, 4]} /></mesh>
        </group>
      ))}
      <Garland strings={strings} size={0.055} active={here} />
      <mesh position={[0, 0.03, 0]} material={kit.dark} receiveShadow><cylinderGeometry args={[1.28, 1.36, 0.08, 40]} /></mesh>
    </group>
  );
}

/* ───────── Land and water ───────── */

function Land() {
  const { sand, material } = useMemo(() => {
    const fine = getQuality().name === "high" ? 3 : 2;
    const plane = new PlaneGeometry(90, 70, fine * 90, fine * 70).rotateX(-Math.PI / 2).translate(0, 0, -14);
    const { position } = plane.attributes;
    const colors = [];
    const low = new Color("#e0a35c");
    const high = new Color("#f6cf8f");
    const color = new Color();
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const far = Math.min(1, Math.max(0, (-z - 12) / 14));
      const dune = far * (1.5 + Math.sin(x * 0.17 + 1.2) * 1.1 + Math.sin(x * 0.31 + z * 0.12) * 0.7);
      const pond = Math.hypot(x / 6.2, (z + 4.4) / 3.9);
      const y = dune + Math.sin(x * 0.9 + z * 1.3) * 0.025 - (pond < 1 ? (1 - pond) * 0.8 : 0);
      position.setY(i, y);
      color.lerpColors(low, high, Math.min(1, 0.35 + far * 0.4 + Math.sin(x * 0.7 + z * 2.1) * 0.14));
      colors.push(color.r, color.g, color.b);
    }
    plane.setAttribute("color", new Float32BufferAttribute(colors, 3));
    plane.computeVertexNormals();
    return { sand: plane, material: new MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.3 }) };
  }, []);
  return <mesh geometry={sand} material={material} receiveShadow />;
}

/** Still water that takes its colours from the sky, with moving glitter. */
function Pond() {
  const glitter = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 230; i++) {
      c.fillStyle = `rgba(255,244,214,${0.25 + noise(i, 1.7) * 0.6})`;
      c.beginPath();
      c.ellipse(noise(i, 2.9) * 256, noise(i, 3.3) * 256, 3 + noise(i, 4.1) * 13, 0.9, 0, 0, TAU);
      c.fill();
    }
    const map = new CanvasTexture(canvas);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(3, 5);
    return map;
  }, []);
  const near = useRef(null);
  const water = useRef(null);
  const tones = useMemo(() => ["#ffffff", "#b06a86"].map((hex) => new Color(hex)), []);
  /* Deep water near the visitor, sky colours towards the far bank. */
  const depth = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 128;
    const c = canvas.getContext("2d");
    const g = c.createLinearGradient(0, 0, 0, 128);
    [[0, "#ffe3bd"], [0.35, "#f2b9a0"], [0.7, "#7fb0b4"], [1, "#3f7f8c"]].forEach(([at, tone]) => g.addColorStop(at, tone));
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 128);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => { glitter.dispose(); depth.dispose(); }, [glitter, depth]);
  useFrame(({ clock }) => {
    if (!here()) return;
    glitter.offset.set(Math.sin(clock.elapsedTime * 0.2) * 0.05, clock.elapsedTime * 0.012);
    near.current.opacity = 0.45 + Math.sin(clock.elapsedTime * 1.7) * 0.12;
    near.current.color.setRGB(1, 0.92 - stage.day * 0.3, 0.75 - stage.day * 0.45);
    water.current.color.lerpColors(tones[0], tones[1], stage.day);
  });
  return (
    <group position={[0, -0.06, -4.4]} rotation-x={-Math.PI / 2}>
      <mesh receiveShadow><circleGeometry args={[6.4, 64]} /><meshStandardMaterial ref={water} map={depth} roughness={0.22} metalness={0.1} envMapIntensity={0.5} /></mesh>
      <mesh position-z={0.01} scale={[0.55, 1, 1]}><circleGeometry args={[6, 48]} /><meshBasicMaterial ref={near} map={glitter} transparent depthWrite={false} toneMapped={false} /></mesh>
    </group>
  );
}

/** Leaf-boat lamps drifting on the pond, bobbing as they go. */
function FloatingDiyas() {
  const cups = useRef(null);
  const lit = useRef([]);
  const count = getQuality().name === "high" ? 22 : 12;
  const cup = useMemo(() => turned([[0, -0.08], [0.1, -0.07], [0.2, 0.02], [0.23, 0.07], [0.18, 0.05], [0, 0]], { segments: 20, smooth: 2 }), []);
  const clay = useMemo(() => new MeshStandardMaterial({ color: "#c65a26", roughness: 0.75 }), []);
  const dummy = useMemo(() => new Object3D(), []);
  const flames = useMemo(() => {
    const list = Array.from({ length: count }, () => [0, 0, 0, 0.2]);
    return (t) => {
      list.forEach((flame, i) => {
        const r = 1 + noise(i, 1.9) * 3.4;
        const angle = noise(i, 2.7) * TAU + t * (0.035 + noise(i, 3.9) * 0.04) * (i % 2 ? 1 : -1);
        flame[0] = Math.cos(angle) * r * 1.35;
        flame[2] = -3.3 + Math.sin(angle) * r * 0.62;
        flame[1] = 0.05 + Math.sin(t * 1.3 + i) * 0.018;
        flame[3] = 0.22 * between(stage.day, 0.2 + noise(i, 5.1) * 0.35, 0.35 + noise(i, 5.1) * 0.35) + 0.0001;
      });
      return list;
    };
  }, [count]);
  useEffect(() => () => { cup.dispose(); clay.dispose(); }, [cup, clay]);
  useFrame(({ clock }) => {
    if (!here()) return;
    lit.current = flames(clock.elapsedTime);
    lit.current.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(Math.sin(clock.elapsedTime + i) * 0.06, i, Math.cos(clock.elapsedTime * 1.1 + i) * 0.06);
      dummy.updateMatrix();
      cups.current.setMatrixAt(i, dummy.matrix);
    });
    cups.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={cups} args={[cup, clay, count]} frustumCulled={false} />
      <Flames spots={flames} active={here} />
    </>
  );
}

/** Paper lanterns released into the evening sky. */
function SkyLanterns() {
  const mesh = useRef(null);
  const count = getQuality().name === "high" ? 34 : 18;
  const { geometry, material, dummy } = useMemo(() => {
    const g = turned([[0.09, 0], [0.13, 0.06], [0.17, 0.2], [0.15, 0.34], [0.07, 0.42], [0, 0.44]], { segments: 12, smooth: 2 });
    const colors = [];
    const { position } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const k = position.getY(i) / 0.44;
      colors.push(1, 0.72 - k * 0.3, 0.32 - k * 0.2);
    }
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    return { geometry: g, material: new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), dummy: new Object3D() };
  }, []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(({ clock, size }) => {
    if (!here()) return;
    const t = clock.elapsedTime;
    /* They rise on both sides, leaving the middle clear for the last words. */
    const aspect = size.width / size.height;
    const inner = aspect < 0.8 ? 0.8 : 0.46;
    const freed = between(stage.day, 0.45, 0.95);
    for (let i = 0; i < count; i++) {
      const life = (t * (0.018 + noise(i, 1.3) * 0.014) + noise(i, 2.1)) % 1;
      const side = i % 2 ? 1 : -1;
      const z = -5 - noise(i, 4.3) * 13;
      const half = (5.7 - z) * 0.268 * aspect;
      dummy.position.set(side * half * (inner + noise(i, 3.7) * 0.6) + Math.sin(t * 0.4 + i) * 0.2, 0.6 + life * 9.5, z);
      dummy.rotation.set(0, i, Math.sin(t * 0.8 + i) * 0.1);
      dummy.scale.setScalar(0.0001 + freed * 1.25 * Math.min(1, life * 8) * Math.min(1, (1 - life) * 5));
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />;
}

/* ───────── Trees ───────── */

function FloweringTree({ seed = 1, grown, ...props }) {
  const group = useRef(null);
  const foliage = useRef(null);
  const { trunk, bark, leafShape, green, leaves, flowers } = useMemo(() => {
    const branches = [];
    const tips = [];
    const grow = (x, y, z, angle, lean, length, depth) => {
      const ex = x + Math.sin(angle) * length;
      const ey = y + Math.cos(angle) * length;
      const ez = z + lean * length;
      branches.push({ points: [{ x, y }, { x: (x + ex) / 2 + 0.05 * depth, y: (y + ey) / 2 }, { x: ex, y: ey }], z: (z + ez) / 2, r: 0.024 + depth * 0.026 });
      for (let i = 1; i <= 4; i++) if (depth < 3) tips.push([x + ((ex - x) * i) / 4, y + ((ey - y) * i) / 4, z + ((ez - z) * i) / 4]);
      if (depth === 0) return;
      const n = depth > 2 ? 3 : 2 + ((branches.length * seed) % 2);
      for (let i = 0; i < n; i++) grow(ex, ey, ez, angle + (i - (n - 1) / 2) * 0.72 + (noise(branches.length, seed) - 0.5) * 0.3, (noise(branches.length, seed + 1) - 0.5) * 0.9, length * 0.72, depth - 1);
    };
    grow(0, 0, 0, 0.08, 0, 1.35, 3);
    return {
      trunk: branches.map(({ points, z, r }) => moulding(points, r, { z, sides: 7, steps: 6 })),
      bark: new MeshStandardMaterial({ color: "#7a4a24", roughness: 0.95 }),
      leafShape: petalRelief({ length: 1, width: 0.5, dome: 0.12, curl: 0.2, along: 5, across: 4 }),
      green: new MeshStandardMaterial({ color: "#5d7f2c", roughness: 0.7, side: DoubleSide, envMapIntensity: 0.35 }),
      leaves: tips.flatMap(([x, y, z], t) => Array.from({ length: 6 }, (_, i) => [x, y, z, noise(t * 6 + i, 1.7) * TAU, noise(t * 6 + i, 2.9) - 0.5, 0.2 + noise(t * 6 + i, 3.1) * 0.13])),
      flowers: tips.filter((_, i) => i % 2 === 0).map(([x, y, z], i) => [x + (noise(i, 4.1) - 0.5) * 0.2, y + (noise(i, 5.3) - 0.5) * 0.2, z + 0.12, 0.17, i % 3 === 2 ? 3 : 1]),
    };
  }, [seed]);
  const dummy = useMemo(() => new Object3D(), []);
  useEffect(() => () => { trunk.forEach((g) => g.dispose()); bark.dispose(); leafShape.dispose(); green.dispose(); }, [trunk, bark, leafShape, green]);
  useFrame(({ clock }) => {
    if (!here()) return;
    const t = clock.elapsedTime;
    const k = grown();
    group.current.scale.setScalar(Math.max(0.01, k));
    group.current.rotation.z = Math.sin(t * 0.6 + seed) * 0.014;
    leaves.forEach(([x, y, z, angle, lean, size], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(lean, lean * 2, angle + Math.sin(t * 1.4 + i) * 0.09);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      foliage.current.setMatrixAt(i, dummy.matrix);
    });
    foliage.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group {...props}>
      <group ref={group}>
        {trunk.map((geometry, i) => <mesh key={i} geometry={geometry} material={bark} castShadow />)}
        <instancedMesh ref={foliage} args={[leafShape, green, leaves.length]} frustumCulled={false} castShadow />
        <Marigolds spots={flowers} />
      </group>
    </group>
  );
}

function Windmill(props) {
  const wheel = useRef(null);
  const iron = useMemo(() => new MeshStandardMaterial({ color: "#6b3b22", roughness: 0.7 }), []);
  useFrame(({ clock }) => { if (here()) wheel.current.rotation.z = clock.elapsedTime * 0.9; });
  return (
    <group {...props}>
      {[-1, 1].map((s) => <mesh key={s} material={iron} position={[s * 0.16, 1.2, 0]} rotation-z={s * 0.11} castShadow><cylinderGeometry args={[0.025, 0.04, 2.5, 6]} /></mesh>)}
      {[0.4, 0.9, 1.4, 1.9].map((y) => <mesh key={y} material={iron} position-y={y}><boxGeometry args={[0.44 - y * 0.13, 0.03, 0.03]} /></mesh>)}
      <group ref={wheel} position={[0, 2.45, 0.1]}>
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} rotation-z={(i / 12) * TAU}><mesh material={iron} position-y={0.42} rotation-y={0.5}><boxGeometry args={[0.13, 0.46, 0.012]} /></mesh></group>
        ))}
        <mesh material={iron}><torusGeometry args={[0.5, 0.014, 6, 40]} /></mesh>
        <mesh material={gold()}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
      </group>
    </group>
  );
}

/** Four camels crossing the far shore in step with one another. */
function Caravan() {
  const line = useRef(null);
  useFrame(({ clock, size }) => {
    if (!here()) return;
    /* A narrow screen sees less of the shore, so the next round starts sooner. */
    const [span, start] = size.width < size.height * 0.8 ? [14, 3] : [26, 11];
    line.current.position.x = ((clock.elapsedTime * 0.42 + cue("finale").p * 5) % span) - start;
  });
  return (
    <group ref={line} position={[0, 0.02, -10.2]}>
      {[0, 1, 2, 3].map((i) => <Camel key={i} phase={i * 1.4} position={[-i * 2.7, 0, (i % 2) * 0.4]} scale={0.95 - (i % 2) * 0.12} />)}
    </group>
  );
}

/** Last scene: into a Kutch village as the sun goes down and the lamps are lit. */
export default function VillageScene() {
  const group = useRef(null);
  const visitor = useRef(null);
  const kit = useVillageKit();
  useFrame(({ clock }) => {
    group.current.visible = here();
    if (!here()) return;
    const { day } = stage;
    kit.lamplight.emissiveIntensity = 0.25 + between(day, 0.25, 0.8) * (2.1 + Math.sin(clock.elapsedTime * 7) * 0.08);
    Object.assign(stage.glow, { x: 0, y: 1.1, z: -1.2, intensity: between(day, 0.35, 0.9) * (9 + Math.sin(clock.elapsedTime * 8) * 0.6), color: "#ff9a45" });
    visitor.current.rotation.y = Math.PI + 0.42 + Math.sin(clock.elapsedTime * 0.3) * 0.05;
  }, -2);
  const grown = (from) => () => between(cue("finale").p, from, from + 0.18) * 0.75 + 0.25;
  return (
    <group ref={group}>
      <Land />
      <Pond />
      <FloatingDiyas />
      <SkyLanterns />
      <Bhunga kit={kit} position={[-3.35, 0, 3.2]} rotation-y={0.5} scale={1.12} />
      <Bhunga kit={kit} wall={1} delay={1} position={[-6.4, 0, -1.4]} rotation-y={0.6} scale={1.25} />
      <Bhunga kit={kit} wall={2} delay={2} position={[4.7, 0, -0.6]} rotation-y={-0.55} scale={1.2} />
      <Bhunga kit={kit} wall={0} delay={3} position={[8.6, 0, -5]} rotation-y={-0.5} scale={1.35} />
      <Bhunga kit={kit} wall={1} delay={4} position={[-9.4, 0, -7]} rotation-y={0.6} scale={1.3} />
      <FloweringTree grown={grown(-0.12)} seed={1} position={[-4.9, 0, 5.4]} scale={1.05} />
      <FloweringTree grown={grown(-0.06)} seed={3} position={[5.6, 0, 2.6]} scale={1.1} />
      <Windmill position={[6.4, 0.3, -11]} scale={1.3} />
      <group ref={visitor} position={[4.1, 0, 2.4]}><Camel walk={0} scale={1.08} /></group>
      <Caravan />
      <Birds count={9} from={[-14, 5.6, -14]} span={34} tone="#4a2438" active={here} />
    </group>
  );
}
