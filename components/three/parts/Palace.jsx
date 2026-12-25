"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, CanvasTexture, CylinderGeometry, DoubleSide, Object3D, PlaneGeometry, Vector2, SRGBColorSpace } from "three";
import { between, cue, settle } from "@/lib/cues";
import { doorway, extrudeMapped, shapeFrom, shift } from "../lib/geometry";
import { enamelMaterial, frieze, gold, jaaliGlow, paintScaled, sandstone, shade } from "../lib/materials";
import { blossom, leaf } from "../lib/motifs";
import { inks } from "../lib/painter";
import { PalaceKit, tones } from "../lib/palaceKit";
import { getQuality, prefersReducedMotion } from "../lib/quality";
import { stage } from "../lib/stage";

const materials = { stone: sandstone, gold, frieze, glow: jaaliGlow, shade };

const pavilions = {
  chhatri: { r: 1, h: 2.15, tone: tones.ochre },
  balcony: { r: 1, h: 2.3, dome: false, bracket: true, tone: tones.coral },
  kiosk: { r: 1, h: 2.6, bracket: true, tone: tones.cream },
};

/*
 * Built in four groups, so the palace can rise piece by piece: the gatehouse,
 * then the towers, the wings and the end towers.
 */
function buildPalace(detail) {
  const kit = new PalaceKit(detail);
  const groups = [];
  const close = (last) => groups.push(kit.build({ recess: [-0.5, 0.12], keepStamps: !last }));
  const mirror = (draw) => [-1, 1].forEach(draw);
  /* The three pavilion types are modelled at radius 1 and stamped. */
  const pavilion = (type, { r, ...at }) => kit.stamp(type, (unit) => unit.pavilion(pavilions[type]), { ...at, scale: r });

  /* Plinth and steps */
  kit.box("stone", 14.2, 0.24, 1.6, { y: 0.12, z: -0.4, tone: tones.ochre });
  kit.band(14.2, 0.16, 0.02, { y: 0.13, z: 0.41 });
  [0, 1, 2].forEach((i) => kit.box("stone", 2.9 - i * 0.24, 0.08, 0.7 - i * 0.16, { y: 0.04 + i * 0.08, z: 0.62, tone: tones.cream }));

  /* Gatehouse */
  mirror((side) => kit.box("stone", 1.1, 4.2, 0.7, { x: side * 1.15, y: 2.34, z: -0.55, tone: tones.coral }));
  kit.box("stone", 1.3, 2.4, 0.7, { y: 3.24, z: -0.55, tone: tones.coral });
  kit.bay({ y: 0.24, z: 0.14, w: 3.0, h: 2.75, archW: 1.62, rise: 0.98, leg: 1.18, foils: 11, depth: 0.16, fill: "open", tone: tones.ochre });
  kit.bay({ y: 0.24, z: -0.02, w: 1.7, h: 2.3, archW: 1.16, rise: 0.72, leg: 1.02, foils: 9, depth: 0.1, fill: "open", tone: tones.rose, spandrel: false });
  kit.band(3.0, 0.22, 0.06, { y: 3.1, z: 0.14 });
  mirror((side) => {
    kit.pilaster(2.7, 0.2, 0.05, { x: side * 1.38, y: 1.6, z: 0.15 });
    [0.3, 1.0, 1.7].forEach((y) => kit.niche(0.3, 0.6, { x: side * 1.09, y, z: 0.17 }));
  });
  for (let i = -3; i <= 3; i++) kit.rosette(0.075, { x: i * 0.33, y: 2.72 - Math.abs(i) * 0.012, z: 0.155 });
  kit.cornice(3.05, 0.4, { y: 3.21, z: -0.04, size: 0.12 });
  for (let i = -1; i <= 1; i++) {
    kit.bay({ x: i * 0.92, y: 3.36, z: 0.06, w: 0.92, h: 1.02, archW: 0.56, rise: 0.36, leg: 0.42, depth: 0.14, tone: i ? tones.coral : tones.ochre });
  }
  kit.band(2.86, 0.14, 0.05, { y: 3.44, z: 0.15 });
  kit.cornice(2.8, 0.4, { y: 4.38, z: -0.1, size: 0.1 });
  kit.box("stone", 2.7, 0.5, 0.2, { y: 4.62, z: -0.3, tone: tones.rose });
  kit.bangla(3.15, 0.55, 0.72, { y: 4.72, z: -0.2 });
  mirror((side) => pavilion("chhatri", { x: side * 1.42, y: 4.48, z: -0.02, r: 0.22 }));

  close();

  /* Octagonal towers with stacked balconies */
  mirror((side) => {
    const x = side * 2.14;
    kit.add("stone", turned8(0.52, 4.3), { x, y: 0.2, z: -0.28, tone: tones.rose, tile: 0.9 });
    [1.62, 3.02].forEach((y) => pavilion("balcony", { x, y, z: -0.16, r: 0.42 }));
    kit.bay({ x, y: 0.24, z: 0.26, w: 0.74, h: 0.86, archW: 0.4, rise: 0.27, leg: 0.4, depth: 0.1, tone: tones.ochre });
    pavilion("chhatri", { x, y: 4.5, z: -0.28, r: 0.46 });
  });

  close();

  /* Two-storey wings */
  mirror((side) => {
    for (let i = 0; i < 3; i++) {
      const x = side * (3.12 + i * 1.0);
      kit.bay({ x, y: 0.24, z: -0.1, w: 1.0, h: 1.36, archW: 0.62, rise: 0.4, leg: 0.6, tone: i % 2 ? tones.ochre : tones.coral, fill: i % 2 ? "shade" : "glow" });
      kit.bay({ x, y: 1.86, z: -0.1, w: 1.0, h: 1.12, archW: 0.5, rise: 0.33, leg: 0.44, tone: i % 2 ? tones.coral : tones.rose });
    }
    const x = side * 4.12;
    kit.box("stone", 3.0, 2.8, 0.4, { x, y: 1.6, z: -0.52, tone: tones.coral });
    kit.band(3.0, 0.16, 0.06, { x, y: 1.7, z: -0.08 });
    kit.cornice(3.0, 0.3, { x, y: 1.76, z: -0.2, size: 0.08 });
    pavilion("kiosk", { x, y: 1.98, z: -0.06, r: 0.3 });
    kit.band(3.0, 0.15, 0.05, { x, y: 3.05, z: -0.1 });
    kit.cornice(3.0, 0.3, { x, y: 3.12, z: -0.24, size: 0.09 });
    kit.parapet(3.0, { x, y: 3.24, z: -0.12 });
    [-0.95, 0.95].forEach((dx) => pavilion("chhatri", { x: x + dx, y: 3.3, z: -0.42, r: 0.23 }));

    /* Painted band under each upper window */
    for (let i = 0; i < 3; i++) kit.niche(0.2, 0.42, { x: side * (2.72 + i * 1.0), y: 2.3, z: -0.07 });
  });
  close();

  /* End towers */
  mirror((side) => {
    const end = side * 6.12;
    kit.add("stone", turned8(0.6, 3.2), { x: end, y: 0.2, z: -0.3, tone: tones.ochre, tile: 0.9 });
    kit.bay({ x: end, y: 0.24, z: 0.32, w: 0.82, h: 1.2, archW: 0.46, rise: 0.3, leg: 0.56, depth: 0.1, tone: tones.coral });
    pavilion("balcony", { x: end, y: 2.0, z: -0.2, r: 0.46 });
    pavilion("chhatri", { x: end, y: 3.4, z: -0.3, r: 0.52 });
  });

  close(true);
  return groups;
}

