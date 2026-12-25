"use client";

import { useEffect, useRef, useState } from "react";
import Section from "@/components/layout/Section";
import Reveal from "@/components/motion/Reveal";
import { useCue } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import StageSlot from "@/components/three/StageSlot";
import { isSample, timeLeft } from "@/lib/countdown";
import SectionHeading from "@/components/ui/SectionHeading";
import { sendToStage } from "@/lib/cues";
import { formatGujaratiDate, toGujaratiDigits } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { countdown, wedding } = siteContent;
const units = Object.values(countdown.units);

/** Four arches on chains. Tap one and it spins on its chain. */
export default function Countdown() {
  const ref = useRef(null);
  const [left, setLeft] = useState(null);
  useCue(ref, "countdown", { start: "top 100%", end: "center 62%" });

  useEffect(() => {
    const tick = () => setLeft(timeLeft());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);
  const over = left && !isSample && left.every((value) => value === 0);

  return (
    <Section id="countdown" labelledBy="countdown-title" className="px-gutter py-section">
      <SectionHeading id="countdown-title" kicker={countdown.kicker} title={over ? countdown.finished : countdown.title} />
      <ul ref={ref} className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-32 pt-24 md:grid-cols-4 md:pt-36">
        {units.map((unit, i) => (
          <li key={unit} className="text-center" onPointerDown={() => sendToStage({ type: "nudge", name: `arch-${i}` })}>
            <StageSlot name={`arch-${i}`} className="aspect-5/7 w-full cursor-pointer">
              <RoyalFrame className="grid size-full place-items-center">
                <span aria-hidden="true" className="block font-title text-title font-bold text-maroon">{left ? toGujaratiDigits(left[i], 2) : "૦૦"}</span>
                <span aria-hidden="true" className="block font-title text-lead text-royal">{unit}</span>
              </RoyalFrame>
            </StageSlot>
            {/* Minutes are often enough for a screen reader; seconds are only shown. */}
            {i < 3 && left && <p className="sr-only">{toGujaratiDigits(left[i])} {unit}</p>}
          </li>
        ))}
      </ul>
      <Reveal className="mt-10 text-center">
        <p className="font-title text-lead font-medium text-royal"><Words>{formatGujaratiDate(wedding.date, wedding.dateFallback)}</Words></p>
        {isSample && <p className="mt-1 text-label text-peacock">{countdown.sample}</p>}
      </Reveal>
    </Section>
  );
}
