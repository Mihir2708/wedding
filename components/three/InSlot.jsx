"use client";

import { useFrame } from "@react-three/fiber";
import { createContext, useContext, useRef } from "react";
import { getSlot } from "./lib/slots";
import { homeView, stage } from "./lib/stage";

export const SlotContext = createContext(null);

/**
 * Per-frame state of the surrounding slot:
 * `visible` and `progress` (0 entering at the bottom, 1 leaving at the top).
 */
export const useSlot = () => useContext(SlotContext);

/** Fits a model of nominal `width` × `height` units into a page slot. */
export default function InSlot({ name, width, height, children }) {
  const group = useRef(null);
  const state = useRef({ visible: false, progress: 0 });

  useFrame(({ size }) => {
    const slot = getSlot(name);
    const node = group.current;
    if (!node) return;
    const top = slot ? slot.top - window.scrollY : Infinity;
    const margin = size.height * 0.3;
    const visible = Boolean(slot) && stage.world === "paper" && top < size.height + margin && top + slot.height > -margin;
    node.visible = visible;
    state.current.visible = visible;
    if (!visible) return;

    const unit = homeView(size).width / size.width;
    node.position.set(
      (slot.left + slot.width / 2 - size.width / 2) * unit,
      (size.height / 2 - top - slot.height / 2) * unit,
      0,
    );
    node.scale.setScalar(Math.min(slot.width / width, slot.height / height) * unit);
    state.current.progress = (size.height - top) / (size.height + slot.height);
  }, -1);

  return (
    <SlotContext.Provider value={state}>
      <group ref={group} visible={false}>
        {children}
      </group>
    </SlotContext.Provider>
  );
}
