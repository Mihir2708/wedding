"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Object3D } from "three";

/** A loose flock crossing the sky on beating wings. */
export default function Birds({ count = 11, from = [-13, 8, -9], span = 30, tone = "#5a3340", active }) {
  const wings = useRef([]);
  const { geometry, dummy } = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.1, 0.34, 0.03, -0.02, 0.34, 0.03, -0.02, 0, 0, -0.1, 0.62, 0, -0.16], 3));
    g.computeVertexNormals();
    return { geometry: g, dummy: new Object3D() };
  }, []);
  useFrame(({ clock }) => {
    if (active && !active()) return;
    const t = clock.elapsedTime;
    wings.current.forEach((mesh, side) => {
      for (let i = 0; i < count; i++) {
        const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
        const travel = (t * 0.55 + 6 - Math.abs(row) * 0.55) % span;
        dummy.position.set(from[0] + travel, from[1] + row * 0.3 + Math.sin(t * 0.7 + i) * 0.16 + travel * 0.05, from[2] + row * 0.35);
        /* Beats come in groups with a short glide in between. */
        const beat = Math.sin(t * 8.5 + i * 1.7) * (0.35 + 0.65 * Math.max(0, Math.sin(t * 0.9 + i * 0.8)));
        dummy.scale.set(0.62, 0.62, side ? -0.62 : 0.62);
        dummy.rotation.set(0, 0, 0);
        dummy.rotation.order = "YZX";
        dummy.rotation.y = -Math.PI / 2 + (side ? Math.PI : 0);
        dummy.rotation.z = 0.15 + beat * 0.65;
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  });
  return [0, 1].map((side) => (
    <instancedMesh key={side} ref={(node) => { if (node) wings.current[side] = node; }} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color={tone} roughness={1} side={DoubleSide} />
    </instancedMesh>
  ));
}
