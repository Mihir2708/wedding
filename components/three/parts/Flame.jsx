"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MeshBasicMaterial, Object3D } from "three";
import { turned } from "../lib/geometry";

let shared;
/** Teardrop flame shape and its three colours, used by every lamp and fire. */
function flameParts() {
  shared ??= {
    geometry: turned([[0, 0], [0.13, 0.03], [0.22, 0.12], [0.255, 0.26], [0.225, 0.43], [0.155, 0.62], [0.08, 0.82], [0.03, 0.98], [0, 1.08]], { segments: 20, smooth: 3 }),
    halo: new MeshBasicMaterial({ color: "#f2560c", toneMapped: false }),
    outer: new MeshBasicMaterial({ color: "#ff9d2a", toneMapped: false }),
    inner: new MeshBasicMaterial({ color: "#fff0b0", toneMapped: false }),
  };
  return shared;
}

/** Flickering flames. `spots` returns or is a list of [x, y, z, size]. */
export default function Flames({ spots, active }) {
  const meshes = useRef([]);
  const dummy = useMemo(() => new Object3D(), []);
  const { geometry, halo, outer, inner } = flameParts();
  const list = typeof spots === "function" ? spots(0) : spots;
  useFrame(({ clock }) => {
    if (active && !active()) return;
    const t = clock.elapsedTime;
    const now = typeof spots === "function" ? spots(t) : spots;
    meshes.current.forEach((mesh, layer) => {
      now.forEach(([x, y, z, size], i) => {
        const flicker = 1 + Math.sin(t * 11 + i * 2.7) * 0.09 + Math.sin(t * 17.3 + i) * 0.06;
        const k = [1, 0.76, 0.46][layer];
        dummy.position.set(x, y, z + [0, 0.1, 0.2][layer] * size);
        dummy.rotation.set(0, 0, Math.sin(t * 4.1 + i * 1.9 - layer * 0.4) * 0.15);
        dummy.scale.set(size * k, size * k * flicker, size * k);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  });
  return [halo, outer, inner].map((material, i) => (
    <instancedMesh key={i} ref={(node) => { if (node) meshes.current[i] = node; }} args={[geometry, material, list.length]} frustumCulled={false} />
  ));
}
