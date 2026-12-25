"use client";

/**
 * RSVP.jsx — "Confirm Your Presence"
 * White arched card RSVP form on dark background.
 */

import { useState } from "react";
import Section from "@/components/layout/Section";
import GoldButton from "@/components/ui/GoldButton";
import siteContent from "@/lib/legacy/siteContent.en";

const { rsvp } = siteContent;

export default function RSVP() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    attendance: rsvp.attendanceOptions[0],
    guests: 2,
    dietary: rsvp.dietaryOptions[0],
    events: [],
    wishes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleAttendance = (option) =>
    setForm((f) => ({ ...f, attendance: option }));

  const handleGuestChange = (delta) =>
    setForm((f) => ({ ...f, guests: Math.max(1, Math.min(20, f.guests + delta)) }));

  const handleEventToggle = (id) =>
    setForm((f) => ({
      ...f,
      events: f.events.includes(id)
        ? f.events.filter((e) => e !== id)
        : [...f.events, id],
    }));

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    // Phase 1: client-side only. Server action will be wired in a later phase.
    setSubmitted(true);
  };

  return (
    <Section
      id="rsvp"
      className="bg-[var(--color-navy-950)] py-20 md:py-28"
    >
      <div className="max-w-2xl mx-auto px-6">
        {submitted ? (
          <ConfirmationMessage name={form.fullName} />
        ) : (
          /* ── White arched card ── */
          <div
            className="bg-white px-8 md:px-12 py-12 md:py-14 shadow-2xl"
            style={{ borderRadius: "9999px 9999px 2rem 2rem" }}
          >
            {/* Anchor icon */}
            <div className="flex justify-center mb-5">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#c9a84c"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="5" r="3" />
                <line x1="12" y1="8" x2="12" y2="22" />
                <path d="M5 15h14" />
                <path d="M5 15C5 19.4 8 22 12 22s7-2.6 7-7" />
              </svg>
            </div>

            <p
              className="text-center text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-gold-600)] mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Kindly Respond by {rsvp.deadline}
            </p>
            <h2
              className="text-center text-2xl md:text-3xl text-[var(--color-navy-900)] mb-2"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}
            >
              {rsvp.headline}
            </h2>
            <p
              className="text-center text-sm italic text-[var(--color-navy-800)]/60 mb-10"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {rsvp.subline}
            </p>

            <form onSubmit={handleSubmit} className="space-y-7">
              {/* Full Name + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Full Name *"
                  placeholder="e.g. Aarav & Priya Mehta"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
                <Field
                  label="Phone / WhatsApp *"
                  placeholder="+91 98XXX XXXXX"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Attendance toggle */}
              <div>
                <label className={labelClass}>Will you join us? *</label>
                <div className="flex gap-3 mt-2 flex-wrap">
                  {rsvp.attendanceOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleAttendance(option)}
                      className={`text-[0.65rem] tracking-[0.1em] rounded-full px-5 py-2 border transition-all duration-200 ${
                        form.attendance === option
                          ? "bg-[var(--color-navy-900)] text-white border-[var(--color-navy-900)]"
                          : "bg-transparent text-[var(--color-navy-800)] border-[var(--color-navy-800)]/30 hover:border-[var(--color-navy-800)]/60"
                      }`}
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guests + Dietary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Stepper */}
                <div>
                  <label className={labelClass}>Number of Guests</label>
                  <div className="flex items-center gap-4 mt-2">
                    <button
                      type="button"
                      onClick={() => handleGuestChange(-1)}
                      className={stepperBtnClass}
                      aria-label="Decrease guests"
                    >
                      −
                    </button>
                    <span
                      className="text-lg w-6 text-center text-[var(--color-navy-900)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {form.guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleGuestChange(1)}
                      className={stepperBtnClass}
                      aria-label="Increase guests"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Dietary */}
                <div>
                  <label className={labelClass} htmlFor="dietary">
                    Dietary Preference
                  </label>
                  <select
                    id="dietary"
                    name="dietary"
                    value={form.dietary}
                    onChange={handleChange}
                    className={selectClass}
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {rsvp.dietaryOptions.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Events checkboxes */}
              <div>
                <label className={labelClass}>Events You'll Attend</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {rsvp.eventCheckboxes.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => handleEventToggle(ev.id)}
                      className={`text-[0.6rem] tracking-[0.1em] rounded-full px-4 py-1.5 border transition-all duration-200 ${
                        form.events.includes(ev.id)
                          ? "bg-[var(--color-gold-500)] text-[var(--color-navy-950)] border-[var(--color-gold-500)]"
                          : "bg-transparent text-[var(--color-navy-800)] border-[var(--color-navy-800)]/30 hover:border-[var(--color-gold-500)]/50"
                      }`}
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {ev.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wishes */}
              <div>
                <label className={labelClass} htmlFor="wishes">
                  Warm Wishes or Note for the Couple
                </label>
                <textarea
                  id="wishes"
                  name="wishes"
                  rows={3}
                  placeholder={rsvp.wishesPlaceholder}
                  value={form.wishes}
                  onChange={handleChange}
                  className={`${inputClass} resize-none`}
                  style={{ fontFamily: "var(--font-body)" }}
                />
              </div>

              {/* Submit */}
              <div className="flex justify-center pt-2">
                <GoldButton
                  type="submit"
                  variant="primary"
                  className="text-[0.7rem] tracking-[0.2em] px-12 py-3.5"
                >
                  Send with Blessings
                </GoldButton>
              </div>
            </form>
          </div>
        )}
      </div>
    </Section>
  );
}

