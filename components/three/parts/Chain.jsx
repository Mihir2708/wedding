"use client";

import { useLayoutEffect, useRef } from "react";
import { Object3D } from "three";
import { gold } from "../lib/materials";

/** Gold link chain hanging down from the origin. */
export default function Chain({ length, link = 0.075, ...props }) {
  const mesh = useRef(null);
  const step = link * 1.45;
  const count = Math.max(1, Math.round(length / step));

  useLayoutEffect(() => {
    const dummy = new Object3D();
    for (let i = 0; i < count; i++) {
      dummy.position.set(0, -(i + 0.5) * step, 0);
      dummy.rotation.set(0, i % 2 ? Math.PI / 2 : 0.25, 0);
      dummy.scale.set(0.62, 1, 1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [count, step]);

  return (
    <instancedMesh ref={mesh} args={[undefined, gold(), count]} castShadow {...props}>
      <torusGeometry args={[link, link * 0.2, 8, 18]} />
    </instancedMesh>
  );
}
