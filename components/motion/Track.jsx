"use client";

import { useRef } from "react";
import { useCue } from "./useCue";

/**
 * A pinned scene. The outer element is `length` screens tall and the inner one
 * stays put meanwhile. Native sticky positioning is used rather than moving
 * the page by script, so touch scrolling never catches or jumps.
 */
export default function Track({ name, length, id, labelledBy, rest = 1, build, className = "", children, ...props }) {
  const ref = useRef(null);
  useCue(ref, name, { start: "top top", end: "bottom bottom", rest }, build);
  return (
    <section
      ref={ref}
      id={id}
      data-track={name}
      aria-labelledby={labelledBy}
      className="track relative"
      style={{ "--track": length }}
    >
      <div className={`sticky top-0 h-dvh overflow-clip ${className}`} {...props}>
        {children}
      </div>
    </section>
  );
}
