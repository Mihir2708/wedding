"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, IcosahedronGeometry, MeshStandardMaterial, Object3D } from "three";
import { getQuality } from "../lib/quality";

/** Ruffled marigold head, about one unit across. */
let head;
export function marigold() {
  if (head) return head;
  head = new IcosahedronGeometry(0.5, getQuality().name === "high" ? 4 : 3);
  const { position } = head.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const ruffle = Math.sin(Math.atan2(y, x) * 9 + z * 16) * Math.cos(z * 13) * 0.13 + 0.92;
    position.setXYZ(i, x * ruffle, y * ruffle, z * ruffle * 0.72);
  }
  head.computeVertexNormals();
  return head;
}

let petal;
const flowerMaterial = () => (petal ??= new MeshStandardMaterial({ roughness: 0.82, envMapIntensity: 0.35 }));

export const flowerTones = ["#f39a12", "#ee6a0c", "#f7bd2c", "#c81e4e", "#fff1d6"];

/**
 * A group of flower heads. `spots` are [x, y, z, size, tone]. `place(mesh,
 * dummy)` may be used by the owner to move them each frame through `meshRef`.
 */
export default function Marigolds({ spots, meshRef, castShadow = true, ...props }) {
  const own = useRef(null);
  const ref = meshRef ?? own;
  const dummy = useMemo(() => new Object3D(), []);
  useLayoutEffect(() => {
    const color = new Color();
    spots.forEach(([x, y, z, size, tone = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(i * 1.3, i * 2.1, i);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      ref.current.setColorAt(i, color.set(flowerTones[tone % flowerTones.length]));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [dummy, ref, spots]);
  useEffect(() => () => { head = null; petal = null; }, []);
  return <instancedMesh ref={ref} args={[marigold(), flowerMaterial(), spots.length]} frustumCulled={false} castShadow={castShadow} {...props} />;
}
