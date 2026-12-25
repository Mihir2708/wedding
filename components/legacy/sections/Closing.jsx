"use client";

/**
 * Closing.jsx — Countdown timer and closing footer.
 * Live countdown targeting the wedding day.
 */

import { useState, useEffect } from "react";
import Image from "next/image";
import Section from "@/components/layout/Section";
import SanskritLabel from "@/components/legacy/ui/SanskritLabel";
import siteContent from "@/lib/legacy/siteContent.en";

const { closing, wedding } = siteContent;

function useCountdown(targetISO) {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const target = new Date(targetISO).getTime();

    const calculate = () => {
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calculate();
    const id = setInterval(calculate, 1000);
    return () => clearInterval(id);
  }, [targetISO]);

  return timeLeft;
}

function CountdownUnit({ value, label }) {
  const display = value !== null ? String(value).padStart(2, "0") : "--";

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="w-16 h-16 md:w-20 md:h-20 rounded-xl flex items-center justify-center"
        style={{
          background: "rgba(10,14,26,0.6)",
          border: "1px solid rgba(201,168,76,0.25)",
          backdropFilter: "blur(8px)",
        }}
      >
        <span
          className="text-2xl md:text-3xl text-[var(--color-ivory)] tabular-nums"
          style={{ fontFamily: "var(--font-display)" }}
          aria-live="polite"
          aria-atomic="true"
        >
          {display}
        </span>
      </div>
      <span
        className="text-[0.55rem] tracking-[0.25em] uppercase text-[var(--color-cream)]/40"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {label}
      </span>
    </div>
  );
}

export default function Closing() {
  const timeLeft = useCountdown(wedding.countdownTarget);

  return (
    <Section
      id="closing"
      className="relative min-h-screen flex flex-col items-center justify-center"
    >
      {/* ── Background ── */}
      <Image
        src={closing.backgroundImage}
        alt={closing.backgroundAlt}
        fill
        quality={80}
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,8,16,0.5) 0%, rgba(6,8,16,0.4) 50%, rgba(6,8,16,0.85) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Golden temple glow (right side) */}
      <div
        className="absolute right-0 bottom-0 w-1/3 h-2/3 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at right bottom, rgba(201,168,76,0.18) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      {/* Floating marigold particles */}
      {[...Array(10)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: `${8 + (i % 3) * 4}px`,
            height: `${8 + (i % 3) * 4}px`,
            background: i % 2 === 0 ? "#e8970a" : "#c9a84c",
            left: `${5 + (i * 9) % 85}%`,
            top: `${20 + (i * 7) % 60}%`,
            opacity: 0.2 + (i % 3) * 0.1,
            borderRadius: "50% 40% 60% 50%",
            animation: `floatPetal ${4 + (i % 3)}s ease-in-out infinite alternate`,
            animationDelay: `${i * 0.5}s`,
          }}
          aria-hidden="true"
        />
      ))}

      {/* ── Main content ── */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto w-full">
        <SanskritLabel
          devanagari={closing.sanskritLabel}
          english="The Sacred Muhurat"
          className="mb-6"
        />

        <h2
          className="section-title text-2xl md:text-3xl lg:text-4xl mb-10"
        >
          {closing.headline}
        </h2>

        {/* Countdown */}
        <div
          className="flex items-start gap-4 md:gap-6 mb-16"
          role="timer"
          aria-label="Countdown to the wedding"
        >
          <CountdownUnit value={timeLeft?.days ?? null} label="Days" />
          <span
            className="text-2xl text-[var(--color-gold-500)]/60 mt-5"
            aria-hidden="true"
          >
            :
          </span>
          <CountdownUnit value={timeLeft?.hours ?? null} label="Hours" />
          <span
            className="text-2xl text-[var(--color-gold-500)]/60 mt-5"
            aria-hidden="true"
          >
            :
          </span>
          <CountdownUnit value={timeLeft?.minutes ?? null} label="Minutes" />
          <span
            className="text-2xl text-[var(--color-gold-500)]/60 mt-5"
            aria-hidden="true"
          >
            :
          </span>
          <CountdownUnit value={timeLeft?.seconds ?? null} label="Seconds" />
        </div>

        {/* Bottom info bar */}
        <div
          className="w-full max-w-3xl mx-auto rounded-xl px-6 py-5"
          style={{
            background: "rgba(6,8,16,0.6)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(201,168,76,0.12)",
          }}
        >
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-3">
            <BarItem value={closing.coupleNames} />
            <BarSep />
            <BarItem value={closing.dateRange} />
            <BarSep />
            <BarItem value={closing.venueShort} />
            <BarSep />
            <BarItem value={closing.hashtag} isHashtag />
          </div>
          <p
            className="text-[0.6rem] tracking-[0.2em] uppercase text-[var(--color-cream)]/30 text-center"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {closing.familyLine}
          </p>
        </div>
      </div>

      <style>{`
        @keyframes floatPetal {
          from { transform: translateY(0) rotate(0deg); }
          to   { transform: translateY(-24px) rotate(20deg); }
        }
      `}</style>
    </Section>
  );
}

function BarItem({ value, isHashtag }) {
  return (
    <span
      className={`text-[0.65rem] tracking-[0.15em] uppercase ${
        isHashtag
          ? "text-[var(--color-gold-400)]"
          : "text-[var(--color-cream)]/60"
      }`}
      style={{ fontFamily: "var(--font-display)" }}
    >
      {value}
    </span>
  );
}

function BarSep() {
  return (
    <span
      className="text-[var(--color-gold-600)]/40"
      aria-hidden="true"
    >
      ·
    </span>
  );
}
