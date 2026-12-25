/**
 * Venue.jsx — "The Sacred Setting"
 * Full-bleed Himalayan background with venue info card and travel details.
 */

"use client";

import { useState } from "react";
import Image from "next/image";
import Section from "@/components/layout/Section";
import GoldButton from "@/components/ui/GoldButton";
import SanskritLabel from "@/components/legacy/ui/SanskritLabel";
import siteContent from "@/lib/legacy/siteContent.en";

const { venue } = siteContent;

export default function Venue() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    const address = venue.addressLines.join(", ");
    navigator.clipboard?.writeText(address).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Section
      id="venue"
      className="relative min-h-screen flex flex-col justify-end"
    >
      {/* ── Background image ── */}
      <Image
        src={venue.backgroundImage}
        alt={venue.backgroundAlt}
        fill
        quality={85}
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* ── Gradient overlays ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,8,16,0.3) 0%, rgba(6,8,16,0.5) 50%, rgba(6,8,16,0.9) 100%)",
        }}
        aria-hidden="true"
      />
      {/* Slight fog / mist at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background:
            "linear-gradient(to top, rgba(10,14,26,0.6) 0%, transparent 100%)",
          filter: "blur(20px)",
        }}
        aria-hidden="true"
      />

      {/* ── Section title (mid-screen) ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-32 md:pt-48">
        <div className="text-center mb-10">
          <SanskritLabel
            devanagari={venue.sanskritLabel}
            english="Wedding Destination"
            className="mb-4"
          />
          <h2
            className="section-title text-4xl md:text-5xl lg:text-6xl"
          >
            {venue.headline}
          </h2>
        </div>

        {/* ── Info panel ── */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto pb-16 md:pb-24"
        >
          {/* Venue details card */}
          <div
            className="rounded-2xl p-7 md:p-8"
            style={{
              background: "rgba(10,14,26,0.85)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(201,168,76,0.15)",
            }}
          >
            <p
              className="text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-gold-500)]/60 mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Wedding Destination
            </p>
            <h3
              className="text-2xl md:text-3xl text-[var(--color-ivory)] mb-4"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {venue.name}
            </h3>

            {/* Address */}
            <div className="mb-5">
              {venue.addressLines.map((line, i) => (
                <p
                  key={i}
                  className="text-sm text-[var(--color-cream)]/70 leading-relaxed"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="space-y-3 mb-6">
              <InfoRow label="Nearest Airport" value={venue.nearestAirport} />
              <InfoRow label="Nearest Station" value={venue.nearestStation} />
              <InfoRow label="Hospitality" value={venue.hospitality} />
              <InfoRow label="Weather Note" value={venue.weatherNote} />
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <GoldButton
                variant="primary"
                href={venue.googleMapsUrl}
                className="text-[0.65rem] tracking-[0.18em] px-6 py-2.5"
              >
                Open Google Maps
              </GoldButton>
              <GoldButton
                variant="outline"
                onClick={handleCopyAddress}
                className="text-[0.65rem] tracking-[0.18em] px-6 py-2.5"
                aria-label="Copy venue address to clipboard"
              >
                {copied ? "Copied!" : "Copy Address"}
              </GoldButton>
            </div>
          </div>

          {/* Map placeholder */}
          <div
            className="rounded-2xl overflow-hidden relative min-h-[260px]"
            style={{
              background: "rgba(10,14,26,0.85)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(201,168,76,0.12)",
            }}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              {/* Stylised map placeholder */}
              <div
                className="w-16 h-16 rounded-full border-2 border-[var(--color-gold-500)]/30 flex items-center justify-center mb-2"
                aria-hidden="true"
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-[var(--color-gold-400)]/70"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
              </div>
              <p
                className="text-sm text-[var(--color-cream)]/50 leading-relaxed"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Byasi, Devprayag Valley
                <br />
                Tehri Garhwal, Uttarakhand
              </p>
              <a
                href={venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[0.65rem] tracking-[0.2em] uppercase text-[var(--color-gold-400)] border border-[var(--color-gold-500)]/30 rounded-full px-4 py-1.5 hover:bg-[var(--color-gold-500)]/10 transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Open in Maps ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p
        className="text-[0.55rem] tracking-[0.2em] uppercase text-[var(--color-gold-500)]/50 mb-0.5"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {label}
      </p>
      <p
        className="text-sm text-[var(--color-cream)]/65"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {value}
      </p>
    </div>
  );
}
