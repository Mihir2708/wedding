"use client";

/**
 * Gallery.jsx — Polaroid-style story cards
 * Three story moments with lightbox on click.
 */

import { useState } from "react";
import Image from "next/image";
import Section from "@/components/layout/Section";
import Divider from "@/components/legacy/layout/Divider";
import siteContent from "@/lib/legacy/siteContent.en";

const { gallery } = siteContent;

export default function Gallery() {
  const [lightbox, setLightbox] = useState(null); // photo id or null

  const openPhoto = (id) => setLightbox(id);
  const closePhoto = () => setLightbox(null);

  const activePhoto = gallery.photos.find((p) => p.id === lightbox);

  return (
    <Section
      id="gallery"
      className="bg-[var(--color-navy-900)] py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* ── Header quote ── */}
        <div className="text-center mb-14">
          <blockquote
            className="text-sm md:text-base italic text-[var(--color-cream)]/50 mb-8"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {siteContent.story.quote}
          </blockquote>
        </div>

        {/* ── Polaroid cards grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 md:gap-10 max-w-4xl mx-auto">
          {gallery.photos.map((photo) => (
            <PolaroidCard
              key={photo.id}
              photo={photo}
              onClick={() => openPhoto(photo.id)}
            />
          ))}
        </div>

        {/* Hint */}
        <p
          className="text-center text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-cream)]/25 mt-10"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {gallery.hint}
        </p>
      </div>

      {/* ── Lightbox ── */}
      {lightbox && activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-[var(--color-navy-950)]/95 backdrop-blur-md flex items-center justify-center p-6"
          onClick={closePhoto}
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing: ${activePhoto.title}`}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full" style={{ aspectRatio: "4/3" }}>
              <Image
                src={activePhoto.image}
                alt={activePhoto.alt}
                fill
                className="object-cover"
                sizes="672px"
              />
            </div>
            <div className="p-6 text-center">
              <p
                className="text-[0.65rem] tracking-[0.2em] uppercase text-[var(--color-gold-500)] mb-1"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {activePhoto.season}
              </p>
              <h3
                className="text-xl text-[var(--color-navy-900)]"
                style={{ fontFamily: "var(--font-body)", fontWeight: 600 }}
              >
                {activePhoto.title}
              </h3>
            </div>
            <button
              onClick={closePhoto}
              className="absolute top-3 right-4 text-[var(--color-navy-800)] text-2xl leading-none hover:opacity-70 transition-opacity"
              aria-label="Close photo"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <Divider className="mt-20 max-w-2xl mx-auto" />
    </Section>
  );
}

function PolaroidCard({ photo, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`group relative bg-white shadow-xl cursor-pointer transition-all duration-500 hover:shadow-2xl hover:scale-105 ${photo.rotation}`}
      style={{ padding: "12px 12px 36px" }}
      aria-label={`View photo: ${photo.title}`}
    >
      {/* Photo */}
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "3/4" }}>
        <Image
          src={photo.image}
          alt={photo.alt}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 90vw, 300px"
        />
      </div>
      {/* Polaroid caption area */}
      <div className="mt-2 text-center">
        <p
          className="text-[0.55rem] tracking-[0.2em] uppercase text-[var(--color-gold-600)] mb-0.5"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {photo.season}
        </p>
        <p
          className="text-sm text-[var(--color-navy-900)]"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500 }}
        >
          {photo.title}
        </p>
      </div>
    </button>
  );
}
