"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Object3D } from "three";
import { enamel, palette } from "@/lib/designTokens";
import { petalRelief } from "../lib/geometry";
import { enamelMaterial, gold, paintScaled, pearl, ruby } from "../lib/materials";
import { petalPath } from "../lib/motifs";
import { inks } from "../lib/painter";
import { getQuality, prefersReducedMotion } from "../lib/quality";

const TAU = Math.PI * 2;

/**
 * Enamelled petal. The texture is stretched across the petal outline, so an
 * upright line here becomes a gold wire that follows the petal's own edge.
 */
export function paintPetal([deep, mid, light]) {
  return paintScaled(512, 768, inks.enamel(mid, 0.3), (p) => {
    const all = new Path2D();
    all.rect(0, 0, 512, 768);
    p.fill(all, { ...inks.enamel(mid, 0.3), fill: p.gradient(0, 768, [[0, light], [0.22, mid], [0.62, deep], [1, enamel.ink]]) });

    /* Dark scalloped rim inside a gold wire */
    [-1, 1].forEach((side) => {
      const x = 256 + side * 228;
      const rim = new Path2D();
      rim.rect(side < 0 ? 0 : 452, 0, 60, 768);
      p.fill(rim, inks.enamel(enamel.ink, 0.22));
      for (let i = 0; i < 16; i++) p.dot(x - side * 26, 40 + i * 48, 25, inks.enamel(mid, 0.4));
      const wire = new Path2D();
      wire.moveTo(256 + side * 246, 768);
      wire.lineTo(256 + side * 246, 0);
      p.stroke(wire, 14, inks.gold);
      for (let i = 0; i < 16; i++) p.dot(x - side * 12, 64 + i * 48, 6, inks.enamel("#bfe6ff", 0.9));
    });

    /* Fan of ribs opening from the base, each tipped with a pearl */
    for (let i = -5; i <= 5; i++) {
      const x = 256 + i * 31;
      const top = 300 + i * i * 6;
      const rib = new Path2D();
      rib.moveTo(x, 768);
      rib.lineTo(x, top);
      p.stroke(rib, i % 2 ? 5 : 8, i % 2 ? inks.enamel(light, 0.75) : inks.gold);
      p.dot(x, top - 12, 9, inks.enamel(enamel.pearl, 0.95));
    }

    /* Two rows of scales above the fan */
    [[250, 5, 74], [168, 4, 82]].forEach(([y, count, width]) => {
      for (let i = 0; i < count; i++) {
        const x = 256 + (i - (count - 1) / 2) * width;
        const scale = new Path2D();
        scale.arc(x, y, width / 2, Math.PI, 0);
        scale.lineTo(x + width / 2, y + 14);
        scale.lineTo(x - width / 2, y + 14);
        scale.closePath();
        p.fill(scale, inks.enamel(deep, 0.5));
        p.stroke(scale, 5, inks.gold);
        p.dot(x, y - 4, 10, inks.enamel(light, 0.9));
      }
    });
    p.at(256, 118, () => {
      p.fill(petalPath(84, 92), inks.enamel(enamel.ruby, 0.85));
      p.stroke(petalPath(84, 92), 6, inks.gold);
    });
  });
}

const paints = {
  rim: [enamel.ink, "#143b8f", "#2f6fd6"],
  middle: ["#0a2c74", enamel.cobalt, "#4a9bf0"],
  heart: ["#07506b", palette.peacock, "#4fd6e0"],
};

/* Rings from rim to heart: [radius, petals, length, width, lift, tilt, paint] */
const rings = [
  [0.74, 28, 0.27, 0.235, 0.0, 0.12, "rim"],
  [0.65, 28, 0.27, 0.215, 0.032, 0.16, "rim"],
  [0.56, 24, 0.26, 0.215, 0.064, 0.2, "rim"],
  [0.47, 24, 0.24, 0.182, 0.096, 0.24, "middle"],
  [0.385, 20, 0.22, 0.176, 0.128, 0.28, "middle"],
  [0.3, 18, 0.2, 0.154, 0.16, 0.34, "middle"],
  [0.22, 15, 0.18, 0.135, 0.19, 0.42, "heart"],
  [0.15, 12, 0.155, 0.112, 0.215, 0.5, "heart"],
  [0.09, 9, 0.13, 0.092, 0.24, 0.62, "heart"],
];

