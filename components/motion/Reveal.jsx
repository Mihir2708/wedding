"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { reducedMotion } from "./useCue";

/** Words tip up from the page like letterpress, turning from gold to ink. */
export const wordsIn = {
  autoAlpha: 0, rotationX: -95, yPercent: 55, scale: 0.86, color: "#d9a441", transformOrigin: "50% 100% -12px", transformPerspective: 600,
};

/**
 * Entrance and exit for text. Words inside tip up one after another, elements
 * marked `data-draw` draw themselves from the centre and `data-pop` spring in.
 * On the way out the whole block tilts back into the distance.
 */
export default function Reveal({ as: Tag = "div", stagger = 0.055, start = "top 86%", exit = true, className = "", children, ...props }) {
  const ref = useRef(null);
  useGSAP(
    () => {
      if (reducedMotion()) return;
      const select = gsap.utils.selector(ref);
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start, toggleActions: "play none none reverse" },
      });
      const words = select(".word");
      if (words.length) {
        timeline.from(words, { ...wordsIn, duration: 1.05, ease: "back.out(1.5)", stagger: { amount: Math.min(1.1, words.length * stagger) } }, 0);
      }
      const draw = select("[data-draw]");
      if (draw.length) timeline.from(draw, { clipPath: "inset(0 50% 0 50%)", duration: 1.3, ease: "power3.inOut" }, 0.3);
      const pop = select("[data-pop]");
      if (pop.length) timeline.from(pop, { autoAlpha: 0, scale: 0.4, rotation: -18, duration: 0.9, ease: "back.out(2)", stagger: 0.12 }, 0.35);
      if (exit) {
        gsap.fromTo(ref.current, { rotationX: 0, scale: 1, opacity: 1 }, {
          rotationX: 38, scale: 0.88, opacity: 0, transformOrigin: "50% 100%", transformPerspective: 900, ease: "power1.in", immediateRender: false,
          scrollTrigger: { trigger: ref.current, start: "bottom 24%", end: "bottom 4%", scrub: 0.4 },
        });
      }
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={`reveal ${className}`} {...props}>
      {children}
    </Tag>
  );
}
