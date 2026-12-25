"use client";

/**
 * Story.jsx — "Two Paths, One Sacred Promise"
 * Cinematic full-width image with overlay quote.
 */

import Image from "next/image";
import Section from "@/components/layout/Section";
import Divider from "@/components/legacy/layout/Divider";
import SanskritLabel from "@/components/legacy/ui/SanskritLabel";
import Ornament from "@/components/legacy/ui/Ornament";
import siteContent from "@/lib/legacy/siteContent.en";

const { story } = siteContent;

export default function Story() {
  return (
    <Section
      id="story"
      className="bg-[var(--color-navy-950)] py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* ── Section header ── */}
        <div className="flex flex-col items-center text-center mb-14">
          <SanskritLabel
            devanagari={story.sanskritLabel}
            english="The Sacred Bond"
            className="mb-5"
          />
          <h2
            className="section-title text-3xl md:text-4xl lg:text-5xl mb-5"
          >
            {story.headline}
          </h2>
          <p
            className="text-base md:text-lg italic text-[var(--color-cream)]/60 max-w-xl leading-relaxed"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {story.subline}
          </p>
          <div className="mt-6">
            <Ornament size="md" />
          </div>
        </div>

        {/* ── Cinematic image panel ── */}
        <div className="relative mx-auto max-w-4xl rounded-2xl overflow-hidden">
          {/* Rounded frame / polaroid border */}
          <div
            className="absolute inset-0 z-10 rounded-2xl pointer-events-none"
            style={{
              boxShadow:
                "inset 0 0 60px rgba(6,8,16,0.5), 0 0 0 1px rgba(201,168,76,0.12)",
            }}
            aria-hidden="true"
          />

          <Image
            src={story.image}
            alt={story.imageAlt}
            width={1200}
            height={600}
            className="w-full object-cover"
            style={{ aspectRatio: "2/1" }}
            sizes="(max-width: 768px) 100vw, 896px"
          />

          {/* Dark gradient bottom overlay */}
          <div
            className="absolute inset-0 z-10"
            style={{
              background:
                "linear-gradient(to top, rgba(6,8,16,0.85) 0%, rgba(6,8,16,0.2) 50%, transparent 100%)",
            }}
            aria-hidden="true"
          />

          {/* Quote overlay */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-6 md:p-10 text-center">
            <blockquote
              className="text-lg md:text-2xl italic text-[var(--color-ivory)] leading-relaxed"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {story.quote}
            </blockquote>
          </div>
        </div>

        {/* ── Floating rose petals decoration ── */}
        <div className="flex justify-center mt-6 gap-3" aria-hidden="true">
          {["🌹", "✨", "🌸", "✨", "🌹"].map((emoji, i) => (
            <span key={i} className="text-sm opacity-40">
              {emoji}
            </span>
          ))}
        </div>
      </div>

      <Divider className="mt-20 max-w-2xl mx-auto" />
    </Section>
  );
}
