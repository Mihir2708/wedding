"use client";

import { useFrame } from "@react-three/fiber";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, CanvasTexture, DoubleSide, MeshBasicMaterial, Object3D, PlaneGeometry, Vector2, SRGBColorSpace } from "three";
import { between, cue, settle } from "@/lib/cues";
import { palaceCore, palaceFine } from "../lib/baked";
import { doorway, extrudeMapped, shapeFrom, shift } from "../lib/geometry";
import { enamelMaterial, frieze, gold, jaaliGlow, paintScaled, sandstone, shade } from "../lib/materials";
import { blossom, leaf } from "../lib/motifs";
import { inks } from "../lib/painter";
import { prefersReducedMotion } from "../lib/quality";
import { stage } from "../lib/stage";

const materials = { stone: sandstone, gold, frieze, glow: jaaliGlow, shade };

const doorTop = { width: 1.16, rise: 0.72, foils: 9 };
const doorLeg = 1.02;

/* Every window with shutters: [x, y, z, arch width, rise, leg]. */
const windows = {
  gate: [-1, 0, 1].map((i) => [i * 0.92, 3.36, 0.06, 0.56, 0.36, 0.42]),
  upper: [-1, 1].flatMap((side) => [0, 2].map((i) => [side * (3.12 + i), 1.86, -0.1, 0.5, 0.33, 0.44])),
  lower: [-1, 1].flatMap((side) => [0, 2].map((i) => [side * (3.12 + i), 0.24, -0.1, 0.62, 0.4, 0.6])),
};

/** One leaf of an arched door or shutter, hinged at x = 0. */
function leafGeometry({ width, rise, leg, foils }, side, depth) {
  const outline = doorway({ width: width * 0.985, rise, leg, foils, detail: 5 });
  const half = outline.filter((v) => v.x * side >= -1e-4);
  const top = Math.max(...half.map((v) => v.y));
  const edge = side * 0.006;
  const ring = side > 0
    ? [new Vector2(edge, top), ...half.filter((v) => v.y < top), new Vector2(edge, -leg)]
    : [new Vector2(edge, -leg), ...half.filter((v) => v.y < top), new Vector2(edge, top)];
  const local = shift(ring, (-side * width) / 2, 0);
  return extrudeMapped(shapeFrom(local), {
    depth, bevel: 0.006, segments: 1, bounds: { x: side > 0 ? -width / 2 : 0, y: -leg, width: width / 2, height: leg + rise },
  });
}

/* Teak panels with brass studs, or the blue-green of old haveli shutters. */
const joinery = (wood, dark, light, studs) => paintScaled(256, 640, inks.matte(wood, 0.5), (p) => {
  for (let i = 0; i < 40; i++) {
    const grain = new Path2D();
    grain.moveTo((i * 53) % 256, 0);
    grain.bezierCurveTo((i * 53) % 256 + 8, 200, (i * 53) % 256 - 9, 420, (i * 53) % 256 + 3, 640);
    p.stroke(grain, 1 + (i % 3), inks.matte(i % 2 ? dark : light, i % 2 ? 0.44 : 0.54));
  }
  for (let row = 0; row < 5; row++) {
    const y = 22 + row * 124;
    const panel = new Path2D();
    panel.roundRect(34, y, 188, 100, 10);
    p.fill(panel, inks.matte(dark, 0.26));
    p.stroke(panel, 7, inks.matte(light, 0.8));
    p.at(128, y + 50, () => {
      blossom(p, 34, studs ? "#8a4a22" : light, { petals: 8, line: 0.1 });
      [-1, 1].forEach((side) => p.at(side * 36, 0, () => leaf(p, 38, studs ? "#7a3d1c" : "#d9ecd9"), { rotate: (side * Math.PI) / 2 }));
    });
    if (studs) for (let i = 0; i < 6; i++) p.dot(18 + i * 44, y + 112, 7, inks.gold);
  }
  const rail = new Path2D();
  rail.rect(5, 5, 246, 630);
  p.stroke(rail, 10, studs ? inks.gold : inks.matte(light, 0.9));
});

