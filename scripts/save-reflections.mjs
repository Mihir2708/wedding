/**
 * Saves the reflections drawn by parts/Reflections.jsx.
 *
 * 1. Run `npm run dev` and open the page with ?studio at the end of the address.
 * 2. In the browser console: copy(JSON.stringify(bakeReflections()))
 * 3. Paste into a file and run: node scripts/save-reflections.mjs that-file.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { record } from "./record-baked.mjs";

const { size, levels, data } = JSON.parse(readFileSync(process.argv[2], "utf8"));
/* Half floats, rounded to within half a percent, which packs far smaller. */
const rounded = Uint16Array.from(data, (value) => (value + 4) & 0xfff8);
const file = gzipSync(Buffer.from(rounded.buffer), { level: 9 });
writeFileSync("public/models/reflections.bin", file);
record({ reflections: ["/models/reflections.bin", file] }, { reflectionsSize: [size, levels] });
console.log(`${levels} levels from ${size} px, ${(file.length / 1024).toFixed(0)} KB`);
