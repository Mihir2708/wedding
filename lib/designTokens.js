/**
 * designTokens.js: design values needed in JavaScript (Three.js, GSAP, Motion).
 * The core palette mirrors the @theme block in app/globals.css; change both.
 */

export const palette = {
  ivory: "#fff3e5",
  champagne: "#e9cfa5",
  peach: "#f4d3b8",
  royal: "#123a75",
  peacock: "#087e91",
  maroon: "#781e29",
  gold: "#c69b50",
};

/** Festive enamel accents, used only on 3D frames, garlands and textiles. */
export const enamel = {
  marigold: "#ee7a1c",
  turmeric: "#f3b51f",
  magenta: "#c81e63",
  leaf: "#12804f",
  cobalt: "#1b4fc0",
  turquoise: "#1fb3c8",
  ink: "#071a44",
  ruby: "#8c1226",
  pearl: "#fff6e6",
  lotus: "#f06f9b",
};

/** Durations in seconds. */
export const duration = {
  quick: 0.25,
  base: 0.6,
  slow: 1.2,
  cinematic: 2.4,
};

export const ease = {
  gsapOut: "power3.out",
  gsapInOut: "power2.inOut",
  motionOut: [0.22, 1, 0.36, 1],
};
