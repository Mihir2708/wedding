"use client";

import Section from "@/components/layout/Section";
import Reveal from "@/components/motion/Reveal";
import Track from "@/components/motion/Track";
import { cascade } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import siteContent from "@/lib/siteContent";
import { Emblem } from "./SaveTheDate";

const { blessing, couple } = siteContent;

/* The last words rise out of the sunset, one line at a time. */
function farewell(timeline, select) {
  const rise = { autoAlpha: 0, yPercent: 130, z: -420, rotationX: 60, scale: 0.7, transformPerspective: 700 };
  cascade(timeline, select("[data-last=kicker] .word"), rise, 0.52, { duration: 0.1, each: 0.03 });
  cascade(timeline, select("[data-last=title] .word"), rise, 0.6, { duration: 0.12, amount: 0.12, ease: "power3.out" });
  timeline.fromTo(select("[data-last=rule]"), { scaleX: 0 }, { scaleX: 1, duration: 0.1, immediateRender: true }, 0.78);
  cascade(timeline, select("[data-last=signoff] .word"), rise, 0.8, { duration: 0.09, amount: 0.07 });
}

/** Thanks on paper, then the walk into the village at sunset. */
export default function Finale() {
  return (
    <>
      <Section id="blessing" labelledBy="blessing-title" className="px-gutter pb-[45svh] pt-section text-center">
        <Emblem name="emblem-end" />
        <Reveal className="mx-auto mt-10 max-w-3xl">
          <h2 id="blessing-title" className="text-title font-bold text-maroon">
            <span className="block"><Words>{couple.groom.name}</Words></span>
            <span className="block text-lead font-medium text-royal"><Words>{couple.joiner}</Words></span>
            <span className="block"><Words>{couple.bride.name}</Words></span>
          </h2>
          <p className="mt-6 text-lead text-royal"><Words>{blessing.message}</Words></p>
        </Reveal>
      </Section>
      <Track name="finale" length={4.8} labelledBy="finale-title" build={farewell}>
        <div className="absolute inset-x-0 top-[13%] px-gutter text-center text-ivory [text-shadow:0_2px_18px_rgb(40_8_30/0.75)]">
          <p data-last="kicker" className="font-title text-heading font-medium text-gold-light"><Words>{blessing.kicker}</Words></p>
          <h2 id="finale-title" data-last="title" className="mx-auto max-w-4xl text-title font-semibold"><Words>{blessing.title}</Words></h2>
          <div data-last="rule" className="mx-auto mt-4 h-px w-64 bg-linear-to-r from-transparent via-gold-light to-transparent" />
          <p data-last="signoff" className="mt-4 text-lead"><Words>{blessing.signoff}</Words></p>
        </div>
      </Track>
    </>
  );
}