/** Pairs of shutters over one kind of window, opening one after another. */
function Shutters({ list, material, from, to }) {
  const meshes = useRef([]);
  const [, , , width, rise, leg] = list[0];
  const leaves = useMemo(() => [-1, 1].map((side) => leafGeometry({ width, rise, leg, foils: 7 }, side, 0.02)), [width, rise, leg]);
  const dummy = useMemo(() => new Object3D(), []);
  useEffect(() => () => leaves.forEach((geometry) => geometry.dispose()), [leaves]);

  useFrame(({ clock }) => {
    if (stage.world !== "palace") return;
    const { p } = cue("hero");
    list.forEach(([x, y, z], i) => {
      const start = from + (to - from) * 0.5 * (i / Math.max(1, list.length - 1));
      const open = settle(p, start, start + (to - from) * 0.5, 0.9);
      const sway = Math.sin(clock.elapsedTime * 0.8 + i * 2) * 0.05 * open;
      meshes.current.forEach((mesh, s) => {
        const side = s ? 1 : -1;
        dummy.position.set(x + (side * width) / 2, y + leg, z + 0.03);
        dummy.rotation.y = side * (open * 1.9 + sway);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.instanceMatrix.needsUpdate = true;
      });
    });
  });
  return leaves.map((geometry, s) => (
    <instancedMesh key={s} ref={(node) => { if (node) meshes.current[s] = node; }} args={[geometry, material, list.length]} frustumCulled={false} castShadow receiveShadow />
  ));
}

/** Carved teak doors that swing inwards and let the light out. */
function GateDoors({ material }) {
  const hinges = useRef([]);
  const leaves = useMemo(() => [-1, 1].map((side) => leafGeometry({ ...doorTop, leg: doorLeg }, side, 0.05)), []);
  useEffect(() => () => leaves.forEach((geometry) => geometry.dispose()), [leaves]);
  useFrame(() => {
    if (stage.world !== "palace") return;
    const open = between(cue("hero").p, 0.5, 0.76);
    hinges.current.forEach((hinge, s) => { hinge.rotation.y = (s ? -1 : 1) * open * 1.92; });
  });
  return leaves.map((geometry, s) => {
    const side = s ? 1 : -1;
    return (
      <group key={s} position={[(side * doorTop.width) / 2, 0.24 + doorLeg, -0.16]} ref={(node) => { if (node) hinges.current[s] = node; }}>
        <mesh geometry={geometry} material={material} castShadow receiveShadow />
        <mesh position={[-side * 0.5, -0.12, 0.08]} material={gold()}>
          <torusGeometry args={[0.055, 0.012, 8, 20]} />
        </mesh>
      </group>
    );
  });
}

/** Light waiting behind the doors, and the pool it throws on the steps. */
function GateLight() {
  const pool = useRef(null);
  const glare = useRef(null);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const c = canvas.getContext("2d");
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,240,205,1)");
    g.addColorStop(0.4, "rgba(255,206,130,0.5)");
    g.addColorStop(1, "rgba(255,180,90,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return new CanvasTexture(canvas);
  }, []);
  /* A golden court beyond the doors, with rays fanning from its heart. */
  const court = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 512;
    const c = canvas.getContext("2d");
    const glow = c.createRadialGradient(192, 270, 20, 192, 270, 300);
    [[0, "#fffaf0"], [0.3, "#ffeecb"], [0.62, "#ffd08a"], [1, "#ee9a4b"]].forEach(([at, tone]) => glow.addColorStop(at, tone));
    c.fillStyle = glow;
    c.fillRect(0, 0, 384, 512);
    c.fillStyle = "rgba(255,250,232,0.3)";
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      c.beginPath();
      c.moveTo(192, 270);
      c.lineTo(192 + Math.cos(a - 0.07) * 420, 270 + Math.sin(a - 0.07) * 420);
      c.lineTo(192 + Math.cos(a + 0.07) * 420, 270 + Math.sin(a + 0.07) * 420);
      c.fill();
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => { texture.dispose(); court.dispose(); }, [texture, court]);
  useFrame(() => {
    if (stage.world !== "palace") return;
    const { p } = cue("hero");
    const open = between(p, 0.52, 0.74);
    pool.current.material.opacity = open * 0.6;
    glare.current.material.opacity = open * 0.26;
    glare.current.scale.setScalar(1 + open * 2.4);
    Object.assign(stage.glow, { x: 0, y: 1.5, z: 2.6, intensity: open * 5.5, color: "#ffbf70" });
    /* Lamplight spreads through the lattice windows as evening guests arrive. */
    jaaliGlow().emissiveIntensity = 0.18 + between(p, 0.08, 0.5) * 1.5;
  });
  const soft = { map: texture, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false };
  return (
    <>
      <mesh position={[0, 2, -1.1]}>
        <planeGeometry args={[3, 4]} />
        <meshBasicMaterial map={court} toneMapped={false} />
      </mesh>
      <mesh ref={pool} position={[0, 0.27, 1.9]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3, 5]} />
        <meshBasicMaterial {...soft} />
      </mesh>
      <mesh ref={glare} position={[0, 1.3, 0.25]}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshBasicMaterial {...soft} />
      </mesh>
    </>
  );
}

