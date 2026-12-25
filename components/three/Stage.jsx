"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useSyncExternalStore } from "react";
import { supportsWebGL } from "./lib/quality";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });

let supported;
const subscribe = () => () => {};
const readSupport = () => (supported ??= supportsWebGL());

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
