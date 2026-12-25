"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { PMREMGenerator } from "three";
import { reflections } from "../lib/baked";

/** Soft boxes for the gold to reflect. This is the original of the baked file. */
function Studio() {
  return (
    <Environment resolution={128} frames={1}>
      <color attach="background" args={["#3a2114"]} />
      <Lightformer form="rect" intensity={5} color="#fff1d6" position={[-5, 4, 4]} scale={[5, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.2} color="#ffd9a6" position={[5, 1, 4]} scale={[2.5, 7, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, -2]} scale={[9, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.4} color="#ffcf9a" position={[0, -5, 3]} scale={[9, 2.5, 1]} target={[0, 0, 0]} />
      <Lightformer form="circle" intensity={2.5} color="#fff6e8" position={[1, 1.5, 8]} scale={2.4} target={[0, 0, 0]} />
    </Environment>
  );
}

/**
 * Development only: `window.bakeReflections()` returns the finished reflections
 * as numbers, for `scripts/save-reflections.mjs`. Open the page with ?studio.
 */
function useBaking(studio) {
  const get = useThree((state) => state.get);
  useEffect(() => {
    if (!studio || process.env.NODE_ENV === "production") return;
    window.bakeReflections = () => {
      const { gl, scene } = get();
      const maker = new PMREMGenerator(gl);
      const target = maker.fromCubemap(scene.environment);
      const context = gl.getContext();
      const { __webglTexture: texture } = gl.properties.get(target.texture);
      const levels = target.texture.mipmaps.length;
      const data = [];
      context.bindFramebuffer(context.FRAMEBUFFER, context.createFramebuffer());
      for (let face = 0; face < 6; face++) {
        for (let level = 0; level < levels; level++) {
          const width = target.width >> level;
          const pixels = new Uint16Array(width * width * 4);
          context.framebufferTexture2D(context.FRAMEBUFFER, context.COLOR_ATTACHMENT0, context.TEXTURE_CUBE_MAP_POSITIVE_X + face, texture, level);
          context.readPixels(0, 0, width, width, context.RGBA, context.HALF_FLOAT, pixels);
          pixels.forEach((value) => data.push(value));
        }
      }
      gl.resetState();
      return { size: target.width, levels, data };
    };
  }, [studio, get]);
}

/** Uses the baked file, which spares the first view a second of shader work. */
export default function Reflections() {
  const scene = useThree((state) => state.scene);
  const [studio, setStudio] = useState(() => process.env.NODE_ENV !== "production" && window.location.search.includes("studio"));
  useBaking(studio);
  useEffect(() => {
    if (studio) return undefined;
    let live = true;
    reflections().then((texture) => {
      if (!live) return;
      if (texture) scene.environment = texture;
      else setStudio(true);
    });
    return () => { live = false; };
  }, [scene, studio]);
  return studio ? <Studio /> : null;
}
