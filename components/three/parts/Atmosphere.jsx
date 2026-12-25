"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Object3D } from "three";
import { onStageEvent } from "@/lib/cues";
import { gold, paper } from "../lib/materials";
import { getQuality, prefersReducedMotion } from "../lib/quality";
import { homeView, stage, useHomeView } from "../lib/stage";

/** Embossed paper behind everything. It scrolls with the page. */
export function PaperWall({ z = -0.95 }) {
  const mesh = useRef(null);
  const { width, height } = useHomeView();
  const TILE = 3.4;
  const size = [width * 1.35, height * 1.35];

  useFrame(({ size: screen }) => {
    const { map, bumpMap } = mesh.current.material;
    const travelled = (window.scrollY / screen.height) * height;
    [map, bumpMap].forEach((texture) => {
      texture.repeat.set(size[0] / TILE, size[1] / TILE);
      texture.offset.set(-size[0] / TILE / 2, -(size[1] / 2 + travelled * 1.08) / TILE);
    });
  });

  return (
    <mesh ref={mesh} position-z={z} scale={[size[0], size[1], 1]} material={paper()} receiveShadow>
      <planeGeometry />
    </mesh>
  );
}

/** Cupped rose petal, about one unit long. */
function rosePetal() {
  const positions = [];
  const index = [];
  const n = 6;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) {
      const t = i / n;
      const s = (j / n) * 2 - 1;
      const half = 0.52 * Math.pow(Math.sin(Math.PI * (0.08 + t * 0.8)), 0.7);
      positions.push(s * half, t - 0.5, 0.22 * (s * s) + 0.3 * (t - 0.45) ** 2);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * (n + 1) + j;
      index.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const random = (i, k) => Math.abs(Math.sin((i + 1) * 12.9898 * k) * 43758.5453) % 1;

/**
 * Rose petals tumbling down past the camera, at different depths and speeds.
 * They travel with the camera, so every world has them.
 */
export function FallingPetals() {
  const mesh = useRef(null);
  const count = getQuality().petals;
  const still = useMemo(() => prefersReducedMotion(), []);
  const geometry = useMemo(() => rosePetal(), []);
  const { dummy, petals } = useMemo(() => ({
    dummy: new Object3D(),
    petals: Array.from({ length: count }, (_, i) => {
      const r = (k) => random(i, k);
      /* Most petals fall near the edges, clear of the words. */
      const x = (i % 2 ? 1 : -1) * (0.5 - r(1) ** 2 * 0.34);
      return { x, y: r(2), z: r(3) * 2.6 - 0.4, speed: 0.2 + r(4) * 0.3, phase: r(5) * 6.28, size: 0.075 + r(6) * 0.06 };
    }),
  }), [count]);
  const flow = useRef({ scroll: 0, gust: 0 });

  useFrame(({ clock, size, camera }, delta) => {
    const { width, height } = homeView(size);
    const time = still ? 0 : clock.elapsedTime;
    const state = flow.current;
    const scrolled = still ? 0 : (window.scrollY / size.height) * height;
    /* Quick scrolling stirs the air: petals swirl sideways, then calm down. */
    state.gust += ((still ? 0 : scrolled - state.scroll) * 1.6 - state.gust) * Math.min(1, delta * 2.5);
    state.scroll = scrolled;
    const span = height * 1.3;
    const lift = stage.world === "paper" ? 0.25 : 0.08;
    petals.forEach((petal, i) => {
      const fall = petal.y * span + time * petal.speed - scrolled * (lift + petal.z * lift * 0.5);
      const y = span / 2 - (((fall % span) + span) % span);
      const swirl = Math.sin(time * 0.7 + petal.phase) * 0.28 + state.gust * Math.cos(petal.phase + time * 2) * 0.7;
      dummy.position.set(petal.x * width * 1.1 + swirl, y, petal.z);
      dummy.rotation.set(time * petal.speed * 3 + petal.phase + state.gust * 2, petal.phase * 2 + time * 0.5, Math.sin(time * 0.8 + petal.phase));
      dummy.scale.setScalar(petal.size);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    /* Same place on screen whichever way the camera faces. */
    const away = stage.world !== "paper";
    mesh.current.castShadow = !away;
    if (away) {
      mesh.current.position.set(0, 0, -7).applyMatrix4(camera.matrixWorld);
      mesh.current.quaternion.copy(camera.quaternion);
      mesh.current.scale.setScalar(0.62);
    } else {
      mesh.current.position.set(0, 0, 0);
      mesh.current.quaternion.identity();
      mesh.current.scale.setScalar(1);
    }
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color="#d8476a" roughness={0.8} envMapIntensity={0.3} side={DoubleSide} />
    </instancedMesh>
  );
}

const FLAKES = 90;

/**
 * Specks of gold leaf hanging in the light. They glint as they turn, and part
 * of them fly out as a burst when a seal breaks or the gold leaf is cleared.
 */
export function GoldDust() {
  const mesh = useRef(null);
  const still = useMemo(() => prefersReducedMotion(), []);
  const ambient = getQuality().name === "high" ? 46 : 20;
  const { dummy, flakes } = useMemo(() => ({
    dummy: new Object3D(),
    flakes: Array.from({ length: ambient + FLAKES }, (_, i) => ({
      x: random(i, 1.3) - 0.5, y: random(i, 2.1), z: random(i, 3.7) * 3 - 0.3, phase: random(i, 4.9) * 6.28, speed: 0.04 + random(i, 5.3) * 0.08, life: 0, vx: 0, vy: 0, vz: 0,
    })),
  }), [ambient]);
  const view = useRef(null);
  const next = useRef(0);

  useEffect(() => onStageEvent((event) => {
    const count = { burst: 45, dust: 3 }[event.type];
    if (!count || still || !view.current) return;
    const { width, height } = homeView(view.current);
    const x = (event.x / view.current.width - 0.5) * width;
    const y = (0.5 - event.y / view.current.height) * height;
    for (let i = 0; i < count; i++) {
      const flake = flakes[ambient + (next.current++ % FLAKES)];
      const angle = Math.random() * Math.PI * 2;
      const force = 1.2 + Math.random() * 3.4;
      Object.assign(flake, { x: x + Math.cos(angle) * 0.2, y: y + Math.sin(angle) * 0.2, z: 1, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force + 1.6, vz: Math.random() * 2, life: 1 });
    }
  }), [ambient, flakes, still]);

  useFrame(({ clock, size, camera }, rawDelta) => {
    view.current = size;
    const delta = Math.min(rawDelta, 0.05);
    const { width, height } = homeView(size);
    const time = still ? 0 : clock.elapsedTime;
    const away = stage.world !== "paper";
    flakes.forEach((flake, i) => {
      if (i < ambient) {
        const rise = (flake.y + time * flake.speed * 0.3) % 1;
        dummy.position.set(flake.x * width * 1.1 + Math.sin(time * 0.4 + flake.phase) * 0.25, (rise - 0.5) * height * 1.2, flake.z);
        dummy.scale.setScalar((0.012 + (i % 5) * 0.004) * Math.sin(rise * Math.PI));
      } else if (flake.life > 0) {
        flake.life -= delta * 0.55;
        flake.vy -= 3.2 * delta;
        ["x", "y", "z"].forEach((axis) => { flake[axis] += flake[`v${axis}`] * delta; flake[`v${axis}`] *= 1 - delta * 1.3; });
        dummy.position.set(flake.x, flake.y, flake.z);
        dummy.scale.setScalar(0.045 * Math.min(1, Math.max(0, flake.life) * 2));
      } else dummy.scale.setScalar(0);
      dummy.rotation.set(time * 1.7 + flake.phase, time * 2.3 + flake.phase, 0);
      dummy.scale.z *= 0.2;
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (away) {
      mesh.current.position.set(0, 0, -6).applyMatrix4(camera.matrixWorld);
      mesh.current.quaternion.copy(camera.quaternion);
      mesh.current.scale.setScalar(0.5);
    } else {
      mesh.current.position.set(0, 0, 0);
      mesh.current.quaternion.identity();
      mesh.current.scale.setScalar(1);
    }
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, gold(), flakes.length]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}
