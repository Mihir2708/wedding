# Technology

- Next.js 16 App Router, React 19, JavaScript and JSX only (no TypeScript).
- React stays on 19.3.x because React Three Fiber 9 does not yet accept 19.4.
- Tailwind CSS v4 through `@tailwindcss/turbopack`; tokens live in `app/globals.css`.
- `lib/designTokens.js` mirrors the colours for Three.js, GSAP and Motion.
- 3D: three, @react-three/fiber, @react-three/drei. One shared, lazy-loaded canvas.
- Scroll scenes: GSAP ScrollTrigger. Component motion: Motion. Smooth scroll: Lenis.

## Gujarati typography
- Titles: Noto Serif Gujarati (`font-title`). Text: Noto Sans Gujarati (`font-text`).
- No letter spacing. Animate by line or word, never by letter: it breaks conjuncts.
- Keep the generous line heights, or vowel signs get clipped.

## Performance and accessibility
- Cap device pixel ratio, reduce particles on mobile, pause off-screen rendering.
- Dispose of geometries, materials, textures and GSAP contexts.
- Honour `prefers-reduced-motion`; provide a still version without WebGL.

## 3D conventions
- Use `MeshStandardMaterial` and the shared materials; each new shader type adds load time.
- Paint enamel with `EnamelPainter`, so colour, metal and relief line up.
- Merge static architecture with `PalaceKit`; repeat details with `stamp`.
- Keep page text in the DOM. Text painted in 3D also needs a visible still version.

## Checks
`npm run lint`, `npm run build`, `npm run check:content`
