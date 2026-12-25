/**
 * Checks lib/siteContent.js: fails on visible text containing Latin letters,
 * Latin digits or Devanagari, and lists the placeholders still to fill in.
 */
import siteContent from "../lib/siteContent.js";

// Settings that visitors never read as text.
const TECHNICAL_KEYS = new Set([
  "id", "motif", "href", "src", "photo", "image", "ogImage", "mapsUrl",
  "date", "time", "whatsappNumber",
]);

const problems = [];
const pending = [];

function walk(value, path, key) {
  if (value && typeof value === "object") {
    for (const [childKey, child] of Object.entries(value)) {
      walk(child, path ? `${path}.${childKey}` : childKey, childKey);
    }
    return;
  }
  if (value === null) {
    pending.push(`${path}: not set`);
    return;
  }
  if (typeof value !== "string" || TECHNICAL_KEYS.has(key)) return;
  // The danda signs U+0964 and U+0965 are shared with Gujarati.
  if (/[A-Za-z0-9\u0900-\u0963\u0966-\u097F]/.test(value)) {
    problems.push(`${path}: ${value}`);
  }
  if (value.includes("[")) pending.push(`${path}: ${value}`);
}

walk(siteContent, "", "");

console.log(`Still to fill in: ${pending.length}`);
pending.forEach((line) => console.log(`  ${line}`));

if (problems.length) {
  console.error(`\nNot Gujarati: ${problems.length}`);
  problems.forEach((line) => console.error(`  ${line}`));
  process.exitCode = 1;
} else {
  console.log("\nAll visible text is Gujarati.");
}
