"use client";

/**
 * Hero.jsx
 * Full-bleed Himalayan night hero section.
 * Layers: background photo → gradient overlays → trishul element → text → CTAs.
 */

import Image from "next/image";
import Section from "@/components/layout/Section";
import GoldButton from "@/components/ui/GoldButton";
import siteContent from "@/lib/legacy/siteContent.en";

const { wedding, couple } = siteContent;

export default function Hero() {
  return (
    <Section
      id="hero"
      className="relative min-h-screen flex items-center justify-center"
    >
      {/* ── Background image ── */}
      <Image
        src="/images/raw/night.jpg"
        alt="Himalayan night sky with snow-capped peaks at Devprayag Valley"
        fill
        priority
        quality={85}
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* ── Gradient overlays (cinematic layering) ── */}
      {/* Dark vignette sides */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(6,8,16,0.6) 0%, transparent 30%, transparent 70%, rgba(6,8,16,0.6) 100%)",
        }}
        aria-hidden="true"
      />
      {/* Dark bottom gradient (text legibility) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(6,8,16,0.95) 0%, rgba(6,8,16,0.4) 40%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      {/* Dark top gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,8,16,0.5) 0%, transparent 20%)",
        }}
        aria-hidden="true"
      />

      {/* ── Crescent moon — top right ── */}
      <div
        className="absolute top-24 right-16 md:right-24 lg:right-32"
        aria-hidden="true"
      >
        <div
          className="w-12 h-12 md:w-16 md:h-16 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 40%, #fdf8e8 0%, #e8d49a 40%, transparent 70%)",
            boxShadow: "0 0 30px 8px rgba(248,235,180,0.15)",
          }}
        />
      </div>

      {/* ── Trishul — right side (decorative) ── */}
      <div
        className="absolute right-6 md:right-16 lg:right-24 bottom-32 md:bottom-40 hidden sm:flex flex-col items-center"
        aria-hidden="true"
        style={{ opacity: 0.85 }}
      >
        {/* Trishul SVG */}
        <svg
          width="36"
          height="140"
          viewBox="0 0 36 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="md:w-11 md:h-44"
        >
          {/* Staff */}
          <rect x="16.5" y="40" width="3" height="100" fill="#c9a84c" opacity="0.9" />
          {/* Centre prong */}
          <path d="M18 4 L21 22 L18 38 L15 22 Z" fill="#c9a84c" />
          {/* Left prong */}
          <path d="M6 10 Q10 18 14 24 L14 36 L12 36 L10 24 Q6 18 2 10 Z" fill="#c9a84c" opacity="0.8" />
          {/* Right prong */}
          <path d="M30 10 Q26 18 22 24 L22 36 L24 36 L26 24 Q30 18 34 10 Z" fill="#c9a84c" opacity="0.8" />
          {/* Damaru knot */}
          <ellipse cx="18" cy="45" rx="6" ry="4" fill="none" stroke="#c9a84c" strokeWidth="1" opacity="0.6" />
        </svg>
        {/* Red cloth */}
        <div
          className="w-8 mt-1"
          style={{
            height: "60px",
            background:
              "linear-gradient(to bottom, #9b1b30, #7a0e22)",
            clipPath: "polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)",
            opacity: 0.9,
          }}
        />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto w-full">
        {/* Sanskrit invocation */}
        <p
          className="text-sm md:text-base text-[var(--color-gold-400)] tracking-widest mb-4"
          style={{ fontFamily: "var(--font-devanagari)" }}
        >
          {wedding.sanskritInvocation}
        </p>

        {/* Invitation sub-line */}
        <p
          className="text-base md:text-lg italic text-[var(--color-cream)]/70 mb-6 tracking-wide"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {wedding.invitationLine}
        </p>

        {/* Couple names */}
        <div className="flex flex-col items-center leading-none mb-6">
          <span
            className="text-7xl sm:text-8xl md:text-9xl text-[var(--color-ivory)] leading-none"
            style={{ fontFamily: "var(--font-script)" }}
          >
            {couple.groom.firstName}
          </span>
          <span
            className="text-sm tracking-[0.3em] uppercase text-[var(--color-gold-400)]/80 my-1"
            style={{ fontFamily: "var(--font-display)" }}
          >
            weds
          </span>
          <span
            className="text-7xl sm:text-8xl md:text-9xl text-[var(--color-ivory)] leading-none"
            style={{ fontFamily: "var(--font-script)" }}
          >
            {couple.bride.firstName}
          </span>
        </div>

        {/* Date & venue */}
        <p
          className="text-xs md:text-sm tracking-[0.25em] uppercase text-[var(--color-cream)]/60 mb-10"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {wedding.dateDisplay}&nbsp;&nbsp;·&nbsp;&nbsp;{wedding.venueShort}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <GoldButton
            variant="primary"
            href="#events"
            className="text-[0.7rem] tracking-[0.2em] px-8 py-3 min-w-[200px]"
          >
            Explore Celebrations
          </GoldButton>
          <GoldButton
            variant="outline"
            href="#rsvp"
            className="text-[0.7rem] tracking-[0.2em] px-8 py-3 min-w-[200px]"
          >
            Kindly RSVP
          </GoldButton>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <p
            className="text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-cream)]/30"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {wedding.scrollHint}
          </p>
          {/* Animated chevron */}
          <svg
            width="16"
            height="10"
            viewBox="0 0 16 10"
            fill="none"
            className="text-[var(--color-gold-500)]/40"
            style={{ animation: "chevronBounce 2s ease-in-out infinite" }}
            aria-hidden="true"
          >
            <path
              d="M1 1L8 9L15 1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <style>{`
        @keyframes chevronBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
      `}</style>
    </Section>
  );
}
