"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import files from "./lib/baked.json";
import { supportsWebGL } from "./lib/quality";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });

let supported;
/* Starting the graphics card takes a moment, so the page is painted first. */
const subscribe = (changed) => {
  if (supported !== undefined) return () => {};
  let timer;
  const frame = requestAnimationFrame(() => {
    timer = setTimeout(() => {
      supported = supportsWebGL();
      changed();
    });
  });
  return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
};
const readSupport = () => supported ?? null;

/* "none" tells the page to go ahead with its still artwork. */
const goStill = () => {
  document.documentElement.dataset.stage = "none";
};

/** If the 3D stage fails, the page simply keeps its still artwork. */
class StageBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("3D stage stopped:", error);
    goStill();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The one shared canvas, fixed behind the page, under a veil of light. */
export default function Stage() {
  [files.core, files.reflections].forEach((url) => preload(url, { as: "fetch", crossOrigin: "anonymous" }));
  const canRender = useSyncExternalStore(subscribe, readSupport, () => null);
  useEffect(() => {
    if (canRender === false) goStill();
  }, [canRender]);
  return (
    <div aria-hidden="true" className="stage pointer-events-none fixed inset-0 -z-10">
      {canRender && (
        <StageBoundary>
          <StageCanvas />
        </StageBoundary>
      )}
      <div id="stage-veil" className="stage-veil absolute inset-0" />
    </div>
  );
}
