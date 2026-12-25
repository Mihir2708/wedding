"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { DoubleSide, MeshStandardMaterial, Object3D } from "three";
import { cue, settle } from "@/lib/cues";
import { useSlot } from "../InSlot";
import { petalRelief } from "../lib/geometry";
import Marigolds from "./Marigolds";

/**
 * Marigolds and leaves that grow along a frame's lower corners and up its
 * sides, one bud after another, and nod in the breeze once open.
 */
export default function FlowerSpray({ cueName, from, to, width = 3, height = 4, mirror = 1 }) {
  const slot = useSlot();
  const blooms = useRef(null);
  const leaves = useRef(null);
  const { spots, foliage, leaf, green, dummy } = useMemo(() => {
    const flowers = [];
    const greens = [];
    const add = (x, y, size, tone, order) => flowers.push([x, y, 0.2 + (flowers.length % 3) * 0.05, size, tone, order]);
    /* A heap in one lower corner, trailing along the sill and up the side. */
    const cx = (mirror * width) / 2;
    const cy = -height / 2;
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i) * 0.13;
      add(cx - mirror * 0.12 + Math.cos(a) * r, cy + 0.12 + Math.sin(a) * r * 0.9, 0.36 - i * 0.008, i % 4 === 3 ? 3 : i % 3, i / 13 * 0.35);
    }
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      add(cx - mirror * (0.62 + t * 1.25), cy - 0.02 + Math.sin(i * 2) * 0.05, 0.27 - t * 0.12, i % 5 === 2 ? 4 : (i + 1) % 3, 0.35 + t * 0.5);
      add(cx + mirror * (0.03 + Math.sin(i * 1.7) * 0.05), cy + 0.62 + t * 1.5, 0.27 - t * 0.13, i % 4 === 1 ? 3 : i % 3, 0.35 + t * 0.6);
    }
    flowers.forEach(([x, y, , size, , order], i) => {
      greens.push([x, y, i * 2.39 + 0.6, size * 1.5, order], [x, y, i * 2.39 + 3.4, size * 1.25, order]);
    });
    return {
      spots: flowers, foliage: greens, dummy: new Object3D(),
      leaf: petalRelief({ length: 1, width: 0.42, dome: 0.1, curl: 0.24, along: 6, across: 4 }),
      green: new MeshStandardMaterial({ color: "#2c7a3c", roughness: 0.65, side: DoubleSide, envMapIntensity: 0.4 }),
    };
  }, [width, height, mirror]);
  useEffect(() => () => { leaf.dispose(); green.dispose(); }, [leaf, green]);
  useLayoutEffect(() => { leaves.current.count = foliage.length; }, [foliage]);

  useFrame(({ clock }) => {
    if (!slot.current.visible) return;
    const p = (cue(cueName).p - from) / (to - from);
    const t = clock.elapsedTime;
    spots.forEach(([x, y, z, size, , order], i) => {
      const grown = p <= 0 ? 0 : settle(p, order * 0.7, order * 0.7 + 0.3, 2.2);
      dummy.position.set(x + Math.sin(t * 0.9 + i) * 0.012, y + Math.sin(t * 1.1 + i * 1.4) * 0.012, z);
      dummy.rotation.set(Math.sin(t * 0.8 + i) * 0.1, Math.cos(t * 0.7 + i) * 0.12, i * 1.7 + (1 - grown) * 3);
      dummy.scale.setScalar(Math.max(0, size * grown));
      dummy.updateMatrix();
      blooms.current.setMatrixAt(i, dummy.matrix);
    });
    foliage.forEach(([x, y, angle, size, order], i) => {
      const grown = p <= 0 ? 0 : settle(p, order * 0.7, order * 0.7 + 0.26, 0.8);
      dummy.position.set(x, y, 0.13);
      dummy.rotation.set(0.1, 0, angle + Math.sin(t * 0.9 + i) * 0.05);
      dummy.scale.setScalar(Math.max(0, size * grown));
      dummy.updateMatrix();
      leaves.current.setMatrixAt(i, dummy.matrix);
    });
    blooms.current.instanceMatrix.needsUpdate = true;
    leaves.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <Marigolds meshRef={blooms} spots={spots} />
      <instancedMesh ref={leaves} args={[leaf, green, foliage.length]} frustumCulled={false} castShadow />
    </>
  );
}
