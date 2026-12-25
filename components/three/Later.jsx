"use client";

import { useThree } from "@react-three/fiber";
import { startTransition, useEffect, useState } from "react";
import { stage } from "./lib/stage";

/**
 * The pieces are built one per frame or two, after the opening is on screen,
 * so the first view appears quickly and nothing stutters.
 */
export default function Later({ children, wait = 4200 }) {
  const [shown, setShown] = useState(0);
  const { gl, scene, camera } = useThree();
  const list = [children].flat(2);
  useEffect(() => {
    let live = true;
    let timer;
    let n = 0;
    const next = () => {
      if (!live || n >= list.length) return;
      n += 1;
      startTransition(() => setShown(n));
      timer = setTimeout(next, 90);
    };
    const begin = () => { clearTimeout(timer); timer = setTimeout(next, window.scrollY > 40 ? 0 : wait); };
    const hurry = () => { if (n === 0 && window.scrollY > 40) { clearTimeout(timer); next(); } };
    if (stage.ready) begin();
    window.addEventListener("stage-ready", begin);
    window.addEventListener("scroll", hurry, { passive: true });
    return () => {
      live = false;
      clearTimeout(timer);
      window.removeEventListener("stage-ready", begin);
      window.removeEventListener("scroll", hurry);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* Send new textures to the graphics card before the visitor meets them. */
  useEffect(() => {
    scene.traverse((node) => {
      [node.material].flat().forEach((material) => {
        if (!material || material.userData.sent) return;
        material.userData.sent = true;
        Object.values(material).forEach((value) => { if (value?.isTexture && value.image) gl.initTexture(value); });
      });
    });
    if (shown === list.length) gl.compileAsync(scene, camera);
  }, [shown, gl, scene, camera, list.length]);
  return list.slice(0, shown);
}
