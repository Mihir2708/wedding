"use client";

/**
 * Events.jsx — "A Journey of Celebration" section
 * 6-ceremony schedule with day-filter tabs and dark navy rounded cards.
 */

import { useState } from "react";
import Image from "next/image";
import Section from "@/components/layout/Section";
import Divider from "@/components/legacy/layout/Divider";
import SanskritLabel from "@/components/legacy/ui/SanskritLabel";
import siteContent from "@/lib/legacy/siteContent.en";

const { events } = siteContent;

export default function Events() {
  const [activeDay, setActiveDay] = useState("all");

  const filtered =
    activeDay === "all"
      ? events.ceremonies
      : events.ceremonies.filter((c) => c.day === activeDay);

  return (
    <Section
      id="events"
      className="bg-[var(--color-navy-900)] py-20 md:py-28"
    >
      {/* ── Section header ── */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-14">
          {/* Shivalinga image */}
          <div className="relative w-24 h-28 md:w-28 md:h-32 mb-6">
            <Image
              src="/images/raw/peaks.jpg"
              alt="Sacred Shivalinga symbol"
              fill
              className="object-cover rounded-full"
              sizes="112px"
            />
            {/* Gold ring overlay */}
            <div className="absolute inset-0 rounded-full border-2 border-[var(--color-gold-500)]/30" />
          </div>

          <SanskritLabel
            devanagari={events.sanskritLabel}
            english="The Sacred Programme"
            className="mb-4"
          />
          <h2
            className="section-title text-3xl md:text-4xl lg:text-5xl mb-4"
          >
            {events.headline}
          </h2>
          <p
            className="text-base md:text-lg italic text-[var(--color-cream)]/60 max-w-xl"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {events.subline}
          </p>
        </div>

        {/* ── Day filter tabs ── */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {events.days.map((day) => (
            <button
              key={day.value}
              onClick={() => setActiveDay(day.value)}
              className={`text-[0.65rem] tracking-[0.2em] uppercase rounded-full px-5 py-2.5 border transition-all duration-300 ${
                activeDay === day.value
                  ? "bg-[var(--color-gold-500)] text-[var(--color-navy-950)] border-[var(--color-gold-500)]"
                  : "bg-transparent text-[var(--color-cream)]/60 border-[var(--color-cream)]/20 hover:border-[var(--color-gold-500)]/50 hover:text-[var(--color-cream)]"
              }`}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {day.label}
            </button>
          ))}
        </div>

        {/* ── Ceremony cards grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ceremony) => (
            <CeremonyCard key={ceremony.id} ceremony={ceremony} />
          ))}
        </div>
      </div>

      <Divider className="mt-20 max-w-2xl mx-auto" />
    </Section>
  );
}

function CeremonyCard({ ceremony }) {
  return (
    <div
      className={`relative rounded-2xl p-7 flex flex-col gap-4 transition-all duration-300 hover:translate-y-[-2px] ${
        ceremony.isHighlighted
          ? "border border-[var(--color-gold-500)]/40"
          : "border border-white/[0.06]"
      }`}
      style={{
        background: ceremony.isHighlighted
          ? "linear-gradient(135deg, #122050 0%, #0d1b3e 60%, #0a0e1a 100%)"
          : "linear-gradient(135deg, #0d1b3e 0%, #0a0e1a 100%)",
        boxShadow: ceremony.isHighlighted
          ? "0 0 30px rgba(201,168,76,0.08)"
          : "none",
      }}
    >
      {/* Shubh Muhurat badge */}
      {ceremony.isHighlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span
            className="text-[0.6rem] tracking-[0.2em] uppercase bg-[var(--color-gold-500)] text-[var(--color-navy-950)] px-4 py-1 rounded-full"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {ceremony.highlightLabel}
          </span>
        </div>
      )}

      {/* Roman numeral */}
      <div
        className="w-9 h-9 rounded-full border border-[var(--color-gold-500)]/30 flex items-center justify-center shrink-0"
      >
        <span
          className="text-xs text-[var(--color-gold-400)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {ceremony.numeral}
        </span>
      </div>

      {/* Date */}
      <p
        className="text-[0.6rem] tracking-[0.2em] uppercase text-[var(--color-gold-500)]/60"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {ceremony.date}
      </p>

      {/* Name */}
      <h3
        className="text-lg md:text-xl text-[var(--color-ivory)] leading-snug"
        style={{ fontFamily: "var(--font-body)", fontWeight: 600 }}
      >
        {ceremony.name}
      </h3>

      {/* Time & venue */}
      <div>
        <p
          className="text-sm text-[var(--color-cream)]/70"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {ceremony.time}
        </p>
        <p
          className="text-xs tracking-wide text-[var(--color-cream)]/40 mt-0.5"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {ceremony.venue}
        </p>
      </div>

      {/* Description */}
      <p
        className="text-sm text-[var(--color-cream)]/55 leading-relaxed flex-1"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {ceremony.description}
      </p>

      {/* Footer: color dot + calendar link */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full ring-1 ring-white/10"
            style={{ backgroundColor: ceremony.colorHex }}
            aria-label={`Color theme: ${ceremony.colorName}`}
          />
          <span
            className="text-[0.6rem] tracking-[0.1em] text-[var(--color-cream)]/40"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {ceremony.colorName}
          </span>
        </div>
        <span
          className="text-[0.6rem] tracking-[0.15em] text-[var(--color-gold-500)]/60 uppercase cursor-pointer hover:text-[var(--color-gold-400)] transition-colors"
          style={{ fontFamily: "var(--font-display)" }}
          role="button"
          tabIndex={0}
          aria-label={`Add ${ceremony.name} to calendar`}
        >
          + Calendar
        </span>
      </div>
    </div>
  );
}
