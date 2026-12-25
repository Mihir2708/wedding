"use client";

import { useRef } from "react";
import Section from "@/components/layout/Section";
import Reveal from "@/components/motion/Reveal";
import { curtain, useCue } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import Mandala from "@/components/ornaments/Mandala";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import StageSlot from "@/components/three/StageSlot";
import { formatGujaratiDate, formatGujaratiTime } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { saveTheDate, wedding } = siteContent;

/** Medallion that spins in; `name` is its slot and cue. */
export function Emblem({ name, className = "" }) {
  const ref = useRef(null);
  useCue(ref, name, { start: "top 95%", end: "center 55%" });
  return (
    <div ref={ref} className={`mx-auto size-36 md:size-44 ${className}`}>
      <StageSlot name={name} className="size-full"><Mandala className="size-full" /></StageSlot>
    </div>
  );
}

/** Window on chains whose shutters open to show the date. */
export default function SaveTheDate() {
  const ref = useRef(null);
  useCue(ref, "date", { start: "top 98%", end: "center 55%" }, (timeline, select) => curtain(timeline, select, 0.46, 0.8));
  return (
    <Section id="date" labelledBy="date-title" className="px-gutter py-section text-center">
      <Emblem name="emblem" />
      <Reveal className="mt-8">
        <p className="font-title text-lead font-medium text-royal"><Words>{saveTheDate.kicker}</Words></p>
        <h2 id="date-title" className="text-title font-semibold text-maroon"><Words>{saveTheDate.title}</Words></h2>
      </Reveal>
      <div ref={ref} className="relative mx-auto mt-24 max-w-3xl md:mt-28">
        <StageSlot name="date" className="aspect-[4.6/2.8] w-full"><RoyalFrame className="size-full bg-maroon" /></StageSlot>
        <div data-curtain className="absolute inset-x-[15%] bottom-[14%] top-[22%] grid place-content-center text-ivory">
          <p className="text-gilded font-title text-[clamp(1.15rem,0.8rem+1.8vw,2.25rem)] font-semibold leading-relaxed">{formatGujaratiDate(wedding.date, wedding.dateFallback)}</p>
          <p className="mt-1 text-label md:text-lead">{formatGujaratiTime(wedding.time, wedding.timeFallback)}</p>
        </div>
      </div>
    </Section>
  );
}
