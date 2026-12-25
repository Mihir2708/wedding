/**
 * Builds the palace once, ahead of time, and saves it as compressed GLB files,
 * so visitors download finished geometry instead of carving it on their phone.
 *
 *   palace-core.glb    the whole palace, simplified. First view, and casts the shadows.
 *   palace-fine.glb    every carving, without the faces no camera position can see.
 *   palace-phone.glb   the same for small screens, from the lighter model.
 *
 * Run `npm run bake:palace` after changing palaceKit.js, palaceModel.js or geometry.js.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { Document, Logger, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { record } from "./record-baked.mjs";
import { allowBareImports } from "./resolve-hooks.mjs";

allowBareImports();
const { buildPalace } = await import("../components/three/lib/palaceModel.js");
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);

/*
 * Everywhere the camera can be, with generous margins: the journey runs from
 * y 1 to 7 in front of the façade, and the palace itself rises 7.5 from below.
 */
const eyes = [];
for (const x of [-3.5, 0, 3.5]) for (const y of [0.4, 3, 7, 15]) for (const z of [1.5, 4, 9, 30]) eyes.push([x, y, z]);
for (const y of [0.9, 1.6]) for (const z of [0.05, 0.6]) eyes.push([0, y, z]); // inside the gateway

/** Drops triangles that face away from every one of those places. */
function dropUnseen(index, position) {
  const kept = [];
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
    const p = position;
    const [ux, uy, uz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
    const [vx, vy, vz] = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const size = Math.hypot(...n);
    if (size < 1e-12) continue;
    if (eyes.some((e) => (n[0] * (e[0] - p[a]) + n[1] * (e[1] - p[a + 1]) + n[2] * (e[2] - p[a + 2])) / size > -0.02)) {
      kept.push(index[i], index[i + 1], index[i + 2]);
    }
  }
  return new Uint32Array(kept);
}

/** Merges triangles while the surface moves less than `error` (palace units). */
function simplify(index, { position, normal, uv }, error, weight) {
  const count = position.length / 3;
  const extras = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    extras.set(normal.subarray(i * 3, i * 3 + 3), i * 5);
    extras.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3);
  }
  return MeshoptSimplifier.simplifyWithAttributes(
    index, position, 3, extras, 5, [weight, weight, weight, weight * 0.4, weight * 0.4], null, 0, error, ["ErrorAbsolute"],
  )[0];
}

async function bake(name, { detail, error, weight, unseen }) {
  const document = new Document().setLogger(new Logger(Logger.Verbosity.ERROR));
  document.createExtension(KHRMeshQuantization).setRequired(true);
  const buffer = document.createBuffer();
  const scene = document.createScene();
  let before = 0;
  let after = 0;
  buildPalace(detail).forEach((parts, group) => parts.forEach(({ material, geometry }) => {
    const arrays = Object.fromEntries(["position", "normal", "uv", "color"].map((key) => [key, geometry.attributes[key].array]));
    let index = new Uint32Array(geometry.index.array);
    before += index.length / 3;
    const { position } = arrays;
    if (unseen) index = dropUnseen(index, position);
    index = simplify(index, arrays, error[group], weight);
    after += index.length / 3;
    const accessor = (array, type) => document.createAccessor().setBuffer(buffer).setArray(array).setType(type);
    const primitive = document.createPrimitive()
      .setIndices(accessor(index, "SCALAR"))
      .setAttribute("POSITION", accessor(new Float32Array(position), "VEC3"))
      .setAttribute("NORMAL", accessor(new Float32Array(arrays.normal), "VEC3"));
    /* Gold has no pattern and no tint, and plain shade has no pattern. */
    if (material !== "gold") primitive.setAttribute("COLOR_0", accessor(new Float32Array(arrays.color), "VEC3"));
    if (!["gold", "shade"].includes(material)) primitive.setAttribute("TEXCOORD_0", accessor(new Float32Array(arrays.uv), "VEC2"));
    const key = `${group}-${material}`;
    scene.addChild(document.createNode(key).setMesh(document.createMesh(key).addPrimitive(primitive)));
  }));
  await document.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: "high", quantizePosition: 14, quantizeNormal: 10, quantizeColor: 8 }));
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  const file = await io.writeBinary(document);
  mkdirSync("public/models", { recursive: true });
  writeFileSync(`public/models/${name}.glb`, file);
  record({ [name.replace("palace-", "")]: [`/models/${name}.glb`, file] });
  const vertices = document.getRoot().listMeshes().reduce((sum, mesh) => sum + mesh.listPrimitives()[0].getAttribute("POSITION").getCount(), 0);
  console.log(`${name}: ${before} -> ${after} triangles, ${vertices} vertices, ${(file.length / 1024).toFixed(0)} KB (${(gzipSync(file).length / 1024).toFixed(0)} KB gzipped)`);
}

/* How far a surface may move, for the gatehouse, towers, wings and end towers.
   The camera passes right by the first and never comes near the last. */
await bake("palace-core", { detail: 0.6, error: [0.012, 0.02, 0.02, 0.025], weight: 0.012, unseen: false });
await bake("palace-fine", { detail: 1, error: [0.0012, 0.002, 0.0025, 0.003], weight: 0.0025, unseen: true });
await bake("palace-phone", { detail: 0.6, error: [0.0025, 0.004, 0.005, 0.006], weight: 0.004, unseen: true });
