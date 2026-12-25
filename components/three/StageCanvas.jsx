"use client";

import { Canvas, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { Suspense, useEffect } from "react";
import { NeutralToneMapping, PCFShadowMap } from "three";
import Director from "./Director";
import Later from "./Later";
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
    let frames = 0;
    let since = 0;
    const render = (time) => {
      get().advance(time);
      /* Slow device: lower the resolution a step at a time until it is smooth. */
      frames += 1;
      if (frames === 1) since = time;
      if (frames < 45) return;
      const fps = 44 / (time - since);
      const { dpr } = get().viewport;
      frames = 0;
      if (fps < 48 && dpr > min) get().setDpr(Math.max(min, Math.min(dpr, max) * 0.88));
    };
    const { gl, scene, camera } = get();
    gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
    gl.shadowMap.autoUpdate = false;
    gl.compileAsync(scene, camera).then(() => {
      if (!live) return;
      gsap.ticker.add(render);
      gsap.delayedCall(0.1, () => {
        if (!live) return;
        stage.ready = true;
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
  useEffect(() => disposeMaterials, []);
  return (
    <Canvas
      frameloop="never"
      dpr={quality.dpr}
      shadows={{ type: PCFShadowMap }}
      camera={{ position: [0, 0, HOME.z], fov: HOME.fov, near: 0.1, far: 90 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping, toneMappingExposure: 0.95 }}
    >
      <Suspense fallback={null}>
        <Director />
        <Lighting />
        <Sky />
        <PalaceScene />
        <PaperScene />
        <Later wait={7000}><VillageScene key="village" /></Later>
        <FallingPetals />
        <GoldDust />
        <Conductor />
      </Suspense>
    </Canvas>
  );
}
