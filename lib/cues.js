/**
 * Cues join the page to the 3D stage. Each scene has one GSAP timeline, driven
 * by ScrollTrigger, that moves the words and also `cue(name).p` (0 to 1). The
 * 3D models read that same number, so the two can never drift apart.
 */

const cues = new Map();

export function cue(name) {
  if (!cues.has(name)) cues.set(name, { p: 0 });
  return cues.get(name);
}

/** Share of `p` lying between two marks, eased at both ends. */
export function between(p, from, to) {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** Like `between`, but swings a little past the end before it settles. */
export function settle(p, from, to, over = 1.4) {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from))) - 1;
  return 1 + (over + 1) * t ** 3 + over * t ** 2;
}

/**
 * Place in the story for a scroll value: rests on each picture, then glides
 * on to the next. `storyPoint` is the scroll value that rests on picture `i`.
 */
export function storyPosition(p, count) {
  const x = Math.min(count - 1, Math.max(0, ((p - 0.1) / 0.84) * count - 0.5));
  const whole = Math.floor(x);
  return whole + between(x - whole, 0.24, 0.76);
}
export const storyPoint = (i, count) => 0.1 + (0.84 * (i + 0.5)) / count;

/* Small events from the page to the stage: "burst" and "nudge". */
const listeners = new Set();
export const onStageEvent = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const sendToStage = (event) => listeners.forEach((listener) => listener(event));
