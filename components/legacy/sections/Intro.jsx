"use client";

/**
 * Intro.jsx  — "Blessings" section
 * Ganesha blessing card + family introductions.
 * Dark arched card design matching reference video.
 */

import Section from "@/components/layout/Section";
import Divider from "@/components/legacy/layout/Divider";
import Ornament from "@/components/legacy/ui/Ornament";
import siteContent from "@/lib/legacy/siteContent.en";

const { blessings, couple } = siteContent;

/* Ganesha SVG medallion */
function GaneshaMedallion() {
  return (
    <div className="relative w-16 h-16 md:w-20 md:h-20 mx-auto mb-6">
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full border border-[var(--color-gold-500)]/40" />
      {/* Inner ring */}
      <div className="absolute inset-2 rounded-full border border-[var(--color-gold-500)]/25" />
      {/* Om symbol center */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className="text-2xl md:text-3xl text-[var(--color-gold-400)]"
          style={{ fontFamily: "var(--font-devanagari)" }}
          aria-label="Om symbol"
        >
          ॐ
        </span>
      </div>
      {/* Decorative dots */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <div
          key={deg}
          className="absolute w-1 h-1 rounded-full bg-[var(--color-gold-500)]/40"
          style={{
            top: "50%",
            left: "50%",
            transform: `rotate(${deg}deg) translateY(-28px) translateX(-2px)`,
          }}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/* Smoke wisps decorative element */
function SmokeWisp({ side = "left" }) {
  return (
    <div
      className={`absolute top-0 ${side === "left" ? "left-0" : "right-0"} w-24 md:w-40 h-full pointer-events-none`}
      aria-hidden="true"
    >
      <div
        className="w-full h-full"
        style={{
          background:
            side === "left"
              ? "radial-gradient(ellipse at left center, rgba(201,168,76,0.04) 0%, transparent 70%)"
              : "radial-gradient(ellipse at right center, rgba(201,168,76,0.04) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}

export default function Intro() {
  return (
    <Section
      id="blessings"
      className="bg-[var(--color-navy-950)] py-20 md:py-28"
    >
      {/* Smoke wisps */}
      <SmokeWisp side="left" />
      <SmokeWisp side="right" />

      <div className="relative max-w-5xl mx-auto px-6">

        {/* ── Arched blessing card ── */}
        <div
          className="relative mx-auto max-w-2xl px-8 md:px-14 py-12 md:py-16"
          style={{
            background:
              "linear-gradient(160deg, #0d1b3e 0%, #0a0e1a 60%, #060810 100%)",
            borderRadius: "120px 120px 24px 24px",
            border: "1px solid rgba(201,168,76,0.15)",
            boxShadow:
              "0 0 60px rgba(201,168,76,0.05), inset 0 1px 0 rgba(201,168,76,0.1)",
          }}
        >
          {/* Ganesha medallion */}
          <GaneshaMedallion />

          {/* Sanskrit shloka */}
          <div className="text-center mb-8">
            <p
              className="text-base md:text-lg leading-relaxed text-[var(--color-gold-400)] mb-4 whitespace-pre-line"
              style={{ fontFamily: "var(--font-devanagari)" }}
            >
              {blessings.sanskritShloka.devanagari}
            </p>
            <p
              className="text-sm md:text-base italic text-[var(--color-cream)]/60 leading-relaxed"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {blessings.sanskritShloka.english}
            </p>
          </div>

          <Divider className="my-6" />

          {/* Headline */}
          <p
            className="text-center text-xs md:text-sm tracking-[0.3em] uppercase text-[var(--color-cream)]/80 mb-10"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {blessings.headline}
          </p>

          {/* ── Family introductions two-column ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {/* Groom */}
            <FamilyCard
              label={couple.groom.familyLabel}
              name={couple.groom.fullName}
              description={couple.groom.description}
              parents={couple.groom.parents}
              location={couple.groom.location}
              align="left"
            />

            {/* Divider line — desktop only */}
            <div
              className="hidden md:block absolute left-1/2 top-1/3 bottom-8 w-px"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(201,168,76,0.3), transparent)",
              }}
              aria-hidden="true"
            />

            {/* Bride */}
            <FamilyCard
              label={couple.bride.familyLabel}
              name={couple.bride.fullName}
              description={couple.bride.description}
              parents={couple.bride.parents}
              location={couple.bride.location}
              align="right"
            />
          </div>

          {/* Attribution */}
          <p
            className="text-center text-[0.6rem] tracking-[0.25em] uppercase text-[var(--color-cream)]/30 mt-10"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {blessings.sanskritShloka.attribution}
          </p>
        </div>

        {/* Bottom ornament */}
        <div className="flex justify-center mt-12">
          <Ornament size="md" />
        </div>
      </div>
    </Section>
  );
}

function FamilyCard({ label, name, description, parents, location, align }) {
  return (
    <div className={`flex flex-col ${align === "right" ? "md:items-end md:text-right" : "items-start"}`}>
      <p
        className="text-[0.6rem] tracking-[0.25em] uppercase text-[var(--color-gold-500)]/60 mb-2"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {label}
      </p>
      <h3
        className="text-3xl md:text-4xl text-[var(--color-ivory)] mb-3 leading-tight"
        style={{ fontFamily: "var(--font-script)" }}
      >
        {name}
      </h3>
      <p
        className="text-sm text-[var(--color-cream)]/50 leading-relaxed"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {description}
        <br />
        <span className="text-[var(--color-cream)]/70">{parents}</span>
      </p>
      <p
        className="text-xs tracking-[0.15em] text-[var(--color-gold-500)]/50 mt-2 uppercase"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {location}
      </p>
    </div>
  );
}
