/** Picks a rendering budget once per visit, based on the device. */

const budgets = {
  high: { name: "high", dpr: [1, 2], dprRange: { min: 0.8, max: 2 }, shadowSize: 2048, texture: 1, detail: 1, petals: 46 },
  low: { name: "low", dpr: [1, 1.5], dprRange: { min: 1, max: 1.5 }, shadowSize: 1024, texture: 0.5, detail: 0.6, petals: 18 },
};

let cached;

export function getQuality() {
  if (cached) return cached;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const modest = (navigator.hardwareConcurrency ?? 8) <= 4 || (navigator.deviceMemory ?? 8) <= 4;
  cached = (touch && small) || modest ? budgets.low : budgets.high;
  return cached;
}

export function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