function Ring({ ring, index, geometry, material, castShadow, mesh }) {
  const [radius, count, length, width, lift, tilt] = ring;

  const own = useRef(null);
  const keep = (node) => { own.current = node; mesh.current[index] = node; };

  useLayoutEffect(() => {
    const dummy = new Object3D();
    dummy.rotation.order = "ZXY";
    for (let i = 0; i < count; i++) {
      const angle = ((i + (index % 2) / 2) / count) * TAU;
      dummy.position.set(-Math.sin(angle) * radius, Math.cos(angle) * radius, lift);
      dummy.rotation.set(-tilt * 0.5, 0, angle);
      dummy.scale.set(width, length, length);
      dummy.updateMatrix();
      own.current.setMatrixAt(i, dummy.matrix);
    }
    own.current.instanceMatrix.needsUpdate = true;
    own.current.computeBoundingSphere();
  }, [count, index, length, lift, radius, tilt, width]);

  return (
    <instancedMesh ref={keep} args={[geometry, material, count]} castShadow={castShadow} receiveShadow />
  );
}

/** Circle of small spheres. */
export function Beads({ radius, count, size, z = 0, material }) {
  const mesh = useRef(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU;
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [count, radius, size, z]);
  return (
    <instancedMesh ref={mesh} args={[undefined, material, count]} castShadow>
      <sphereGeometry args={[1, 12, 10]} />
    </instancedMesh>
  );
}

/* Every mandala on the page shares one petal and three glazes. */
let parts;
function mandalaParts() {
  if (parts) return parts;
  const detail = getQuality().detail;
  parts = {
    geometry: petalRelief({
      length: 1, width: 1, dome: 0.15, curl: 0.1,
      along: Math.round(11 * detail) + 2, across: Math.round(5 * detail) * 2,
    }),
    materials: {
      rim: enamelMaterial(paintPetal(paints.rim)),
      middle: enamelMaterial(paintPetal(paints.middle)),
      heart: enamelMaterial(paintPetal(paints.heart)),
    },
  };
  return parts;
}

export function disposeMandalas() {
  if (!parts) return;
  parts.geometry.dispose();
  Object.values(parts.materials).forEach((material) => {
    Object.values(material).forEach((value) => value?.isTexture && value.dispose());
    material.dispose();
  });
  parts = null;
}

/**
 * Raised enamel mandala, 1 unit in radius, facing +Z.
 * Neighbouring rings turn against each other, faster towards the heart, by
 * `turn` radians per screen of scrolling and `drift` radians each second.
 */
export default function Mandala({ turn = 0.35, drift = 0.05, active, ...props }) {
  const spin = useRef(null);
  const layers = useRef([]);
  const still = useMemo(() => prefersReducedMotion(), []);
  const { geometry, materials } = useMemo(() => mandalaParts(), []);

  useFrame(({ clock, size }) => {
    if (still || (active && !active())) return;
    const angle = (window.scrollY / size.height) * turn + clock.elapsedTime * drift;
    spin.current.rotation.z = angle * 0.5;
    layers.current.forEach((ring, i) => {
      if (ring) ring.rotation.z = angle * (Math.floor(i / 2) % 2 ? -1 : 1) * (0.35 + i * 0.13);
    });
  });

  return (
    <group {...props}>
      <group ref={spin}>
        <mesh position-z={-0.03} receiveShadow castShadow>
          <circleGeometry args={[0.86, 64]} />
          <meshStandardMaterial color={enamel.ink} roughness={0.6} />
        </mesh>
        {rings.map((ring, i) => (
          <Ring key={i} mesh={layers} ring={ring} index={i} geometry={geometry} material={materials[ring[6]]} castShadow={i < 2} />
        ))}
        <Beads radius={0.115} count={20} size={0.013} z={0.3} material={pearl()} />
        <mesh position-z={0.29} scale={[1, 1, 0.5]} material={gold()}>
          <sphereGeometry args={[0.095, 32, 20]} />
        </mesh>
        <mesh position-z={0.33} scale={[1, 1, 0.6]} material={ruby()}>
          <sphereGeometry args={[0.05, 24, 16]} />
        </mesh>
      </group>
    </group>
  );
}
