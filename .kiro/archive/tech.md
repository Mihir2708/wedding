# Technology Stack

## Core Framework
- **Next.js 16** — App Router (`app/` directory), JavaScript only (no TypeScript)
- **React 19** — Functional components, hooks
- **Node 22** — Runtime environment

## Styling
- **Tailwind CSS v4** — Utility-first, configured via CSS `@theme` in `globals.css`
- CSS custom properties for the design system (colors, fonts, spacing)
- No CSS Modules unless a compelling reason arises; prefer Tailwind utilities
- PostCSS via `@tailwindcss/postcss`

## Fonts (Google Fonts via `next/font`)
- **Great Vibes** — Script font for couple names (D&S motif, large display)
- **Cinzel** — Spaced small-caps serif for section titles and nav
- **Cormorant Garamond** — Elegant serif for body, quotes, subtitles
- **Noto Serif Devanagari** — Sanskrit / Hindi text (shlokas, Sanskrit labels)

## Phase 1 (current) — No animation libraries yet
- Framer Motion: Phase 2+
- GSAP + ScrollTrigger: Phase 5
- Three.js / React Three Fiber / Drei: Phase 3+

## Future Phases
- **Phase 3+**: `three`, `@react-three/fiber`, `@react-three/drei`
  - Single persistent `<Canvas>` behind DOM layer
  - Dynamic import with Suspense fallback
  - Layers: NightSky, Moon, MountainRidges, Temple, Particles
- **Phase 4**: GLB/GLTF model loading, AnimationMixer, scroll-driven camera
- **Phase 5**: GSAP timelines, ScrollTrigger section reveals, opening gate animation

## Architecture Principles
- 3D scene always separate from React UI components
- Shared scroll-progress store between GSAP and R3F (Phase 5)
- Lazy-load all heavy assets (3D chunks, large images)
- `frameloop="demand"` on Canvas where possible
- DPR capped at 2 for performance
- `prefers-reduced-motion` respected throughout
