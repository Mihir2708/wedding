"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CatmullRomCurve3, MathUtils, Vector3 } from "three";
import { between, cue } from "@/lib/cues";
import { getQuality, prefersReducedMotion } from "./lib/quality";
import { readTrack } from "./lib/slots";
import { HALF_VIEW, HOME, pointer, stage } from "./lib/stage";

const path = (points) => new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal");

/*
 * Camera journeys. Each stop is [scroll 0–1, camera, looking at]. The first
 * palace stop depends on the screen shape, so it is filled in on the way.
 */
const journeys = {
  palace: [
    [0, [0, 6.3, 17], [0, 6.3, 0]],
    [0.2, [-2.6, 5, 11.5], [-0.5, 4.6, 0]],
    [0.42, [-2.2, 3, 7.6], [0.2, 2.8, 0]],
    [0.6, [0.9, 1.75, 6.6], [0.05, 1.75, 0]],
    [0.76, [0, 1.35, 4.2], [0, 1.4, -1]],
    [0.95, [0, 1.2, 0.1], [0, 1.25, -4]],
  ],
  village: [
    [0, [0, 3.4, 15], [0, 3.2, 0]],
    [0.25, [-0.5, 2.5, 11], [0.3, 2.3, 0]],
    [0.5, [0.7, 1.9, 7.9], [-0.4, 2.2, -4]],
    [0.75, [0.1, 2, 6.4], [0, 2.75, -8]],
    [1, [0, 2.15, 5.7], [0, 2.95, -8]],
  ],
};

const paths = Object.fromEntries(Object.entries(journeys).map(([name, stops]) => [name, {
  marks: stops.map(([at]) => at),
  eye: path(stops.map(([, eye]) => eye)),
  aim: path(stops.map(([, , aim]) => aim)),
}]));

/* Converts scroll to a curve position. Smoothed over a few samples, so the
   camera never changes speed abruptly at a stop. */
function along(marks, p) {
  const raw = (v) => {
    const x = Math.min(marks[marks.length - 1], Math.max(0, v));
    let i = 0;
    while (i < marks.length - 2 && x > marks[i + 1]) i++;
    return (i + (x - marks[i]) / (marks[i + 1] - marks[i])) / (marks.length - 1);
  };
  return (raw(p - 0.06) + raw(p - 0.03) + raw(p) + raw(p + 0.03) + raw(p + 0.06)) / 5;
}

const eye = new Vector3();
const aim = new Vector3();

/** Chooses the world, moves the camera, and draws the veil between worlds. */
export default function Director() {
  const get = useThree((state) => state.get);
  const still = useMemo(() => prefersReducedMotion(), []);
  const veil = useRef({ value: 1, element: null, started: false });
  const live = useRef({ x: 0, y: 0, last: 0, tick: 0 });

  useEffect(() => {
    veil.current.element = document.getElementById("stage-veil");
    if (still || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (event) => {
      pointer.px = event.clientX;
      pointer.py = event.clientY;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [still]);

  useFrame(({ camera, size, clock, gl }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const hero = readTrack("hero", size.height);
    const finale = readTrack("finale", size.height);
    const heroCue = cue("hero").p;
    const finaleCue = cue("finale").p;

    /* World and veil. A new world only appears once the veil is closed. */
    let wanted = "paper";
    if (hero && hero.exit < 0.9 && heroCue < 0.945) wanted = "palace";
    else if (finale && finale.enter > 0.93) wanted = "village";
    const state = veil.current;
    if (!state.started) {
      state.started = true;
      stage.world = wanted;
    }
    let target = 1;
    if (wanted === stage.world) {
      if (wanted === "palace") target = Math.max(1 - between(cue("intro").p, 0, 0.16), between(heroCue, 0.82, 0.93), between(hero.exit, 0.2, 0.85));
      else if (wanted === "paper") target = finale ? between(finale.enter, 0.3, 0.88) : 0;
      else target = 0;
    }
    state.value = MathUtils.damp(state.value, target, wanted === stage.world ? 7 : 13, delta);
    if (wanted !== stage.world && state.value > 0.975) stage.world = wanted;
    if (state.element) state.element.style.opacity = state.value < 0.004 ? 0 : state.value.toFixed(3);

    /* Pointer */
    const now = live.current;
    if (pointer.px > -1e3) {
      const x = (pointer.px / size.width) * 2 - 1;
      pointer.speed = MathUtils.damp(pointer.speed, pointer.px - now.last, 12, delta);
      now.last = pointer.px;
      pointer.x = MathUtils.damp(pointer.x, x, 3, delta);
      pointer.y = MathUtils.damp(pointer.y, (pointer.py / size.height) * 2 - 1, 3, delta);
    }

    /* Camera */
    if (stage.world === "paper") {
      camera.position.set(pointer.x * 0.6, -pointer.y * 0.35, HOME.z);
      camera.lookAt(0, 0, 0);
    } else {
      const p = stage.world === "palace" ? heroCue : finaleCue;
      const { marks, eye: eyes, aim: aims } = paths[stage.world];
      const u = along(marks, p);
      eyes.getPoint(u, eye);
      aims.getPoint(u, aim);
      /* The opening view steps back until its subject fits the screen. */
      const aspect = size.width / size.height;
      const wide = stage.world === "palace" ? 5.9 : 7.6;
      const back = Math.max(0, wide / aspect / 2 / HALF_VIEW - (stage.world === "palace" ? 17 : 15));
      eye.z += back * (1 - between(p, 0, 0.5));
      if (aspect < 1) eye.x *= 0.45;
      if (stage.world === "palace") {
        const push = 1 - cue("intro").p;
        eye.z += push * 3.4;
        eye.y += push * 0.7;
        aim.y += push * 0.7;
      }
      /* A slow breath keeps the view alive while nobody scrolls. */
      const breath = still ? 0 : 1;
      const near = Math.min(1, eye.z / 6);
      eye.x += (pointer.x * 0.5 + Math.sin(clock.elapsedTime * 0.23) * 0.09) * near * breath;
      eye.y += (-pointer.y * 0.25 + Math.sin(clock.elapsedTime * 0.31) * 0.05) * near * breath;
      camera.position.copy(eye);
      camera.lookAt(aim);
    }

    /* Shadows move slowly, so on modest devices they skip some frames. */
    now.tick += 1;
    const every = stage.world === "paper" ? 1 : 2;
    gl.shadowMap.needsUpdate = now.tick % (getQuality().name === "low" ? every + 1 : every) === 0;
  }, -3);

  useEffect(() => {
    const { gl } = get();
    gl.shadowMap.needsUpdate = true;
  }, [get]);
  return null;
}
