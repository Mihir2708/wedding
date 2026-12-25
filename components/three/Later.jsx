"use client";

import { useThree } from "@react-three/fiber";
import { startTransition, useEffect, useRef, useState } from "react";
import { stage } from "./lib/stage";

/**
 * Draws one piece out of sight, with its lights and shadow, so that shaders and
 * shapes are already on the graphics card when the visitor reaches it.
 */
function rehearse(piece, { gl, scene, camera }) {
  const changed = [];
  const set = (node, key, value) => { changed.push([node, key, node[key]]); node[key] = value; };
  const hasLight = (node) => { let found = false; node.traverse((child) => { found ||= child.isLight; }); return found; };
  let top = piece;
  while (top.parent && top.parent !== scene) {
    top.parent.children.forEach((other) => { if (other !== top && !hasLight(other)) set(other, "visible", false); });
    top = top.parent;
    set(top, "visible", true);
  }
  scene.children.forEach((other) => { if (other !== top && !hasLight(other)) set(other, "visible", false); });
  piece.traverse((node) => { set(node, "visible", true); set(node, "frustumCulled", false); });
  gl.shadowMap.needsUpdate = true;
  /* One corner pixel of the canvas: the same shaders as the real picture. */
  gl.setScissorTest(true);
  gl.setScissor(0, 0, 1, 1);
  gl.render(scene, camera);
  gl.setScissorTest(false);
  gl.shadowMap.needsUpdate = true;
  changed.reverse().forEach(([node, key, value]) => { node[key] = value; });
}

/**
 * The pieces are built one per frame or two, after the opening is on screen,
 * so the first view appears quickly and nothing stutters.
 */
export default function Later({ children, wait = 6000 }) {
  const [shown, setShown] = useState(0);
  const { gl, scene, camera } = useThree();
  const pieces = useRef([]);
  const rehearsed = useRef(0);
  const advance = useRef(null);
  const list = [children].flat(2);
  useEffect(() => {
    stage.loading += 1;
    return () => { if (rehearsed.current < list.length) stage.loading -= 1; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let live = true;
    let timer;
    let n = 0;
    const next = () => {
      if (!live || n >= list.length) return;
      n += 1;
      startTransition(() => setShown(n));
    };
    advance.current = () => { timer = setTimeout(next, 60); };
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
    if (shown === 0) return undefined;
    /* Shaders compile in the background; only then is the next piece begun. */
    let live = true;
    const piece = pieces.current[shown - 1];
    gl.compileAsync(piece, camera, scene).then(() => {
      if (!live) return;
      rehearse(piece, { gl, scene, camera });
      rehearsed.current = shown;
      if (shown === list.length) stage.loading -= 1;
      else advance.current();
    });
    return () => { live = false; };
  }, [shown, gl, scene, camera, list.length]);
  return list.slice(0, shown).map((piece, i) => <group key={i} ref={(node) => { pieces.current[i] = node; }}>{piece}</group>);
}
