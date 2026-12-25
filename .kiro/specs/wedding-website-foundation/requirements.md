# Phase 1 Requirements — Wedding Website Foundation

## Functional Requirements

### FR-01 Project Setup
- Next.js 16 App Router project with JavaScript (no TypeScript)
- Tailwind CSS v4 configured via `@theme` in `globals.css`
- ESLint configured with `next/core-web-vitals`
- npm scripts: `dev`, `build`, `start`, `lint`

### FR-02 Centralized Content
- `lib/siteContent.js` exports all wedding data as a single default object
- Covers: couple names, family details, date, venue, events (6 ceremonies), story, gallery, venue travel info, dress code, RSVP deadline, hashtag
- Components import from this file only — no hardcoded copy in components

### FR-03 Navigation
- Fixed top navigation bar visible on all sections
- Logo: "D&S | KAILASH UNION" left side
- Nav links right side: Blessings · Events · Story · Venue · Celebration · RSVP
- RSVP styled as a gold pill button
- Smooth scroll to section anchors on click
- Mobile: hamburger menu opening a full-screen drawer
- Active section highlighted as user scrolls

### FR-04 Section Structure
All 10 sections implemented as individual React components:
1. Opening — temple door visual (static in Phase 1), "Skip Intro" / "Enter" CTA
2. Hero — full-bleed background, Sanskrit label, couple names, date, venue, two CTAs, scroll hint
3. Intro (Blessings) — Ganesha medallion, Ganesh shloka (Devanagari + translation), family two-column
4. Events — section title with Shivalinga image, day-filter tabs, 6 ceremony cards in grid
5. Story — section title, cinematic image, story quote
6. Gallery — three polaroid-style cards with captions and dates
7. Venue — background image, venue info card, travel details, two action buttons
8. Celebration — dress code section with color swatches, hashtag display
9. RSVP — arched white card with form fields
10. Closing — countdown timer component, closing footer with couple/date/hashtag

### FR-05 Design System
- Color palette: deep navy, midnight blue, gold/brass, cream/ivory, pure white
- Typography: Great Vibes (names), Cinzel (titles), Cormorant Garamond (body/quotes), Noto Serif Devanagari (Sanskrit)
- Consistent section spacing, gold dividers between sections
- Responsive at mobile (< 768px), tablet (768–1024px), desktop (> 1024px)

### FR-06 Image Usage
- Existing raw images in `public/images/raw/` used via `next/image`
- Meaningful `alt` text on every image
- Original files never modified
- Background images positioned with `object-cover` and appropriate focal points

### FR-07 Responsive Layout
- No horizontal overflow at any breakpoint
- Navigation collapses to mobile drawer below 768px
- Event cards: 1 col mobile → 2 col tablet → 3 col desktop
- Gallery: 1 col mobile → 3 col desktop
- Typography scales down on mobile

## Non-Functional Requirements

### NFR-01 Performance
- No unnecessary dependencies installed
- Images served through `next/image` with sizes attribute
- No Three.js, GSAP, or Framer Motion in Phase 1

### NFR-02 Code Quality
- Reusable functional components
- No inline styles when Tailwind classes suffice
- Consistent naming: PascalCase components, camelCase utilities
- All imports valid and resolvable

### NFR-03 Preservation
- `public/Reference/demo.mp4` untouched
- `public/images/raw/` contents untouched
