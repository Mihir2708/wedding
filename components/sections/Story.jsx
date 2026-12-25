"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Section from "@/components/layout/Section";
import Track from "@/components/motion/Track";
import { reducedMotion } from "@/components/motion/useCue";
import RoyalFrame from "@/components/ornaments/RoyalFrame";
import SectionHeading from "@/components/ui/SectionHeading";
import { cue, storyPoint, storyPosition } from "@/lib/cues";
import { ease } from "@/lib/designTokens";
import { glideToTrack } from "@/lib/scroll";
import siteContent from "@/lib/siteContent";

const { story } = siteContent;
const items = story.milestones;

function Arrow({ label, back, ...props }) {
  return (
    <button type="button" aria-label={label} className="grid size-13 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-gold bg-maroon text-gold-light transition duration-300 ease-royal hover:scale-110 hover:brightness-125 active:scale-95 disabled:pointer-events-none disabled:opacity-35" {...props}>
      <svg viewBox="0 0 24 24" className={`size-6 ${back ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </button>
  );
}

/* Words follow the ring: they turn in from the side the next picture comes from. */
const caption = {
  enter: (way) => ({ opacity: 0, x: way * 90, rotateY: way * -55, scale: 0.86 }),
  show: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
  leave: (way) => ({ opacity: 0, x: way * -90, rotateY: way * 55, scale: 0.86 }),
};

/** Pinned ring of pictures. Scroll, swipe or press the arrows to turn it. */
export default function Story() {
  const [[index, way], setShown] = useState([0, 1]);
  const swipe = useRef(null);

  /* The scroll position is the one source of truth for which picture is up. */
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let frame;
    const watch = () => {
      const next = Math.round(storyPosition(cue("story").p, items.length));
      setShown((old) => (old[0] === next ? old : [next, next > old[0] ? 1 : -1]));
      frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(frame);
  }, []);

  const go = (next) => {
    if (next < 0 || next >= items.length) return;
    const point = storyPoint(next, items.length);
    if (reducedMotion()) {
      cue("story").p = point;
      setShown((old) => [next, next > old[0] ? 1 : -1]);
    } else glideToTrack("story", point, 1.5);
  };
  const lift = (event) => {
    if (!swipe.current) return;
    const dx = event.clientX - swipe.current.x;
    const dy = event.clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) go(index + (dx < 0 ? 1 : -1));
  };

  const item = items[index];
  return (
    <>
      <Section id="story" labelledBy="story-title" className="px-gutter pt-section">
        <SectionHeading id="story-title" kicker={story.kicker} title={story.title} subtitle={story.subtitle} />
      </Section>
      <Track
        name="story"
        length={1.6 + items.length * 0.95}
        rest={storyPoint(0, items.length)}
        labelledBy="story-title"
        className="touch-pan-y cursor-grab select-none active:cursor-grabbing"
        onPointerDown={(event) => { swipe.current = { x: event.clientX, y: event.clientY }; }}
        onPointerUp={lift}
        onPointerCancel={() => { swipe.current = null; }}
      >
        <div className="stage-fallback absolute inset-x-0 top-[14%] mx-auto h-[50%] w-64"><RoyalFrame className="size-full" /></div>
        <div className="absolute inset-x-0 bottom-0 flex h-[33%] items-start justify-center gap-4 px-gutter md:h-[29%] md:gap-10">
          <Arrow back label={story.previous} disabled={index === 0} onClick={() => go(index - 1)} />
          <div className="relative w-full max-w-md text-center perspective-[900px]" aria-live="polite">
            <AnimatePresence mode="wait" custom={way} initial={false}>
              <motion.div key={item.id} custom={way} variants={caption} initial="enter" animate="show" exit="leave" transition={{ duration: 0.36, ease: ease.motionOut }}>
                <p className="text-label text-peacock">{item.period}</p>
                <h3 className="text-heading font-semibold text-maroon">{item.title}</h3>
                <p className="mt-1 text-royal">{item.text}</p>
                {item.image && <p className="sr-only">{item.imageAlt}</p>}
              </motion.div>
            </AnimatePresence>
          </div>
          <Arrow label={story.next} disabled={index === items.length - 1} onClick={() => go(index + 1)} />
        </div>
        <ul className="absolute inset-x-0 bottom-5 flex justify-center gap-1">
          {items.map((milestone, i) => (
            <li key={milestone.id}>
              <button type="button" aria-label={milestone.title} aria-current={i === index || undefined} onClick={() => go(i)} className="group grid size-8 cursor-pointer place-items-center">
                <span className={`size-2.5 rotate-45 border border-gold transition duration-500 ease-royal ${i === index ? "scale-150 bg-maroon" : "bg-ivory group-hover:bg-gold"}`} />
              </button>
            </li>
          ))}
        </ul>
      </Track>
    </>
  );
}
