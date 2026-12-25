# Project Structure

## Approved Folder Structure

```
app/
  layout.js          # Root layout: fonts, metadata, global providers, Navbar
  page.js            # Assembles all section components in order
  globals.css        # Tailwind v4 @import, @theme design tokens, base styles

components/
  layout/
    Navbar.jsx       # Fixed top nav: logo left, links right, RSVP pill, mobile drawer
    Section.jsx      # Shared section wrapper: id anchor, padding, reveal prep
    Divider.jsx      # Decorative gold ornament divider between sections

  sections/
    Opening.jsx      # Temple door gate animation placeholder (Phase 1: static)
    Hero.jsx         # Full-bleed Himalayan hero with names, date, CTA buttons
    Intro.jsx        # Ganesha blessing + family introductions (Blessings section)
    Couple.jsx       # Bride & groom detail cards (if separate from Intro)
    Story.jsx        # "Two Paths, One Sacred Promise" with image + quote
    Events.jsx       # Schedule section: day-filter tabs + 6 ceremony cards
    Venue.jsx        # "The Sacred Setting" with venue info + map link
    Gallery.jsx      # Polaroid-style story gallery cards
    Celebration.jsx  # Dress code, color swatches, hashtag (renamed from Closing)
    RSVP.jsx         # White arched card RSVP form
    Closing.jsx      # Countdown timer + closing footer

  ui/
    GoldButton.jsx   # Reusable gold pill button (primary/outline variants)
    Ornament.jsx     # Inline SVG decorative divider/ornament
    SanskritLabel.jsx # Small Sanskrit label with Devanagari + English pair

lib/
  siteContent.js     # Single source of truth for all wedding data

public/
  images/
    raw/             # Original supplied photographs — NEVER modify
    optimized/       # Resized/converted copies for use in components
  Reference/
    demo.mp4         # Reference video — NEVER modify or move
  models/            # GLB/GLTF assets (Phase 3+)

.kiro/
  steering/          # Persistent project instructions
  specs/             # Phase specifications
```

## Naming Conventions
- Components: `PascalCase.jsx`
- Utilities / lib files: `camelCase.js`
- CSS classes: Tailwind utilities; custom classes use kebab-case
- Section `id` anchors match nav links: `blessings`, `events`, `story`, `venue`, `celebration`, `rsvp`
- Image files: `kebab-case.jpg` or `.webp`

## Component Responsibilities
- Each section component is self-contained: imports its own data from `siteContent.js`
- `Section.jsx` handles anchor id, vertical padding, and future reveal-animation hook
- `Navbar.jsx` smooth-scrolls to section anchors; active section highlighted
- `lib/siteContent.js` exports one default object — no other file contains wedding copy

## Asset Management
- Always use `next/image` for `<img>` tags — never bare `<img>`
- Keep originals in `raw/`; working copies in `optimized/`
- Add meaningful `alt` text to every image
- For Phase 3+: GLB files go in `public/models/`, loaded with `useGLTF` + Suspense
