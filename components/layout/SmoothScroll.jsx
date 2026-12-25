"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { setScroller } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

/** Eased wheel scrolling on the GSAP clock. Touch keeps its native feel. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.11, anchors: { offset: -72 } });
    const tick = (time) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    /* Prioritised, so 3D scenes on the same clock read the new position. */
    gsap.ticker.add(tick, false, true);
    gsap.ticker.lagSmoothing(0);
    setScroller(lenis);
    return () => {
      setScroller(null);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
