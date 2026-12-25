"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Object3D, Vector3 } from "three";
import Marigolds from "./Marigolds";

/**
 * Hanging flower strings that swing from the top, the lower flowers lagging
 * behind the upper ones as real strings do. `strings` are [x, y, z, length].
 */
export default function Garland({ strings, size = 0.09, sway = 0.09, grow, active }) {
  const mesh = useRef(null);
  const { beads, spots } = useMemo(() => {
    const list = [];
    strings.forEach(([x, y, z, length], s) => {
      const count = Math.max(2, Math.round(length / (size * 0.8)));
      for (let i = 0; i < count; i++) list.push({ x, y, z, s, t: (i + 0.5) / count, drop: ((i + 0.5) / count) * length, last: i === count - 1 });
    });
    return { beads: list, spots: list.map(({ s, t, last }, i) => [0, 0, 0, size, last ? 3 : (Math.floor(t * 9) + s) % 3 === 2 ? 4 : i % 2]) };
  }, [strings, size]);
  const dummy = useMemo(() => new Object3D(), []);
  const swing = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    if (active && !active()) return;
    const shown = grow ? grow() : 1;
    beads.forEach((bead, i) => {
      const time = clock.elapsedTime * 1.3 - bead.t * 1.1 + bead.s * 0.6;
      swing.set(Math.sin(time) * sway * bead.drop, 0, Math.cos(time * 0.8) * sway * 0.6 * bead.drop);
      const here = Math.min(1, Math.max(0, shown * 1.4 - bead.t * 0.4));
      dummy.position.set(bead.x + swing.x, bead.y - bead.drop * here, bead.z + swing.z);
      dummy.rotation.set(i, i * 2.1 + swing.x * 3, i * 0.7);
      dummy.scale.setScalar(size * (bead.last ? 1.5 : 1) * here);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <Marigolds meshRef={mesh} spots={spots} />;
}
