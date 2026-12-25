"use client";

import { useRef } from "react";
import Section from "@/components/layout/Section";
import { cascade, useCue } from "@/components/motion/useCue";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import StageSlot from "@/components/three/StageSlot";
import GoldButton from "@/components/ui/GoldButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatGujaratiDate, formatGujaratiTime } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { venue, wedding } = siteContent;

/** Folding velvet screen with the address, a painted map and the time. */
export default function Venue() {
  const ref = useRef(null);
  useCue(ref, "venue", { start: "top 96%", end: "center 52%" }, (timeline, select) => {
    cascade(timeline, select("[data-item]"), { autoAlpha: 0, rotationY: -80, scale: 0.8, transformOrigin: "0% 50%", transformPerspective: 700 }, 0.58, { duration: 0.2, each: 0.03, ease: "back.out(1.5)" });
  });
  return (
    <Section id="venue" labelledBy="venue-title" className="px-gutter py-section">
      <SectionHeading id="venue-title" kicker={venue.kicker} title={venue.title} />
      <div ref={ref} className="relative mx-auto mt-20 aspect-[3.72/7.32] w-full max-w-sm md:aspect-[9.72/4.62] md:max-w-6xl">
        <StageSlot name="venue" className="absolute inset-0"><RoyalFrame className="size-full bg-maroon" /></StageSlot>
        <div className="absolute inset-0 grid grid-rows-3 text-center text-ivory md:grid-cols-3 md:grid-rows-1">
          <div className="flex flex-col items-center justify-center px-10">
            <h3 data-item className="text-gilded text-heading font-semibold">{venue.name}</h3>
            {venue.addressLines.map((line) => <p key={line} data-item className="mt-1 md:text-lead">{line}</p>)}
          </div>
          <div className="grid place-items-center">
            <StageSlot name="map" className="size-52 md:size-[min(20rem,27vw)]" />
          </div>
          <div className="flex flex-col items-center justify-center px-8">
            <p data-item className="font-title text-lead font-medium text-gold-light">{formatGujaratiDate(wedding.date, wedding.dateFallback)}</p>
            <p data-item>{formatGujaratiTime(wedding.time, wedding.timeFallback)}</p>
            <p data-item className="mt-2 text-label">{venue.travelNote}</p>
            <div data-item className="mt-4">
              {venue.mapsUrl ? <GoldButton variant="outline" size="sm" href={venue.mapsUrl} external>{venue.directionsLabel}</GoldButton> : <p className="text-label text-gold-light">{venue.directionsPending}</p>}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
