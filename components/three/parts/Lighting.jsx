"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Color } from "three";
import { between, cue } from "@/lib/cues";
import { getQuality } from "../lib/quality";
import { homeView, stage } from "../lib/stage";

const preset = (key, keyColor, from, sky, ground, hemi, fill, fillColor, env) => ({
  key, keyColor: new Color(keyColor), from, sky: new Color(sky), ground: new Color(ground), hemi, fill, fillColor: new Color(fillColor), env,
});

/* [start of the scene, end of the scene] */
const moods = {
  paper: [
    preset(2.95, "#fff0d9", [-5, 6.5, 9], "#fffaf3", "#e8b48c", 0.95, 0.55, "#ffc6a0", 1),
    preset(2.95, "#fff0d9", [-5, 6.5, 9], "#fffaf3", "#e8b48c", 0.95, 0.55, "#ffc6a0", 1),
  ],
  palace: [
    preset(1.1, "#ff9a5a", [-11, 1.6, 8], "#ffd9bd", "#8a4a3a", 0.6, 0.25, "#8a9be0", 0.6),
    preset(3.7, "#ffd9a0", [-9, 8, 9], "#fff0dc", "#c9764c", 0.62, 0.5, "#9fb4ee", 0.9),
  ],
  village: [
    preset(3.1, "#fff0d2", [-7, 9, 8], "#fff6e6", "#e0a56c", 0.95, 0.5, "#ffc6a0", 0.9),
    preset(1.7, "#ff7a3c", [-10, 2.6, 5], "#8f6bb8", "#8a3a34", 0.62, 0.35, "#6a5bd0", 0.5),
  ],
};

const mix = (a, b, t) => a + (b - a) * t;

/** Sun, sky bounce, soft boxes for gold to reflect, and one warm lamp. */
export default function Lighting() {
  const key = useRef(null);
  const hemi = useRef(null);
  const fill = useRef(null);
  const lamp = useRef(null);
  const { shadowSize } = getQuality();

  useFrame(({ scene, size, camera }) => {
    const { world, glow } = stage;
    if (world === "palace") stage.day = cue("intro").p * 0.62 + between(cue("hero").p, 0, 0.45) * 0.38;
    else if (world === "village") stage.day = between(cue("finale").p, 0.04, 0.86);
    const t = world === "palace" ? Math.min(1, stage.day * 1.25) : stage.day;
    const [a, b] = moods[world];

    const light = key.current;
    light.intensity = mix(a.key, b.key, t);
    light.color.lerpColors(a.keyColor, b.keyColor, t);
    const centre = world === "palace" ? [0, 3, 0] : world === "village" ? [0, 2, Math.max(-2, camera.position.z - 9)] : [0, 0, 0];
    light.target.position.set(...centre);
    light.target.updateMatrixWorld();
    light.position.set(...a.from.map((v, i) => mix(v, b.from[i], t) + centre[i]));

    /* The shadow map covers just what the camera can see. */
    const view = homeView(size);
    const [x, y] = world === "paper" ? [view.width / 2 + 1.5, view.height / 2 + 1.5] : [9.5, 7.5];
    const box = light.shadow.camera;
    if (box.right !== x || box.top !== y) {
      Object.assign(box, { left: -x, right: x, top: y, bottom: -y, near: 0.5, far: 34 });
      box.updateProjectionMatrix();
    }

    hemi.current.intensity = mix(a.hemi, b.hemi, t);
    hemi.current.color.lerpColors(a.sky, b.sky, t);
    hemi.current.groundColor.lerpColors(a.ground, b.ground, t);
    fill.current.intensity = mix(a.fill, b.fill, t);
    fill.current.color.lerpColors(a.fillColor, b.fillColor, t);
    scene.environmentIntensity = mix(a.env, b.env, t);

    lamp.current.position.set(glow.x, glow.y, glow.z);
    lamp.current.intensity = glow.intensity;
    lamp.current.color.set(glow.color);
    glow.intensity = 0; // whoever wants the lamp asks for it again each frame
  }, 0);

  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight ref={key} castShadow shadow-mapSize={[shadowSize, shadowSize]} shadow-radius={4} shadow-bias={-0.0005} shadow-normalBias={0.025} />
      <directionalLight ref={fill} position={[7, 1, 6]} />
      <pointLight ref={lamp} distance={9} decay={1.6} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#3a2114"]} />
        <Lightformer form="rect" intensity={5} color="#fff1d6" position={[-5, 4, 4]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#ffd9a6" position={[5, 1, 4]} scale={[2.5, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, -2]} scale={[9, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#ffcf9a" position={[0, -5, 3]} scale={[9, 2.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={2.5} color="#fff6e8" position={[1, 1.5, 8]} scale={2.4} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}
