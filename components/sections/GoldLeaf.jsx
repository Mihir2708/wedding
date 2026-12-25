"use client";

import { useEffect, useRef, useState } from "react";
import GoldButton from "@/components/ui/GoldButton";
import { sendToStage } from "@/lib/cues";
import { formatGujaratiDate, formatGujaratiTime } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { invitation: { leaf }, venue, wedding } = siteContent;

/* Crinkled gold leaf with a woven lattice. */
function paintLeaf(canvas) {
  const { clientWidth: w, clientHeight: h } = canvas;
  const ratio = Math.min(2, window.devicePixelRatio);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const c = canvas.getContext("2d");
  c.scale(ratio, ratio);
  const base = c.createLinearGradient(0, 0, w, h);
  [[0, "#b97f2c"], [0.2, "#f3d07e"], [0.38, "#c9923c"], [0.55, "#fbe7ab"], [0.72, "#c08a34"], [1, "#e9bd62"]].forEach(([at, color]) => base.addColorStop(at, color));
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  const rand = (i, k) => Math.abs(Math.sin((i + 1) * 12.9898 * k) * 43758.5453) % 1;
  for (let i = 0; i < 130; i++) {
    const x = rand(i, 1.3) * w;
    const y = rand(i, 2.7) * h;
    c.fillStyle = i % 2 ? "rgba(255,246,214,0.22)" : "rgba(120,72,14,0.13)";
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 3; k++) c.lineTo(x + (rand(i, 3 + k) - 0.5) * 90, y + (rand(i, 7 + k) - 0.5) * 70);
    c.fill();
  }
  c.strokeStyle = "rgba(122,30,41,0.32)";
  c.lineWidth = 1;
  for (let x = -h; x < w + h; x += 26) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.moveTo(x + h, 0); c.lineTo(x, h); c.stroke();
  }
}

/** Gold leaf over the date. Rub it off, or use the button. */
export default function GoldLeaf() {
  const canvas = useRef(null);
  const rub = useRef({ on: false, x: 0, y: 0, moves: 0 });
  const [clear, setClear] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return undefined;
    let width = 0;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      paintLeaf(element);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const finish = () => {
    if (clear) return;
    setClear(true);
    const box = canvas.current.getBoundingClientRect();
    [0.2, 0.5, 0.8].forEach((at) => sendToStage({ type: "burst", x: box.left + box.width * at, y: box.top + box.height / 2 }));
  };

  const point = (event) => {
    const box = canvas.current.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * canvas.current.clientWidth, ((event.clientY - box.top) / box.height) * canvas.current.clientHeight];
  };
  const start = (event) => {
    const [x, y] = point(event);
    Object.assign(rub.current, { on: true, x, y });
  };
  const move = (event) => {
    const state = rub.current;
    if (clear || (!state.on && event.pointerType !== "mouse")) return;
    const [x, y] = point(event);
    if (!state.on) { state.x = x; state.y = y; }
    const c = canvas.current.getContext("2d");
    c.globalCompositeOperation = "destination-out";
    c.lineWidth = 46;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(state.x, state.y);
    c.lineTo(x, y);
    c.stroke();
    if (state.moves++ % 6 === 0) sendToStage({ type: "dust", x: event.clientX, y: event.clientY });
    Object.assign(state, { x, y });
    if (state.moves % 12) return;
    /* A coarse sample is enough to tell when most of the leaf is gone. */
    const { width, height } = canvas.current;
    const { data } = c.getImageData(0, 0, width, height);
    let gone = 0;
    let all = 0;
    for (let i = 3; i < data.length; i += 4 * 97) { all += 1; if (data[i] < 40) gone += 1; }
    if (gone / all > 0.5) finish();
  };
  const stop = () => { rub.current.on = false; };

  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <h3 className="text-heading font-semibold text-maroon">{leaf.title}</h3>
      <p className={`mt-1 text-label text-royal transition-opacity duration-500 ${clear ? "opacity-0" : ""}`}>{leaf.hint}</p>
      <div className="relative mt-4 w-full rounded-lg border-2 border-gold bg-ivory p-4">
        <div className={`transition duration-1000 ease-royal ${clear ? "scale-100" : "scale-90"}`}>
          <p className="font-title text-lead font-semibold text-maroon">{formatGujaratiDate(wedding.date, wedding.dateFallback)}</p>
          <p className="mt-1 text-royal">{formatGujaratiTime(wedding.time, wedding.timeFallback)}</p>
          <p className="mt-1 text-royal">{venue.name}</p>
          <p className="mt-2 font-title font-medium text-peacock">{leaf.welcome}</p>
        </div>
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          onPointerLeave={stop}
          className={`absolute inset-0 size-full touch-pan-y cursor-grab rounded-md transition duration-1000 ease-royal ${clear ? "pointer-events-none scale-110 opacity-0" : ""}`}
        />
      </div>
      <GoldButton size="sm" variant="outline" onClick={finish} disabled={clear} className="mt-4">{leaf.reveal}</GoldButton>
    </div>
  );
}