/* ── Helper components ── */
const labelClass =
  "block text-[0.6rem] tracking-[0.2em] uppercase text-[var(--color-navy-800)]/60 mb-1";
const inputClass =
  "w-full border border-[var(--color-navy-800)]/20 rounded-lg px-4 py-2.5 text-sm text-[var(--color-navy-900)] bg-[var(--color-cream)]/30 placeholder:text-[var(--color-navy-800)]/30 focus:outline-none focus:border-[var(--color-gold-500)] transition-colors";
const selectClass =
  "w-full border border-[var(--color-navy-800)]/20 rounded-lg px-4 py-2.5 text-sm text-[var(--color-navy-900)] bg-white focus:outline-none focus:border-[var(--color-gold-500)] transition-colors mt-2";
const stepperBtnClass =
  "w-8 h-8 rounded-full border border-[var(--color-navy-800)]/30 text-[var(--color-navy-800)] text-lg flex items-center justify-center hover:border-[var(--color-gold-500)] hover:text-[var(--color-gold-500)] transition-colors";

function Field({ label, placeholder, name, value, onChange, type = "text", required }) {
  return (
    <div>
      <label className={labelClass} htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={inputClass}
        style={{ fontFamily: "var(--font-body)" }}
      />
    </div>
  );
}

function ConfirmationMessage({ name }) {
  return (
    <div className="text-center py-16">
      <div
        className="w-20 h-20 rounded-full border-2 border-[var(--color-gold-500)]/40 flex items-center justify-center mx-auto mb-6"
        aria-hidden="true"
      >
        <span
          className="text-3xl text-[var(--color-gold-400)]"
          style={{ fontFamily: "var(--font-devanagari)" }}
        >
          ॐ
        </span>
      </div>
      <h3
        className="text-2xl md:text-3xl text-[var(--color-ivory)] mb-3"
        style={{ fontFamily: "var(--font-script)" }}
      >
        Thank you{name ? `, ${name.split("&")[0].trim()}` : ""}!
      </h3>
      <p
        className="text-base italic text-[var(--color-cream)]/60"
        style={{ fontFamily: "var(--font-body)" }}
      >
        Your blessings have been received. We look forward to celebrating with you.
      </p>
    </div>
  );
}
