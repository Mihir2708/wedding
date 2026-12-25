"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, Vector2, Vector3 } from "three";
import { stage } from "../lib/stage";
import { prefersReducedMotion } from "../lib/quality";

/* Tileable cloud noise, two independent patterns in red and green. */
function cloudNoise(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y, seed) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  /* The corner values repeat across the tile, so each is worked out once. */
  const lattices = (seed) => Array.from({ length: 6 }, (_, octave) => {
    const cells = 4 << octave;
    return Float64Array.from({ length: cells * cells }, (__, i) => hash(i % cells, Math.floor(i / cells), seed + octave));
  });
  const red = lattices(3);
  const green = lattices(41);
  const layer = (x, y, corners) => {
    let sum = 0;
    let weight = 0.5;
    let cells = 4;
    for (let octave = 0; octave < 6; octave++) {
      const fx = (x / size) * cells;
      const fy = (y / size) * cells;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const sx = (fx - ix) ** 2 * (3 - 2 * (fx - ix));
      const sy = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
      const grid = corners[octave];
      const right = (ix + 1) % cells;
      const top = iy * cells;
      const low = ((iy + 1) % cells) * cells;
      sum += weight * ((grid[top + ix] * (1 - sx) + grid[top + right] * sx) * (1 - sy) + (grid[low + ix] * (1 - sx) + grid[low + right] * sx) * sy);
      weight *= 0.5;
      cells *= 2;
    }
    return sum;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      data[i] = layer(x, y, red) * 255;
      data[i + 1] = layer(x, y, green) * 255;
      data[i + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0);
  }`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uNoise;
  uniform float uTime, uAspect, uRays, uCover, uSunSize;
  uniform vec2 uSun, uShift;
  uniform vec3 uLow, uMid, uTop, uLit, uShade, uSunColor;
  void main() {
    float y = vUv.y + uShift.y;
    vec3 color = mix(uLow, uMid, smoothstep(0.0, 0.5, y));
    color = mix(color, uTop, smoothstep(0.42, 1.15, y));

    vec2 q = (vUv * 2.0 - 1.0 - uSun) * vec2(uAspect, 1.0);
    float d = length(q);
    float angle = atan(q.y, q.x) / 6.28318;
    float beams = texture2D(uNoise, vec2(angle * 2.0, uTime * 0.006)).r * texture2D(uNoise, vec2(angle * 3.0, 0.4 - uTime * 0.009)).g * 4.0;
    beams = smoothstep(0.55, 1.5, beams) * exp(-d * 0.75) * uRays;
    float halo = exp(-d * 2.1);
    color = mix(color, uSunColor, clamp(halo * 0.85 + beams * 0.75, 0.0, 1.0));

    /* Two cloud banks at different speeds, lit on the side facing the sun */
    vec2 p = vec2((vUv.x - 0.5) * uAspect + uShift.x, y);
    vec2 toSun = normalize(-q + 0.0001) * 0.03;
    for (int i = 0; i < 2; i++) {
      float k = float(i);
      vec2 r = p * vec2(0.24 + k * 0.17, 0.62 + k * 0.34) + vec2(uTime * (0.0035 + k * 0.0045) + k * 0.37, k * 0.21);
      float a = texture2D(uNoise, r).r * 0.72 + texture2D(uNoise, r * 2.7 - uTime * 0.002).g * 0.34;
      float b = texture2D(uNoise, r + toSun).r * 0.72 + texture2D(uNoise, (r + toSun) * 2.7 - uTime * 0.002).g * 0.34;
      float body = smoothstep(1.0 - uCover, 1.22 - uCover, a) * smoothstep(0.05, 0.4, y);
      float light = clamp((a - b) * 3.4 + 0.52 + halo * 0.5, 0.0, 1.0);
      color = mix(color, mix(uShade, uLit, light), body * (0.86 - k * 0.24));
    }
    color = mix(color, uSunColor, smoothstep(uSunSize, uSunSize * 0.86, d));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }`;

const tone = (low, mid, top, lit, shade, sun) => [low, mid, top, lit, shade, sun].map((hex) => new Color(hex));
const names = ["uLow", "uMid", "uTop", "uLit", "uShade", "uSunColor"];

/* [start of the scene, middle, end] */
const skies = {
  palace: [
    tone("#ffe2bd", "#fde6cb", "#f9dfcb", "#fff3df", "#f0c9a8", "#fffbe9"),
    tone("#ffc46a", "#ffcf8e", "#c7b4cf", "#ffeecb", "#d98a78", "#fff8dc"),
    tone("#ffd58c", "#ffc98d", "#7fa6da", "#fff3da", "#cf8486", "#fff8dc"),
  ],
  village: [
    tone("#ffe7c2", "#fde6cd", "#f3dccb", "#fff4e2", "#eac3a4", "#fffaea"),
    tone("#ffb45a", "#ff9a5e", "#c66a86", "#ffdf9f", "#b9566a", "#fff0bd"),
    tone("#ff8436", "#c8425f", "#241a4e", "#ff9c62", "#5a2a5c", "#ffd98a"),
  ],
};

const spot = new Vector3();

/** Sun, moving rays and drifting clouds, drawn behind everything. */
export default function Sky() {
  const mesh = useRef(null);
  const still = useMemo(() => prefersReducedMotion(), []);
  const material = useMemo(() => new ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uNoise: { value: cloudNoise() }, uTime: { value: 0 }, uAspect: { value: 1 }, uRays: { value: 0 }, uCover: { value: 0 }, uSunSize: { value: 0.12 },
      uSun: { value: new Vector2() }, uShift: { value: new Vector2() },
      ...Object.fromEntries(names.map((name) => [name, { value: new Color() }])),
    },
  }), []);
  useEffect(() => () => { material.uniforms.uNoise.value.dispose(); material.dispose(); }, [material]);

  useFrame(({ clock, camera, size }) => {
    const { world, day } = stage;
    mesh.current.visible = world !== "paper";
    if (world === "paper") return;
    const u = mesh.current.material.uniforms;
    u.uTime.value = still ? 20 : clock.elapsedTime + 20;
    u.uAspect.value = size.width / size.height;
    const [from, to] = day < 0.5 ? [0, 1] : [1, 2];
    const mix = day < 0.5 ? day * 2 : day * 2 - 1;
    names.forEach((name, i) => u[name].value.lerpColors(skies[world][from][i], skies[world][to][i], mix));

    /* The sun is a place in the scene, so the camera passes under it. */
    if (world === "palace") spot.set(0.5, 1.2 + Math.min(1, day * 1.7) * 6.3, -34);
    else spot.set(1.2, 13 - day * 9.7, -46);
    camera.updateMatrixWorld();
    spot.project(camera);
    u.uSun.value.set(spot.x, spot.y);
    u.uSunSize.value = world === "palace" ? 0.1 : 0.12 + day * 0.07;
    u.uRays.value = world === "palace" ? Math.min(1, day * 2.4) : 0.9 - day * 0.35;
    u.uCover.value = world === "palace" ? 0.2 + Math.min(0.3, day * 0.6) : 0.36 + day * 0.13;
    u.uShift.value.set(camera.position.x * 0.03 - camera.rotation.y * 0.8, world === "palace" ? (camera.position.y - 5.9) * 0.05 : 0.02);
  });

  return (
    <mesh ref={mesh} material={material} frustumCulled={false} renderOrder={-10}>
      <planeGeometry />
    </mesh>
  );
}
