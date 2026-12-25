"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MathUtils } from "three";
import { cue, settle } from "@/lib/cues";
import { useSlot } from "../InSlot";
import { prefersReducedMotion } from "../lib/quality";
import { pointer } from "../lib/stage";

/**
 * Brings a model in from in front of the page: it swings round and settles
 * with some weight, leans towards the pointer, then tips away as it leaves.
 * `flat` keeps it square to the screen, for models with page text on top.
 */
export default function Arrival({ cueName, from = 0, to = 0.5, side = 1, flat = false, children }) {
  const group = useRef(null);
  const slot = useSlot();
  const still = useMemo(() => prefersReducedMotion(), []);
  useFrame(({ clock }) => {
    if (!slot.current.visible || still) return;
    const { progress } = slot.current;
    const come = settle(cue(cueName).p, from, to, flat ? 0.5 : 1.2);
    const away = 1 - come;
    const leave = MathUtils.smoothstep(progress, 0.8, 1.05);
    const node = group.current;
    const lean = flat ? 0.12 : 1;
    node.position.set(side * away * 1.7, -away * 0.9 + leave * 0.3, away * 3.1 - leave * 0.1 + (flat ? 0 : 0.12 + Math.sin(clock.elapsedTime * 0.7 + side) * 0.04));
    node.rotation.set(away * 0.5 - leave * 0.55, side * (away * -1.25) + (pointer.x * 0.16 - side * 0.09) * lean, side * away * 0.16);
  });
  return <group ref={group}>{children}</group>;
}
