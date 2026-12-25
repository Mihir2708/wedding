"use client";

import { Canvas, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { Suspense, useEffect, useState } from "react";
import { NeutralToneMapping, PCFShadowMap } from "three";
import Director from "./Director";
import Later from "./Later";
import { disposeBaked, reflections } from "./lib/baked";
import { disposeMaterials } from "./lib/materials";
import { getQuality } from "./lib/quality";
import { watchSlots } from "./lib/slots";
import { HOME, stage } from "./lib/stage";
import { GoldDust, FallingPetals } from "./parts/Atmosphere";
import Lighting from "./parts/Lighting";
import Sky from "./parts/Sky";
import PalaceScene from "./scenes/PalaceScene";
import PaperScene from "./scenes/PaperScene";
import VillageScene from "./scenes/VillageScene";

/**
 * Compiles shaders in the background, then renders from the GSAP ticker, right
 * after smooth scrolling has moved. Once running, still artwork steps aside.
 */
function Conductor() {
  const get = useThree((state) => state.get);
  useEffect(() => {
    let live = true;
    const { min, max } = getQuality().dprRange;
    let gaps = [];
    let last = 0;
    let lastY = 0;
    let still = 0;
    let trial = null; // sharpness and frame time before the latest step down
    let settled = false;
    /* Slow device: lower the sharpness until it is smooth. Resizing the canvas
       costs a short pause, so this waits until everything has loaded, judges by
       the typical frame rather than the odd slow one, and acts between scrolls. */
    const tune = (time) => {
      if (settled || stage.loading || time < tuneFrom) return;
      gaps.push(time - last);
      still = window.scrollY === lastY ? still + 1 : 0;
      lastY = window.scrollY;
      if (gaps.length > 90) gaps.shift();
      if (gaps.length < 90 || still < 20) return;
      const typical = [...gaps].sort((x, y) => x - y)[45] * 1000;
      const { dpr } = get().viewport;
      if (trial && typical > trial.typical * 0.9 && trial.typical < 37) {
        /* No gain: a battery saver is holding the screen at 30. Give it back. */
        settled = true;
        get().setDpr(trial.dpr);
        return;
      }
      if (typical < 21 || dpr <= min) return;
      trial = { dpr, typical };
      gaps = [];
      get().setDpr(Math.max(min, Math.min(dpr, max) * 0.75));
    };
    let tuneFrom = Infinity;
    const render = (time) => {
      get().advance(time);
      tune(time);
      last = time;
    };
    const { gl, scene, camera } = get();
    gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
    gl.shadowMap.autoUpdate = false;
    reflections().then(() => gl.compileAsync(scene, camera)).then(() => {
      if (!live) return;
      gsap.ticker.add(render);
      gsap.delayedCall(0.1, () => {
        if (!live) return;
        stage.ready = true;
        tuneFrom = gsap.ticker.time + 9;
        document.documentElement.dataset.stage = "ready";
        window.dispatchEvent(new Event("stage-ready"));
      });
    });
    return () => {
      live = false;
      stage.ready = false;
      gsap.ticker.remove(render);
      delete document.documentElement.dataset.stage;
    };
  }, [get]);
  return null;
}

export default function StageCanvas() {
  const quality = getQuality();
  useEffect(() => watchSlots(), []);
  useEffect(() => () => { disposeMaterials(); disposeBaked(); }, []);
  /* The visitor waits only for the scene in front of them. The other is built
     afterwards, before the camera gets there. */
  const [atPalace] = useState(() => (document.getElementById("hero")?.getBoundingClientRect().bottom ?? 1) > 0);
  return (
    <Canvas
      frameloop="never"
      dpr={quality.dpr}
      shadows={{ type: PCFShadowMap }}
      camera={{ position: [0, 0, HOME.z], fov: HOME.fov, near: 0.1, far: 90 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping, toneMappingExposure: 0.95 }}
    >
      <Director />
      <Lighting />
      <Sky />
      <FallingPetals />
      <GoldDust />
      <Suspense fallback={null}>
        {atPalace ? <PalaceScene /> : <PaperScene />}
        <Conductor />
      </Suspense>
      <Suspense fallback={null}>
        <Later wait={5600}>{atPalace ? <PaperScene key="paper" wait={300} /> : <PalaceScene key="palace" />}</Later>
        <Later wait={8500}><VillageScene key="village" /></Later>
      </Suspense>
    </Canvas>
  );
}
