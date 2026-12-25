"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import Section from "@/components/layout/Section";
import { cascade, useCue } from "@/components/motion/useCue";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import StageSlot from "@/components/three/StageSlot";
import GoldButton from "@/components/ui/GoldButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { sendToStage } from "@/lib/cues";
import { toGujaratiDigits } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { rsvp } = siteContent;
const { errors, fields, whatsapp } = rsvp;

function whatsappLink({ name, coming, guests, message }) {
  const lines = [
    `*${whatsapp.heading}*`,
    `${whatsapp.name}: ${name}`,
    `${whatsapp.attendance}: ${coming ? fields.attendance.yes : fields.attendance.no}`,
    coming && `${whatsapp.guests}: ${toGujaratiDigits(guests)}`,
    message && `${whatsapp.message}: ${message}`,
  ].filter(Boolean);
  return `https://wa.me/${rsvp.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

const field = "w-full rounded-lg border border-gold/70 bg-[#4c0815]/70 px-4 py-2 text-ivory placeholder:text-champagne/70 transition focus:border-gold-light focus:bg-[#4c0815] focus-visible:outline-gold-light";

export default function Rsvp() {
  const ref = useRef(null);
  const [form, setForm] = useState({ name: "", coming: null, guests: 2, message: "" });
  const [problem, setProblem] = useState({});
  const [link, setLink] = useState(null);
  const set = (values) => { setForm((old) => ({ ...old, ...values })); setProblem({}); };

  useCue(ref, "rsvp", { start: "top 96%", end: "center 58%" }, (timeline, select) => {
    cascade(timeline, select("[data-item]"), { autoAlpha: 0, rotationX: -85, y: 30, scale: 0.9, transformOrigin: "50% 0%", transformPerspective: 700 }, 0.56, { duration: 0.16, each: 0.045, ease: "back.out(1.6)" });
  });

  const submit = (event) => {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) {
      setProblem({ name: errors.name });
      document.getElementById("rsvp-name").focus();
      return;
    }
    if (form.coming === null) return setProblem({ attendance: errors.attendance });
    if (!rsvp.whatsappNumber) return setProblem({ send: errors.notConfigured });
    const url = whatsappLink({ ...form, name, message: form.message.trim() });
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    setLink({ url, opened: Boolean(opened) });
    if (!opened) return undefined;
    const box = event.currentTarget.getBoundingClientRect();
    sendToStage({ type: "burst", x: box.left + box.width / 2, y: box.top + box.height * 0.7 });
    return undefined;
  };

  const choice = (value, label) => (
    <button
      type="button"
      aria-pressed={form.coming === value}
      onClick={() => set({ coming: value })}
      className={`relative min-h-12 flex-1 cursor-pointer rounded-lg border px-2 py-1.5 text-label leading-snug transition duration-300 active:scale-95 ${form.coming === value ? "border-gold-light text-maroon" : "border-gold/70 text-ivory hover:border-gold-light"}`}
    >
      {form.coming === value && <motion.span layoutId="rsvp-choice" className="absolute inset-0 rounded-[7px] bg-linear-to-br from-[#fff0c4] via-gold-light to-gold" transition={{ type: "spring", stiffness: 260, damping: 24 }} />}
      <span className="relative font-medium">{label}</span>
    </button>
  );
  const step = (by, label, sign) => (
    <button type="button" aria-label={label} disabled={form.guests + by < 1 || form.guests + by > rsvp.maxGuests} onClick={() => set({ guests: form.guests + by })} className="grid size-11 cursor-pointer place-items-center rounded-full border border-gold text-xl text-gold-light transition hover:bg-gold hover:text-maroon active:scale-90 disabled:pointer-events-none disabled:opacity-40">{sign}</button>
  );
  const error = (id, text) => text && <p id={id} role="alert" className="mt-1 text-label text-gold-light">{text}</p>;

  return (
    <Section id="rsvp" labelledBy="rsvp-title" className="px-gutter py-section">
      <SectionHeading id="rsvp-title" kicker={rsvp.kicker} title={rsvp.title} subtitle={rsvp.subtitle} />
      <div ref={ref} className="relative mx-auto mt-16 aspect-[3.72/7.02] w-full max-w-sm md:aspect-[4.92/5.12] md:max-w-2xl">
        <StageSlot name="rsvp" className="absolute inset-0"><RoyalFrame className="size-full bg-maroon" /></StageSlot>
        <form noValidate onSubmit={submit} className="absolute inset-0 flex flex-col justify-center gap-3 px-[11%] text-ivory md:gap-5 md:px-[14%]">
          <div data-item>
            <label htmlFor="rsvp-name" className="text-label text-gold-light">{fields.name.label}</label>
            <input id="rsvp-name" autoComplete="name" value={form.name} maxLength={80} placeholder={fields.name.hint} onChange={(event) => set({ name: event.target.value })} aria-invalid={Boolean(problem.name)} aria-describedby={problem.name ? "rsvp-name-error" : undefined} className={field} />
            {error("rsvp-name-error", problem.name)}
          </div>
          <div data-item role="group" aria-label={fields.attendance.label}>
            <p className="text-label text-gold-light">{fields.attendance.label}</p>
            <div className="mt-1 flex gap-3">{choice(true, fields.attendance.yes)}{choice(false, fields.attendance.no)}</div>
            {error("rsvp-attendance-error", problem.attendance)}
          </div>
          <div data-item className={`flex items-center justify-between gap-3 transition-opacity duration-500 ${form.coming === false ? "opacity-40" : ""}`} inert={form.coming === false}>
            <p id="rsvp-guests" className="text-label text-gold-light">{fields.guests.label}</p>
            <div role="group" aria-labelledby="rsvp-guests" className="flex items-center gap-2">
              {step(-1, fields.guests.decrease, "−")}
              <span aria-live="polite" className="relative grid w-10 place-items-center overflow-clip font-title text-heading font-bold perspective-[300px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={form.guests} initial={{ rotateX: -90, y: 14, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} exit={{ rotateX: 90, y: -14, opacity: 0 }} transition={{ duration: 0.32 }}>{toGujaratiDigits(form.guests)}</motion.span>
                </AnimatePresence>
              </span>
              {step(1, fields.guests.increase, "+")}
            </div>
          </div>
          <div data-item>
            <label htmlFor="rsvp-message" className="text-label text-gold-light">{fields.message.label}</label>
            <textarea id="rsvp-message" rows={2} maxLength={400} value={form.message} placeholder={fields.message.hint} onChange={(event) => set({ message: event.target.value })} className={`${field} resize-none`} />
          </div>
          <div data-item className="text-center">
            <GoldButton type="submit" variant="gilded" size="sm" className="w-full">{rsvp.submit}</GoldButton>
            {error("rsvp-send-error", problem.send)}
            {link && (
              <p role="status" className="mt-2 text-label text-ivory">
                {link.opened ? rsvp.opened : errors.popupBlocked}{" "}
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="font-medium text-gold-light underline underline-offset-4">{rsvp.retry}</a>
              </p>
            )}
          </div>
        </form>
      </div>
    </Section>
  );
}