/** Saffron pennants streaming from the tower tops. */
function Pennants() {
  const mesh = useRef([]);
  const spots = [[-6.12, 6.2, -0.3], [6.12, 6.2, -0.3]];
  const base = useMemo(() => new PlaneGeometry(0.95, 0.4, 12, 2).translate(0.475, 0, 0), []);
  const cloth = useMemo(() => spots.map(() => base.clone()), []); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => {
    if (stage.world !== "palace") return;
    cloth.forEach((geometry, f) => {
      const { position } = geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const x = base.attributes.position.getX(i);
        const wave = Math.sin(x * 7 - clock.elapsedTime * 5.5 + f) * 0.09 * x;
        position.setXYZ(i, x, base.attributes.position.getY(i) * (1 - x * 0.85) + wave * 0.6 - x * 0.1, wave);
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
    });
  });
  return spots.map(([x, y, z], i) => (
    <group key={i} position={[x, y, z]}>
      <mesh material={gold()} position-y={-0.35}><cylinderGeometry args={[0.014, 0.014, 1.2, 6]} /></mesh>
      <mesh ref={(node) => { mesh.current[i] = node; }} geometry={cloth[i]} castShadow frustumCulled={false}>
        <meshStandardMaterial color={i % 2 ? "#e2540e" : "#c4173c"} roughness={0.7} side={DoubleSide} />
      </mesh>
    </group>
  ));
}

/* Seen by the sun and not by the camera. */
const shadowOnly = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/**
 * Brings in the carved version one quarter at a time, so no single frame has to
 * send the whole palace to the graphics card.
 */
function useCarving() {
  const [state, setState] = useState({ fine: null, count: 0 });
  useEffect(() => {
    let live = true;
    let timer;
    const add = (fine, count) => {
      if (!live) return;
      setState({ fine, count });
      if (count < fine.length) timer = setTimeout(add, 90, fine, count + 1);
    };
    palaceFine().then((fine) => { if (fine) add(fine, 1); });
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, []);
  return state;
}

const Parts = ({ list, casts, material }) => list.map((part) => (
  <mesh
    key={part.material}
    geometry={part.geometry}
    material={material ?? materials[part.material]()}
    position={part.position}
    scale={part.scale}
    castShadow={casts && part.material !== "glow"}
    receiveShadow={!material}
  />
));

/** Sandstone palace façade, 14.2 units wide, with working doors and shutters. */
export default function Palace(props) {
  const core = use(palaceCore());
  const { fine, count } = useCarving();
  const pieces = useRef([]);
  const still = useMemo(() => prefersReducedMotion(), []);
  const { teak, teal } = useMemo(() => ({
    teak: enamelMaterial(joinery("#5b2a14", "#371509", "#8a4a26", true), { envMapIntensity: 0.5 }),
    teal: enamelMaterial(joinery("#137a7c", "#0a4d57", "#4fb8ae", false), { envMapIntensity: 0.4 }),
  }), []);
  useEffect(() => () => [teak, teal].forEach((material) => {
    [material.map, material.roughnessMap, material.bumpMap].forEach((texture) => texture.dispose());
    material.dispose();
  }), [teak, teal]);

  /* Gatehouse first, then outwards, each settling with a little weight. */
  useFrame(() => {
    if (stage.world !== "palace") return;
    const p = still ? 1 : cue("intro").p;
    pieces.current.forEach((piece, i) => {
      piece.position.y = (settle(p, 0.36 + i * 0.09, 0.72 + i * 0.09, 0.7) - 1) * 7.5;
    });
  });

  const extras = [
    <group key="gate">
      <Shutters list={windows.gate} material={teal} from={0.06} to={0.3} />
      <GateDoors material={teak} />
      <GateLight />
    </group>,
    null,
    <group key="wings">
      <Shutters list={windows.upper} material={teal} from={0.12} to={0.4} />
      <Shutters list={windows.lower} material={teal} from={0.24} to={0.5} />
    </group>,
    <Pennants key="ends" />,
  ];
  return (
    <group {...props}>
      {core.map((parts, i) => (
        <group key={i} ref={(node) => { if (node) pieces.current[i] = node; }}>
          <Parts list={parts} casts material={i < count ? shadowOnly : undefined} />
          {i < count && <Parts list={fine[i]} />}
          {extras[i]}
        </group>
      ))}
    </group>
  );
}
