/**
 * Loads what was prepared ahead of time: the palace (scripts/bake-palace.mjs)
 * and the reflections. Everything is fetched once per visit and kept, so going
 * back to the first section never loads it again.
 */
import { CompressedCubeTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, RGBAFormat } from "three";
import files from "./baked.json";
import { getQuality } from "./quality";

const kept = new Map();
function once(key, load) {
  if (!kept.has(key)) kept.set(key, load());
  return kept.get(key);
}

/** Each part: which quarter of the palace it belongs to, and its material. */
async function readPalace(url) {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/libs/meshopt_decoder.module.js"),
  ]);
  const { useWorkers: unpackInWorkers } = MeshoptDecoder;
  unpackInWorkers?.(1); // beside the page, not on it
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  const groups = [[], [], [], []];
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const [group, material] = mesh.name.split("-");
    mesh.material.dispose();
    groups[group].push({ material, geometry: mesh.geometry, position: mesh.position, scale: mesh.scale });
  });
  return groups;
}

/** If a file cannot be fetched, the palace is carved here, as it is in the bake. */
async function carvePalace() {
  const { buildPalace } = await import("./palaceModel");
  return buildPalace(getQuality().detail);
}

/** Complete but simplified. Shown first, and always casts the shadows. */
export const palaceCore = () => once("core", () => readPalace(files.core).catch(carvePalace));

/** All the carving. Resolves to null when the core is the full palace already. */
export const palaceFine = () => once("fine", () =>
  readPalace(files[getQuality().name === "low" ? "phone" : "fine"]).catch(() => null));

/** Studio reflections, already blurred for every roughness. Null if unavailable. */
export const reflections = () => once("reflections", async () => {
  try {
    const response = await fetch(files.reflections);
    if (!response.ok) return null;
    const packed = response.body.pipeThrough(new DecompressionStream("gzip"));
    const data = new Uint16Array(await new Response(packed).arrayBuffer());
    /* Six faces, each with its levels from mirror-sharp to fully rough. */
    const [size, levels] = files.reflectionsSize;
    let at = 0;
    const faces = Array.from({ length: 6 }, () => ({
      width: size,
      height: size,
      mipmaps: Array.from({ length: levels }, (_, level) => {
        const width = size >> level;
        const length = width * width * 4;
        at += length;
        return { width, height: width, data: data.subarray(at - length, at) };
      }),
    }));
    /* This texture class takes ready-made levels. The pixels are not compressed. */
    const texture = new CompressedCubeTexture(faces, RGBAFormat, HalfFloatType);
    texture.isPMREMTexture = true;
    texture.colorSpace = LinearSRGBColorSpace;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  } catch {
    return null;
  }
});

/** Frees everything when the visitor leaves the page. */
export function disposeBaked() {
  kept.forEach((promise) => promise.then((loaded) => {
    if (loaded?.isTexture) loaded.dispose();
    else loaded?.forEach((parts) => parts.forEach(({ geometry }) => geometry.dispose()));
  }));
  kept.clear();
}
