"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { wordsIn } from "@/components/motion/Reveal";
import Track from "@/components/motion/Track";
import { cascade, reducedMotion } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import Mandala from "@/components/ornaments/Mandala";
import { cue } from "@/lib/cues";
import { formatGujaratiDate } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { couple, hero, opening, wedding } = siteContent;

/* Scroll: the lines part and fly past the visitor, then the gate's light carries a new line. */
function travel(timeline, select) {
  const lines = select("[data-line]");
  timeline
    .to(lines, { yPercent: (i) => -120 - i * 26, z: 260, rotationX: 32, opacity: 0, transformPerspective: 700, duration: 0.17, ease: "power2.in", stagger: 0.012 }, 0.02)
    .to(select("[data-hint]"), { autoAlpha: 0, y: 40, duration: 0.05 }, 0.01);
  cascade(timeline, select("[data-gate] .word"), { autoAlpha: 0, scale: 0.2, z: -500, rotationY: -50, transformPerspective: 700 }, 0.79, { duration: 0.09, amount: 0.07, ease: "power3.out" });
}

/** Opening scene: sunrise, names, and the descent through the palace gate. */
export default function Hero() {
  const ref = useRef(null);

  useGSAP((_, contextSafe) => {
    const root = document.documentElement;
    const intro = cue("intro");
    if (reducedMotion()) {
      intro.p = 1;
      root.dataset.opened = "";
      return undefined;
    }
    const select = gsap.utils.selector(ref);
    let played = false;
    const play = contextSafe(() => {
      if (played) return;
      played = true;
      root.dataset.opened = "";
      const words = (name) => select(`[data-line="${name}"] .word`);
      const enter = { ...wordsIn, duration: 1.3, ease: "back.out(1.4)", stagger: 0.12 };
      const name = {
        autoAlpha: 0, scale: 2.1, rotationX: -70, z: 320, filter: "blur(14px)", color: "#e9b04a", transformPerspective: 800, duration: 1.7, ease: "power3.out", stagger: 0.16, clearProps: "filter",
      };
      gsap.timeline()
        .to(intro, { p: 1, duration: 5.6, ease: "sine.inOut" }, 0)
        .from(words("invocation"), enter, 0.7)
        .from(words("title"), enter, 1.2)
        .from(words("groom"), name, 1.9)
        .from(words("joiner"), { ...enter, scale: 0, rotation: 180 }, 2.7)
        .from(words("bride"), name, 3)
        .from(words("date"), enter, 4)
        .from(select("[data-hint-in]"), { autoAlpha: 0, y: -30, duration: 1 }, 5.2)
        .timeScale(window.scrollY > 40 ? 6 : 1);
    });
    if (["ready", "none"].includes(root.dataset.stage)) play();
    window.addEventListener("stage-ready", play);
    /* A very slow device still gets the names. */
    const patience = setTimeout(play, 14000);
    const watcher = new MutationObserver(() => { if (root.dataset.stage === "none") play(); });
    watcher.observe(root, { attributes: true, attributeFilter: ["data-stage"] });
    return () => {
      window.removeEventListener("stage-ready", play);
      clearTimeout(patience);
      watcher.disconnect();
      delete root.dataset.opened;
      intro.p = 0;
    };
  }, { scope: ref });

  return (
    <div ref={ref}>
      <Track name="hero" id="hero" length={4.8} rest={0} labelledBy="hero-title" build={travel}>
        <div className="hero-wait absolute inset-0 grid place-content-center justify-items-center gap-6 transition-opacity duration-700" role="status">
          <Mandala className="size-40 animate-[spin_18s_linear_infinite] md:size-52" />
          <p className="font-title text-lead text-maroon">{opening.loading}</p>
        </div>
        <div className="hero-names flex h-full flex-col items-center px-gutter pt-22 text-center md:pt-24">
          <p data-line="invocation" className="font-title text-lead font-medium text-royal"><Words>{hero.invocation}</Words></p>
          <h1 id="hero-title" data-line="title" className="mt-1 text-heading font-semibold text-royal"><Words>{hero.title}</Words></h1>
          <p className="font-title text-title font-bold text-maroon">
            <span data-line="groom" className="block"><Words>{couple.groom.name}</Words></span>
            <span data-line="joiner" className="block text-lead font-medium text-royal"><Words>{couple.joiner}</Words></span>
            <span data-line="bride" className="block"><Words>{couple.bride.name}</Words></span>
          </p>
          <p data-line="date" className="mt-1 text-body font-medium text-royal"><Words>{formatGujaratiDate(wedding.date, wedding.dateFallback)}</Words></p>
        </div>
        <p data-gate className="absolute inset-x-0 top-1/2 mx-auto max-w-4xl -translate-y-1/2 px-gutter text-center font-title text-title font-semibold text-maroon motion-reduce:hidden">
          <Words>{hero.line}</Words>
        </p>
        <div data-hint className="absolute inset-x-0 bottom-6 motion-reduce:hidden"><p data-hint-in className="hero-names flex flex-col items-center gap-1 text-label font-medium text-ivory [text-shadow:0_1px_8px_rgb(60_20_10/0.9)]">
          {hero.scrollHint}
          <svg viewBox="0 0 24 24" className="size-6 animate-bounce" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
        </p></div>
      </Track>
    </div>
  );
}
