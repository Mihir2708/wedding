"use client";

import { useRef } from "react";
import Section from "@/components/layout/Section";
import Reveal from "@/components/motion/Reveal";
import { cascade, curtain, useCue } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import StageSlot from "@/components/three/StageSlot";
import SectionHeading from "@/components/ui/SectionHeading";
import siteContent from "@/lib/siteContent";

const { couple, family } = siteContent;

/** Portrait window; its shutters open as the visitor arrives. */
function Person({ who, className }) {
  const person = couple[who];
  const ref = useRef(null);
  useCue(ref, who, { start: "top 100%", end: "center 56%" });
  return (
    <div className={`text-center ${className}`}>
      <div ref={ref}>
        <StageSlot name={who} className="mx-auto aspect-[3.3/4.3] w-full max-w-lg"><RoyalFrame className="size-full" /></StageSlot>
      </div>
      {person.photo && <p className="sr-only">{person.photoAlt}</p>}
      <Reveal className="mt-6">
        <p className="font-title text-lead font-medium text-royal"><Words>{person.role}</Words></p>
        <h3 className="text-title font-bold text-maroon"><Words>{`${person.honorific} ${person.name}`}</Words></h3>
        <p className="mt-2 text-royal"><Words>{person.parents}</Words></p>
        <p className="font-medium text-maroon"><Words>{`${person.relation}, ${person.hometown}`}</Words></p>
        <p className="mx-auto mt-3 max-w-md text-royal"><Words>{person.about}</Words></p>
      </Reveal>
    </div>
  );
}

function FamilyWindow({ side }) {
  const ref = useRef(null);
  const name = `family-${side.id}`;
  useCue(ref, name, { start: "top 100%", end: "center 56%" }, (timeline, select) => {
    curtain(timeline, select, 0.48, 0.82);
    cascade(timeline, select("[data-row]"), { scale: 0.7, rotationX: -70, transformPerspective: 600 }, 0.6, { duration: 0.2, each: 0.05, ease: "back.out(1.6)" });
  });
  return (
    <div ref={ref} className="relative mx-auto w-full max-w-lg text-center">
      <StageSlot name={name} className="aspect-[3.9/4.1] w-full"><RoyalFrame className="size-full bg-maroon" /></StageSlot>
      <div data-curtain className="absolute inset-x-[15%] bottom-[12%] top-[17%] flex flex-col justify-center text-ivory">
        <h3 className="text-gilded text-heading font-semibold">{side.title}</h3>
        <dl className="mt-1 space-y-1 md:mt-3 md:space-y-3">
          {side.members.map((member) => (
            <div key={member.relation} data-row>
              <dt className="text-label text-gold-light">{member.relation}</dt>
              <dd className="font-title leading-normal md:text-lead">{member.names}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default function Couple() {
  return (
    <>
      <Section id="couple" labelledBy="couple-title" className="px-gutter py-section">
        <SectionHeading id="couple-title" kicker={couple.kicker} title={couple.title} subtitle={couple.subtitle} />
        <div className="mx-auto mt-20 grid max-w-6xl gap-24 md:grid-cols-2 md:gap-14">
          <Person who="groom" />
          <Person who="bride" className="md:mt-24" />
        </div>
      </Section>
      <Section id="family" labelledBy="family-title" className="px-gutter py-section">
        <SectionHeading id="family-title" kicker={family.kicker} title={family.title} subtitle={family.message} />
        <div className="mx-auto mt-20 grid max-w-6xl gap-16 md:grid-cols-2 md:gap-12">
          {family.sides.map((side) => <FamilyWindow key={side.id} side={side} />)}
        </div>
      </Section>
    </>
  );
}
