"use client";

import { useEffect, useRef, useState } from "react";
import OrnamentDivider from "@/components/ornaments/OrnamentDivider";
import GoldButton from "@/components/ui/GoldButton";
import { pauseScroll, resumeScroll } from "@/lib/scroll";
import siteContent from "@/lib/siteContent";

const { nav } = siteContent;
const sectionIds = [...nav.links, nav.cta].map(({ href }) => href.slice(1));

/** Id of the section crossing the middle of the screen, or null. */
function useActiveSection() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
          else setActive((id) => (id === entry.target.id ? null : id));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return active;
}

function useScrolled(offset) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > offset);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [offset]);

  return scrolled;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const active = useActiveSection();
  const scrolled = useScrolled(60);

  /* While the menu is open: lock the page, close on Escape or on desktop width. */
  useEffect(() => {
    if (!isOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    const onResize = () => desktop.matches && setIsOpen(false);

    document.documentElement.style.overflow = "hidden";
    pauseScroll();
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.documentElement.style.overflow = "";
      resumeScroll();
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Kept apart from the menu: backdrop-filter would trap its fixed overlay. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-gold/50 bg-ivory/75 backdrop-blur-md transition-opacity duration-500 ${
          scrolled && !isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav
        aria-label={nav.label}
        className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-gutter"
      >
        <a
          href="#hero"
          onClick={close}
          aria-label={nav.home}
          className="relative z-10 flex min-h-11 items-center font-title text-xl font-semibold text-maroon"
        >
          {nav.brand}
        </a>

        <ul className="hidden items-center gap-8 lg:flex">
          {nav.links.map(({ label, href }) => {
            const isActive = active === href.slice(1);
            return (
              <li key={href}>
                <a
                  href={href}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative flex min-h-11 items-center text-label transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-center after:bg-gold after:transition-transform after:duration-500 ${
                    isActive
                      ? "text-maroon after:scale-x-100"
                      : "text-royal after:scale-x-0 hover:text-maroon"
                  }`}
                >
                  {label}
                </a>
              </li>
            );
          })}
          <li>
            <GoldButton href={nav.cta.href} size="sm">
              {nav.cta.label}
            </GoldButton>
          </li>
        </ul>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? nav.close : nav.open}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          className="relative z-10 -mr-2 grid size-12 place-items-center text-maroon lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {isOpen ? (
              <path d="M5 5l14 14M19 5L5 19" />
            ) : (
              <path d="M3 7h18M7 12h14M3 17h18" />
            )}
          </svg>
        </button>
      </nav>

      <div
        id="mobile-menu"
        inert={!isOpen}
        className={`fixed inset-0 flex h-dvh flex-col items-center justify-center overflow-y-auto bg-ivory px-gutter py-20 transition-opacity duration-500 lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex flex-col items-center gap-2">
          {nav.links.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                onClick={close}
                className="flex min-h-14 items-center px-6 font-title text-heading text-royal transition-colors hover:text-maroon"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <OrnamentDivider className="my-6 w-56" />
        <GoldButton href={nav.cta.href} onClick={close}>
          {nav.cta.label}
        </GoldButton>
      </div>
    </header>
  );
}
