"use client";

import { useRef } from "react";
import Section from "@/components/layout/Section";
import Track from "@/components/motion/Track";
import { cascade } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import SectionHeading from "@/components/ui/SectionHeading";
import { cue, sendToStage } from "@/lib/cues";
import { glideToTrack } from "@/lib/scroll";
import siteContent from "@/lib/siteContent";
import GoldLeaf from "./GoldLeaf";

const { invitation } = siteContent;

/* Marks match InvitationCard.jsx: covers open by 0.43, the page turns 0.60–0.71. */
function read(timeline, select) {
  timeline
    .to(select("[data-seal]"), { autoAlpha: 0, duration: 0.03 }, 0.16)
    .fromTo(select("[data-first]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0.35)
    .fromTo(select("[data-first]"), { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 100% 0% 0%)", duration: 0.075, ease: "sine.in" }, 0.6)
    .fromTo(select("[data-second]"), { autoAlpha: 0, scale: 0.86, rotationY: 28, transformPerspective: 900 }, { autoAlpha: 1, scale: 1, rotationY: 0, duration: 0.09 }, 0.69);
  cascade(timeline, select("[data-first] .word"), { opacity: 0, rotationX: -90, y: 14, scale: 0.8, transformOrigin: "50% 100%", transformPerspective: 500 }, 0.35, { duration: 0.06, amount: 0.12 });
}

/** Heading, then the pinned card: seal, covers, letter, gold leaf. */
export default function Invitation() {
  const seal = useRef(null);
  const open = () => {
    const box = seal.current.getBoundingClientRect();
    sendToStage({ type: "burst", x: box.left + box.width / 2, y: box.top + box.height / 2 });
    if (cue("invitation").p < 0.5) glideToTrack("invitation", 0.52, 3.2);
  };
  return (
    <>
      <Section id="invitation" labelledBy="invitation-title" className="px-gutter pt-section">
        <SectionHeading id="invitation-title" kicker={invitation.kicker} title={invitation.title} />
      </Section>
      <Track name="invitation" length={5.2} rest={0.55} labelledBy="invitation-title" build={read}>
        <div className="card-page">
          <div className="stage-fallback absolute inset-0"><RoyalFrame className="size-full" /></div>
          <button ref={seal} type="button" data-seal onClick={open} aria-label={invitation.openLabel} className="absolute left-1/2 top-1/2 z-10 size-32 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full motion-reduce:hidden" />
          <div data-first className="absolute inset-0 flex flex-col justify-center px-[13%] py-[11%] text-center">
            <p className="font-title text-heading font-semibold text-maroon"><Words>{invitation.greeting}</Words></p>
            {invitation.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-label leading-relaxed text-royal md:mt-4 md:text-lead"><Words>{paragraph}</Words></p>
            ))}
            <p className="mt-5 text-label text-peacock md:mt-7"><Words>{invitation.signoffLabel}</Words></p>
            <p className="font-title text-lead font-semibold text-maroon"><Words>{invitation.signoff}</Words></p>
          </div>
          <div data-second className="absolute inset-0 px-[14%] py-[12%] motion-reduce:hidden"><GoldLeaf /></div>
        </div>
      </Track>
    </>
  );
}
