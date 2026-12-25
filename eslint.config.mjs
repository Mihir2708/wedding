import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    // The 3D stage moves objects by changing them in place on every frame,
    // which is how React Three Fiber works and what this rule forbids.
    files: ["components/three/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    // Archived English sections, kept for reference only.
    "components/legacy/**",
    "lib/legacy/**",
  ]),
]);
