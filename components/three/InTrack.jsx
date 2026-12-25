"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { SlotContext } from "./InSlot";
import { readTrack } from "./lib/slots";
import { stage, VIEW_HEIGHT } from "./lib/stage";

/**
 * Holds models for a pinned scene, centred on the screen. They rise with the
 * page, stay while it is pinned and leave with it. `onFrame(track, clock,
 * delta, state)` runs only while the scene can be seen.
 */
export default function InTrack({ name, world = "paper", onFrame, children }) {
  const group = useRef(null);
  const slot = useRef({ visible: false, progress: 0.5 });
  useFrame((state, delta) => {
    const track = readTrack(name, state.size.height);
    const visible = Boolean(track?.visible) && stage.world === world;
    group.current.visible = visible;
    slot.current.visible = visible;
    if (!visible) return;
    group.current.position.y = -track.offset * VIEW_HEIGHT;
    onFrame?.(track, state.clock.elapsedTime, Math.min(delta, 0.05), state);
  }, -1);
  return (
    <SlotContext.Provider value={slot}>
      <group ref={group} visible={false}>{children}</group>
    </SlotContext.Provider>
  );
}
