"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cue } from "@/lib/cues";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Ties `cue(name)` to the scroll position of `ref`. `build(timeline, select)`
 * adds the page's own animation to the same one-second timeline.
 * With reduced motion the cue rests at `rest` and the page stays as written.
 */
export function useCue(ref, name, { start = "top 85%", end = "top 25%", rest = 1, scrub = 0.6 } = {}, build) {
  useGSAP(
    () => {
      const state = cue(name);
      if (reducedMotion()) {
        state.p = rest;
        return;
      }
      const timeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: { trigger: ref.current, start, end, scrub, invalidateOnRefresh: true },
      });
      timeline.fromTo(state, { p: 0 }, { p: 1, ease: "none", duration: 1 }, 0);
      build?.(timeline, gsap.utils.selector(ref));
    },
    { scope: ref },
  );
}

/** Uncovers page text from the middle outwards, in step with 3D shutters. */
export function curtain(timeline, select, from, to) {
  timeline.fromTo(select("[data-curtain]"),
    { clipPath: "inset(0% 50% 0% 50%)", autoAlpha: 0 },
    { clipPath: "inset(-10% -5% -10% -5%)", autoAlpha: 1, duration: to - from, ease: "sine.inOut" }, from);
}

/**
 * Brings elements in one after another on a scrubbed timeline. Each gets its
 * own tween, because GSAP leaves all but the first of a scrubbed stagger
 * visible until their turn comes.
 */
export function cascade(timeline, targets, from, at, { duration, each = 0, amount, ...to }) {
  const gap = amount && targets.length > 1 ? amount / (targets.length - 1) : each;
  const rest = Object.fromEntries(Object.keys(from).map((key) => [key, { autoAlpha: 1, opacity: 1, scale: 1 }[key] ?? 0]));
  ["transformPerspective", "transformOrigin"].forEach((key) => { if (key in from) rest[key] = from[key]; });
  targets.forEach((target, i) => {
    timeline.fromTo(target, from, { ...rest, ...to, duration, immediateRender: true }, at + i * gap);
  });
}