/** Eight-sided tower shaft standing on the origin. */
function turned8(r, h) {
  const geometry = new CylinderGeometry(r, r * 1.04, h, 8);
  geometry.rotateY(Math.PI / 8);
  geometry.translate(0, h / 2, 0);
  return geometry;
}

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

/** Sandstone palace façade, 14.2 units wide, with working doors and shutters. */
export default function Palace(props) {
  const pieces = useRef([]);
  const still = useMemo(() => prefersReducedMotion(), []);
  const { groups, teak, teal } = useMemo(() => ({
    groups: buildPalace(getQuality().detail),
    teak: enamelMaterial(joinery("#5b2a14", "#371509", "#8a4a26", true), { envMapIntensity: 0.5 }),
    teal: enamelMaterial(joinery("#137a7c", "#0a4d57", "#4fb8ae", false), { envMapIntensity: 0.4 }),
  }), []);
  useEffect(() => () => groups.forEach((parts) => parts.forEach(({ geometry }) => geometry.dispose())), [groups]);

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
      {groups.map((parts, i) => (
        <group key={i} ref={(node) => { if (node) pieces.current[i] = node; }}>
          {parts.map(({ material, geometry }) => (
            <mesh key={material} geometry={geometry} material={materials[material]()} castShadow={material !== "glow"} receiveShadow />
          ))}
          {extras[i]}
        </group>
      ))}
    </group>
  );
}
