"use client";

import { useEffect, useMemo, useRef } from "react";
import { Color, DoubleSide, MathUtils, MeshStandardMaterial, PlaneGeometry } from "three";
import { useThree } from "@react-three/fiber";
import { between, cue, settle } from "@/lib/cues";
import InTrack from "../InTrack";
import { moulding, roundedRect, turned } from "../lib/geometry";
import { enamelMaterial, gold, paintScaled, velvet } from "../lib/materials";
import { blossom, dotsAlong, leaf, lotus, petalPath } from "../lib/motifs";
import { inks } from "../lib/painter";
import { pointer, useHomeView } from "../lib/stage";
import { Beads } from "./Mandala";

/* Must match `.card-page` in globals.css. */
const shapes = { tall: [3.4, 6.1], broad: [4.5, 5.1] };

/** Half of the cover; the two halves share one mandala across the opening. */
function coverMaterial(W, H, side) {
  const w = (W / 2) * 200;
  const h = H * 200;
  return velvet(w, h, (p) => {
    const frame = (d) => {
      const path = new Path2D();
      path.rect(side < 0 ? d : -40, d, side < 0 ? w + 40 : w + 40 - d, h - 2 * d);
      return path;
    };
    p.stroke(frame(16), 7, inks.gold);
    p.stroke(frame(34), 3, inks.gold);
    const outer = side < 0 ? 25 : w - 25;
    dotsAlong(p, [[outer, 30], [outer, h - 30]], 15, 3.4, inks.enamel("#fff6e6", 0.95));
    p.at(side < 0 ? w : 0, h / 2, () => {
      [[24, 210, 60, "#0f6f80"], [20, 172, 54, "#b3124f"], [16, 132, 50, "#e89a06"], [12, 96, 46, "#0f6f80"]].forEach(([n, length, width, color]) => {
        for (let i = 0; i < n; i++) {
          p.at(0, 0, () => {
            p.fill(petalPath(length, width), inks.enamel(color, 0.5));
            p.stroke(petalPath(length, width), 3.5, inks.gold);
          }, { rotate: (i * Math.PI * 2) / n });
        }
      });
    });
    [0, 1].forEach((bottom) => {
      p.at(side < 0 ? 88 : w - 88, bottom ? h - 88 : 88, () => {
        for (let i = 0; i < 4; i++) p.at(0, 0, () => leaf(p, 74, "#1b7a72"), { rotate: (i * Math.PI) / 2 + 0.78 });
        blossom(p, 40, "#e8557f", { petals: 10 });
      });
      p.at(side < 0 ? w * 0.6 : w * 0.4, bottom ? h - 66 : 118, () => lotus(p, 92));
    });
  });
}

function pageMaterial(W, H, tint) {
  const w = W * 200;
  const h = H * 200;
  return enamelMaterial(paintScaled(w, h, { color: tint, metal: 0, rough: 0.9, height: 0.4 }, (p) => {
    const frame = (d, r) => {
      const path = new Path2D();
      path.roundRect(d, d, w - 2 * d, h - 2 * d, r);
      return path;
    };
    p.stroke(frame(22, 26), 5, inks.gold);
    p.stroke(frame(38, 18), 2, inks.gold);
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => {
      p.at(x ? w - 42 : 42, y ? h - 42 : 42, () => {
        [0.12, 0.785, 1.45].forEach((a) => p.at(0, 0, () => leaf(p, 78, "#1b7a72"), { rotate: Math.PI - a }));
        p.at(26, 26, () => blossom(p, 25, "#c81e63", { petals: 8 }));
      }, { rotate: (i * Math.PI) / 2 });
    });
  }), { envMapIntensity: 0.3, side: DoubleSide, color: new Color().setRGB(1.03, 1.16, 1.32) });
}

/** Wax seal with a soft uneven rim and a pressed lotus. */
function useSeal() {
  return useMemo(() => {
    const wax = turned([[0.48, 0], [0.5, 0.03], [0.47, 0.11], [0.42, 0.17], [0.35, 0.16], [0.3, 0.115], [0, 0.12]], { segments: 64, smooth: 3 });
    const { position } = wax.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const r = Math.hypot(x, z);
      const angle = Math.atan2(z, x);
      const wobble = 1 + (r > 0.33 ? 0.055 * Math.sin(angle * 5 + 1) + 0.035 * Math.sin(angle * 9) : 0);
      position.setXYZ(i, x * wobble, position.getY(i), z * wobble);
    }
    wax.rotateX(Math.PI / 2);
    wax.computeVertexNormals();
    return { wax, material: new MeshStandardMaterial({ color: "#a50f24", roughness: 0.32, envMapIntensity: 0.8 }) };
  }, []);
}

/**
 * Invitation in a gate-fold cover. It tumbles in, the seal breaks, the covers
 * open on their hinges, and later the first page turns over to a second one.
 */
