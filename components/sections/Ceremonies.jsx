"use client";

import { useRef } from "react";
import Section from "@/components/layout/Section";
import Reveal from "@/components/motion/Reveal";
import { cascade, useCue } from "@/components/motion/useCue";
import Words from "@/components/motion/Words";
import Mandala from "@/components/ornaments/Mandala";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import StageSlot from "@/components/three/StageSlot";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatGujaratiDate, formatGujaratiTime } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { events, wedding } = siteContent;

function Detail({ label, value }) {
  return (
    <div data-row>
      <dt className="inline text-gold-light">{label}: </dt>
      <dd className="inline">{value}</dd>
    </div>
  );
}

/** One ceremony: its scroll on one side, its moving emblem on the other. */
function Ceremony({ event, index }) {
  const ref = useRef(null);
  const right = index % 2 === 1;
  const date = formatGujaratiDate(event.date, wedding.dateFallback);
  useCue(ref, `event-${index}`, { start: "top 92%", end: "center 54%" }, (timeline, select) => {
    /* The lettering is uncovered by the cloth as it unrolls (0.36–0.90). */
    timeline
      .fromTo(select("[data-cloth]"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "sine.inOut" }, 0.4)
      .from(select("[data-name]"), { scale: 0.5, rotationX: -80, transformPerspective: 600, duration: 0.24, ease: "back.out(1.8)" }, 0.5);
    cascade(timeline, select("[data-row]"), { xPercent: right ? 30 : -30, opacity: 0 }, 0.68, { duration: 0.18, each: 0.05 });
  });
  return (
    <li ref={ref} className={`flex flex-col items-center gap-2 md:gap-28 ${right ? "md:flex-row-reverse" : "md:flex-row"}`}>
      <div className={`order-2 w-full max-w-[21rem] md:order-none md:max-w-[29rem] ${right ? "md:mr-auto" : "md:ml-auto"}`}>
        <div className="relative">
          <StageSlot name={`scroll-${index}`} className="aspect-[3/4.3] w-full"><RoyalFrame className="size-full bg-maroon" /></StageSlot>
          <div data-cloth className="absolute inset-x-[23%] bottom-[23%] top-[16%] flex flex-col justify-center text-center text-ivory">
            {event.highlight && <p className="text-label font-medium text-gold-light">{event.highlight}</p>}
            <h3 data-name className="text-gilded text-heading font-semibold">{event.name}</h3>
            <p className="mt-1 text-label leading-relaxed">{event.description}</p>
            <dl className="mt-3 space-y-0.5 text-[0.875rem] leading-relaxed">
              <Detail label={events.labels.date} value={date} />
              <Detail label={events.labels.time} value={formatGujaratiTime(event.time, wedding.timeFallback)} />
              <Detail label={events.labels.venue} value={event.venue} />
            </dl>
          </div>
        </div>
      </div>
      <div className={`flex w-full max-w-[29rem] flex-col items-center pr-[18%] md:pr-0 ${right ? "md:ml-auto" : "md:mr-auto"}`}>
        <StageSlot name={`motif-${index}`} className="size-52 md:size-80"><Mandala className="size-full" /></StageSlot>
        <Reveal className="mt-2 hidden text-center md:block">
          <p className="font-title text-heading font-medium text-maroon"><Words>{date}</Words></p>
        </Reveal>
      </div>
    </li>
  );
}

/** Seven scrolls down the page, with one lamp travelling between them. */
export default function Ceremonies() {
  return (
    <div data-track="events">
      <Section id="events" labelledBy="events-title" className="px-gutter py-section">
        <SectionHeading id="events-title" kicker={events.kicker} title={events.title} subtitle={events.subtitle} />
        <ol className="mx-auto mt-16 max-w-6xl space-y-20 md:mt-24 md:space-y-28">
          {events.items.map((event, i) => <Ceremony key={event.id} event={event} index={i} />)}
        </ol>
      </Section>
    </div>
  );
}
