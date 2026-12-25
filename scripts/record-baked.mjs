/* Notes the address of each baked file, with a version taken from its content. */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const list = "components/three/lib/baked.json";

export function record(files, extra = {}) {
  const known = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {};
  Object.entries(files).forEach(([name, [url, content]]) => {
    known[name] = `${url}?v=${createHash("sha256").update(content).digest("hex").slice(0, 10)}`;
  });
  writeFileSync(list, `${JSON.stringify({ ...known, ...extra }, null, 2)}\n`);
}
