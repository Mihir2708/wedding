"use client";

import { useState, useEffect, useCallback } from "react";
import siteContent from "@/lib/legacy/siteContent.en";
import GoldButton from "@/components/ui/GoldButton";

const { nav } = siteContent;

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  /* ── Scroll detection: add dark bg after 80px ── */
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ── Active section via IntersectionObserver ── */
  useEffect(() => {
    const sectionIds = nav.links
      .map((l) => l.href.replace("#", ""))
      .concat("rsvp");

    const observers = sectionIds.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      observer.observe(el);
      return observer;
    });

    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  /* ── Smooth scroll helper ── */
  const scrollTo = useCallback((href) => {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
    setIsMobileOpen(false);
  }, []);

  /* ── Lock body scroll when mobile menu open ── */
  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileOpen]);

  const navBg = isScrolled
    ? "bg-[var(--color-navy-950)]/95 backdrop-blur-md border-b border-[var(--color-gold-600)]/20"
    : "bg-transparent";

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* ── Logo ── */}
          <button
            onClick={() => scrollTo("#opening")}
            className="flex items-center gap-2 group"
            aria-label="Go to top"
          >
            <span
              className="text-2xl leading-none text-[var(--color-gold-400)]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {nav.logo}
            </span>
            <span className="hidden sm:block h-5 w-px bg-[var(--color-gold-600)]/60" />
            <span
              className="hidden sm:block text-[0.6rem] tracking-[0.25em] text-[var(--color-cream)]/60 uppercase"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {nav.logoSub}
            </span>
          </button>

          {/* ── Desktop nav links ── */}
          <div className="hidden lg:flex items-center gap-6">
            {nav.links.map((link) => {
              const id = link.href.replace("#", "");
              const isActive = activeSection === id;
              return (
                <button
                  key={link.href}
                  onClick={() => scrollTo(link.href)}
                  className={`text-[0.7rem] tracking-[0.2em] uppercase transition-colors duration-300 ${
                    isActive
                      ? "text-[var(--color-gold-400)]"
                      : "text-[var(--color-cream)]/70 hover:text-[var(--color-cream)]"
                  }`}
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {link.label}
                </button>
              );
            })}
            <GoldButton
              variant="primary"
              onClick={() => scrollTo(nav.rsvpHref)}
              className="text-[0.65rem] tracking-[0.2em] px-5 py-2"
            >
              {nav.rsvpLabel}
            </GoldButton>
          </div>

          {/* ── Tablet: compact links ── */}
          <div className="hidden md:flex lg:hidden items-center gap-4">
            {nav.links.slice(0, 3).map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="text-[0.65rem] tracking-[0.18em] uppercase text-[var(--color-cream)]/70 hover:text-[var(--color-cream)] transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {link.label}
              </button>
            ))}
            <GoldButton
              variant="primary"
              onClick={() => scrollTo(nav.rsvpHref)}
              className="text-[0.65rem] tracking-[0.18em] px-4 py-2"
            >
              {nav.rsvpLabel}
            </GoldButton>
          </div>

          {/* ── Mobile hamburger ── */}
          <button
            className="md:hidden flex flex-col gap-[5px] p-2"
            onClick={() => setIsMobileOpen((v) => !v)}
            aria-label={isMobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileOpen}
          >
            <span
              className={`block h-px w-6 bg-[var(--color-cream)] transition-all duration-300 ${
                isMobileOpen ? "rotate-45 translate-y-[6px]" : ""
              }`}
            />
            <span
              className={`block h-px w-6 bg-[var(--color-cream)] transition-all duration-300 ${
                isMobileOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-px w-6 bg-[var(--color-cream)] transition-all duration-300 ${
                isMobileOpen ? "-rotate-45 -translate-y-[6px]" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* ── Mobile full-screen drawer ── */}
      <div
        className={`fixed inset-0 z-40 bg-[var(--color-navy-950)]/98 backdrop-blur-lg flex flex-col items-center justify-center gap-8 transition-all duration-500 ${
          isMobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isMobileOpen}
      >
        {/* Decorative top ornament */}
        <div className="text-[var(--color-gold-500)] text-sm tracking-widest opacity-60"
          style={{ fontFamily: "var(--font-devanagari)" }}>
          ॥ श्री महादेवाय नमः ॥
        </div>

        {nav.links.map((link, i) => (
          <button
            key={link.href}
            onClick={() => scrollTo(link.href)}
            className="text-2xl tracking-[0.15em] uppercase text-[var(--color-cream)] hover:text-[var(--color-gold-400)] transition-colors duration-300"
            style={{
              fontFamily: "var(--font-display)",
              animationDelay: `${i * 60}ms`,
            }}
          >
            {link.label}
          </button>
        ))}

        <GoldButton
          variant="primary"
          onClick={() => scrollTo(nav.rsvpHref)}
          className="mt-4 text-base tracking-[0.2em] px-10 py-3"
        >
          {nav.rsvpLabel}
        </GoldButton>
      </div>
    </>
  );
}
