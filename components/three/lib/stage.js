/** Shared state of the running stage: which world is showing, and the pointer. */
import { MathUtils } from "three";
import { useThree } from "@react-three/fiber";

/** The camera's resting place. Page slots are mapped to the view from here. */
export const HOME = { z: 12, fov: 30 };
export const HALF_VIEW = Math.tan(MathUtils.degToRad(HOME.fov / 2));
export const VIEW_HEIGHT = 2 * HOME.z * HALF_VIEW;

/** View size in units at z = 0 from the resting camera. */
export const homeView = (size) => ({ width: (VIEW_HEIGHT * size.width) / size.height, height: VIEW_HEIGHT });
export const useHomeView = () => homeView(useThree((state) => state.size));

export const stage = {
  world: "palace", // "palace", "paper" or "village"
  ready: false,
  loading: 0, // groups of pieces still being built
  day: 0, // 0 dawn … 1 full morning, or 0 afternoon … 1 dusk in the village
  glow: { x: 0, y: 0, z: 2, intensity: 0, color: "#ffb45e" }, // the one warm lamp
};

/** Pointer in −1…1, smoothed, with its sideways speed in pixels per frame. */
export const pointer = { x: 0, y: 0, px: -1e4, py: -1e4, speed: 0 };