export default function InvitationCard() {
  const { width, height } = useHomeView();
  const aspect = useThree((state) => state.size.width / state.size.height);
  const shape = aspect < 0.75 ? "tall" : "broad";
  const [W, H] = shapes[shape];
  const scale = Math.min((height * 0.8) / H, (width * 0.92) / W);
  const card = useRef(null);
  const doors = useRef([]);
  const sheet = useRef(null);
  const stamp = useRef(null);
  const seal = useSeal();

  const parts = useMemo(() => ({
    covers: [coverMaterial(W, H, -1), coverMaterial(W, H, 1)],
    page: pageMaterial(W, H, "#fff6e8"),
    second: pageMaterial(W, H, "#ffefd9"),
    turning: new PlaneGeometry(W * 0.97, H * 0.975, 28, 1).translate((W * 0.97) / 2, 0, 0),
    rim: moulding(roundedRect(W + 0.04, H + 0.04, 0.04).getPoints(4), 0.028, { steps: 160 }),
  }), [W, H]);
  useEffect(() => () => {
    [...parts.covers, parts.page, parts.second].forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); });
    parts.turning.dispose();
    parts.rim.dispose();
  }, [parts]);

  const animate = (track, time) => {
    const { p } = cue("invitation");
    const come = settle(track.enter * 0.45 + between(p, 0, 0.14) * 0.55, 0.05, 1, 0.35);
    const away = 1 - come;
    const open = between(p, 0.23, 0.43);
    /* Free to lean until the page has words on it; then it holds still. */
    const loose = 1 - between(p, 0.3, 0.42);
    const node = card.current;
    node.position.set(away * 2.6, away * -2.4 - height * 0.04 + Math.sin(time * 0.9) * 0.05 * loose, away * 3 + loose * 0.25 + track.exit * -0.2);
    node.rotation.set(
      away * -1.5 + pointer.y * 0.18 * loose + track.exit * -0.9,
      away * 4.4 + pointer.x * 0.35 * loose + Math.sin(time * 0.6) * 0.07 * loose,
      away * 0.7,
    );
    node.scale.setScalar(scale * (1 - away * 0.25));
    doors.current.forEach((door, i) => { door.rotation.y = (i ? 1 : -1) * (open * 2.62 + Math.sin(time * 0.8 + i) * 0.02 * open); });

    const crack = between(p, 0.17, 0.27);
    stamp.current.position.set(Math.sin(crack * 2) * 0.3, -(crack ** 2) * 5, 0.16 + Math.sin(crack * Math.PI) * 1.6);
    stamp.current.rotation.set(crack * 5, crack * 3, Math.sin(time * 1.4) * 0.03 + crack * 2);
    stamp.current.scale.setScalar(1 + Math.sin(time * 2.4) * 0.025 * (1 - crack));
    stamp.current.visible = crack < 0.995;

    /* The page rolls over: its free edge leads and the spine follows. */
    const turn = between(p, 0.6, 0.71);
    sheet.current.visible = turn < 0.999;
    const { position } = sheet.current.geometry.attributes;
    const columns = 29;
    const step = (W * 0.97) / 28;
    let x = 0;
    let z = 0;
    for (let i = 0; i < columns; i++) {
      const angle = MathUtils.clamp(turn * 1.55 - (1 - i / 28) * 0.55 * (1 - turn), 0, 1.55) * 1.95;
      if (i > 0) {
        x += Math.cos(angle) * step;
        z += Math.sin(angle) * step;
      }
      for (let row = 0; row < 2; row++) {
        position.setX(row * columns + i, x);
        position.setZ(row * columns + i, z);
      }
    }
    position.needsUpdate = true;
    if (turn > 0 && turn < 1) sheet.current.geometry.computeVertexNormals();
  };

  return (
    <InTrack name="invitation" onFrame={animate}>
      <group ref={card} scale={scale}>
        <mesh position-z={-0.05} material={gold()} castShadow><boxGeometry args={[W + 0.05, H + 0.05, 0.05]} /></mesh>
        <mesh geometry={parts.rim} material={gold()} position-z={-0.03} />
        <mesh material={parts.second} receiveShadow position-z={-0.02}><planeGeometry args={[W, H]} /></mesh>
        <mesh ref={sheet} geometry={parts.turning} material={parts.page} position={[-W / 2 + 0.03, 0, 0]} castShadow receiveShadow frustumCulled={false} />
        {parts.covers.map((material, i) => {
          const side = i ? 1 : -1;
          return (
            <group key={i} position={[(side * W) / 2, 0, 0.03]} ref={(node) => { if (node) doors.current[i] = node; }}>
              <mesh position={[(-side * W) / 4, 0, 0.02]} material={material} castShadow receiveShadow>
                <boxGeometry args={[W / 2 - 0.004, H, 0.035]} />
              </mesh>
            </group>
          );
        })}
        <group ref={stamp}>
          <mesh geometry={seal.wax} material={seal.material} castShadow />
          <SealLotus />
          <Beads radius={0.385} count={26} size={0.016} z={0.17} material={gold()} />
        </group>
      </group>
    </InTrack>
  );
}

function SealLotus() {
  return [-1.1, 1.1, -0.72, 0.72, -0.36, 0.36, 0].map((angle, i) => (
    <mesh key={i} material={gold()} position={[Math.sin(angle) * -0.12, Math.cos(angle) * 0.12 - 0.09, 0.12 + i * 0.004]} rotation-z={angle} scale={[0.05, 0.14, 0.03]}>
      <sphereGeometry args={[1, 14, 10]} />
    </mesh>
  ));
}
