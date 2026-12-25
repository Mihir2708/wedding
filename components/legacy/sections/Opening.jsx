"use client";

/**
 * Opening.jsx
 * Cinematic opening gate section.
 * Phase 1: Static temple-door visual with enter CTA.
 * Phase 4: Temple doors will animate open with Three.js / GSAP.
 */

import Section from "@/components/layout/Section";
import GoldButton from "@/components/ui/GoldButton";

export default function Opening() {
  return (
    <Section
      id="opening"
      className="relative min-h-screen flex items-center justify-center bg-[var(--color-navy-950)]"
    >
      {/* ── Temple door panels ── */}
      <div className="absolute inset-0 flex" aria-hidden="true">
        {/* Left door panel */}
        <div
          className="w-1/2 h-full relative overflow-hidden"
          style={{
            background: `
              linear-gradient(to right, #060810, #0a0e1a 60%),
              radial-gradient(ellipse at 80% 50%, rgba(201,168,76,0.08) 0%, transparent 70%)
            `,
          }}
        >
          {/* Door texture lines */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute left-6 right-6 border-t border-[var(--color-gold-600)]/10"
              style={{ top: `${15 + i * 13}%` }}
            />
          ))}
          {/* Diya flame left */}
          <div className="absolute bottom-16 left-1/4 flex flex-col items-center gap-1">
            <div
              className="w-3 h-5 rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse at center, #ffd580 0%, #e8970a 50%, transparent 100%)",
                filter: "blur(2px)",
              }}
            />
            <div className="w-6 h-1 rounded-full bg-[var(--color-gold-600)]/30" />
          </div>
          {/* Lion ring knocker — left */}
          <div
            className="absolute top-1/2 right-6 -translate-y-1/2 w-10 h-10 rounded-full border-2 border-[var(--color-gold-600)]/40 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="w-5 h-5 rounded-full border border-[var(--color-gold-500)]/30" />
          </div>
          {/* Marigold garland top */}
          <div
            className="absolute top-0 inset-x-0 h-6"
            style={{
              background:
                "repeating-linear-gradient(90deg, #e8970a 0px, #e8970a 4px, #fff 4px, #fff 8px, #e8970a 8px, #e8970a 10px, transparent 10px, transparent 16px)",
              opacity: 0.4,
            }}
          />
        </div>

        {/* Right door panel */}
        <div
          className="w-1/2 h-full relative overflow-hidden"
          style={{
            background: `
              linear-gradient(to left, #060810, #0a0e1a 60%),
              radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.08) 0%, transparent 70%)
            `,
          }}
        >
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute left-6 right-6 border-t border-[var(--color-gold-600)]/10"
              style={{ top: `${15 + i * 13}%` }}
            />
          ))}
          {/* Diya flame right */}
          <div className="absolute bottom-16 right-1/4 flex flex-col items-center gap-1">
            <div
              className="w-3 h-5 rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse at center, #ffd580 0%, #e8970a 50%, transparent 100%)",
                filter: "blur(2px)",
              }}
            />
            <div className="w-6 h-1 rounded-full bg-[var(--color-gold-600)]/30" />
          </div>
          {/* Lion ring knocker — right */}
          <div
            className="absolute top-1/2 left-6 -translate-y-1/2 w-10 h-10 rounded-full border-2 border-[var(--color-gold-600)]/40 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="w-5 h-5 rounded-full border border-[var(--color-gold-500)]/30" />
          </div>
          {/* Marigold garland top */}
          <div
            className="absolute top-0 inset-x-0 h-6"
            style={{
              background:
                "repeating-linear-gradient(90deg, #e8970a 0px, #e8970a 4px, #fff 4px, #fff 8px, #e8970a 8px, #e8970a 10px, transparent 10px, transparent 16px)",
              opacity: 0.4,
            }}
          />
        </div>

        {/* Centre gap — glowing light from beyond */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-16"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(100,150,255,0.25) 0%, rgba(14,30,80,0.5) 40%, transparent 100%)",
            filter: "blur(8px)",
          }}
        />

        {/* Floating firefly particles */}
        {[...Array(14)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: i % 3 === 0 ? "5px" : "3px",
              height: i % 3 === 0 ? "5px" : "3px",
              background: "#ffd580",
              boxShadow: "0 0 6px 2px rgba(255,213,128,0.6)",
              left: `${10 + (i * 7) % 80}%`,
              top: `${15 + (i * 11) % 70}%`,
              opacity: 0.3 + (i % 4) * 0.15,
              animation: `pulse ${2 + (i % 3)}s ease-in-out infinite alternate`,
              animationDelay: `${i * 0.3}s`,
            }}
            aria-hidden="true"
          />
        ))}
      </div>

      {/* ── Centre content ── */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <p
          className="text-xs tracking-[0.4em] text-[var(--color-gold-400)]/70 mb-6"
          style={{ fontFamily: "var(--font-devanagari)" }}
        >
          ॥ ॐ नमः शिवाय ॥
        </p>
        <p
          className="text-base md:text-lg italic text-[var(--color-cream)]/60 mb-10 tracking-wide"
          style={{ fontFamily: "var(--font-body)" }}
        >
          A sacred journey awaits…
        </p>
        <GoldButton
          variant="primary"
          href="#hero"
          className="text-[0.75rem] tracking-[0.25em] px-10 py-4"
        >
          Enter the Sacred Journey
        </GoldButton>
        <button
          onClick={() => {
            document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="mt-6 text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-cream)]/30 hover:text-[var(--color-cream)]/60 transition-colors"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Skip Intro
        </button>
      </div>

      {/* Pulse animation keyframes via inline style */}
      <style>{`
        @keyframes pulse {
          from { opacity: 0.2; transform: scale(0.9); }
          to   { opacity: 0.8; transform: scale(1.1); }
        }
      `}</style>
    </Section>
  );
}
