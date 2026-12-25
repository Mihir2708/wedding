"use client";

/**
 * Celebration.jsx — "Evenings of Lanterns & Joy"
 * Dress code, color swatches, hashtag display.
 */

import { useState } from "react";
import Image from "next/image";
import Section from "@/components/layout/Section";
import Divider from "@/components/legacy/layout/Divider";
import SanskritLabel from "@/components/legacy/ui/SanskritLabel";
import GoldButton from "@/components/ui/GoldButton";
import siteContent from "@/lib/legacy/siteContent.en";

const { celebration } = siteContent;

export default function Celebration() {
  const [copied, setCopied] = useState(false);

  const handleCopyHashtag = () => {
    navigator.clipboard?.writeText(celebration.hashtag).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Section
      id="celebration"
      className="relative overflow-hidden py-20 md:py-28"
    >
      {/* ── Background with marigold overlay ── */}
      <Image
        src={celebration.backgroundImage}
        alt={celebration.backgroundAlt}
        fill
        quality={75}
        className="object-cover object-center"
        sizes="100vw"
      />
      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(6,8,16,0.88) 0%, rgba(10,14,26,0.82) 100%)",
        }}
        aria-hidden="true"
      />
      {/* Warm amber tint */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(232,151,10,0.3) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <SanskritLabel
          devanagari={celebration.sanskritLabel}
          english="Dress & Celebration"
          className="mb-6"
        />

        <h2
          className="section-title text-3xl md:text-4xl lg:text-5xl mb-6"
        >
          {celebration.headline}
        </h2>

        <p
          className="text-base md:text-lg italic text-[var(--color-cream)]/65 max-w-xl mx-auto leading-relaxed mb-12"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {celebration.description}
        </p>

        {/* ── Color swatches ── */}
        <div className="flex flex-wrap justify-center gap-6 mb-14">
          {celebration.colors.map((color) => (
            <div key={color.name} className="flex flex-col items-center gap-2">
              <div
                className="w-12 h-12 rounded-full ring-2 ring-white/10 shadow-lg"
                style={{ backgroundColor: color.hex }}
                aria-label={`Color: ${color.name}`}
              />
              <span
                className="text-[0.55rem] tracking-[0.2em] uppercase text-[var(--color-cream)]/50"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {color.name}
              </span>
            </div>
          ))}
        </div>

        {/* ── Hashtag ── */}
        <div className="mb-8">
          <p
            className="text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-cream)]/40 mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {celebration.hashtagLabel}
          </p>
          <p
            className="text-3xl md:text-4xl text-[var(--color-ivory)] tracking-wide"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {celebration.hashtag}
          </p>
        </div>

        <GoldButton
          variant="outline"
          onClick={handleCopyHashtag}
          className="text-[0.65rem] tracking-[0.2em] px-8 py-3"
          aria-label="Copy hashtag to clipboard"
        >
          {copied ? "Copied!" : "Copy Hashtag"}
        </GoldButton>
      </div>

      <Divider className="relative z-10 mt-20 max-w-2xl mx-auto" />
    </Section>
  );
}
