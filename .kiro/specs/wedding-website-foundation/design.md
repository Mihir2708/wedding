# Phase 1 Design — Component Architecture & Design System

## Design System

### Color Palette (CSS custom properties in `@theme`)
| Token | Value | Usage |
|---|---|---|
| `--color-navy-950` | `#060810` | Deepest background |
| `--color-navy-900` | `#0a0e1a` | Primary section background |
| `--color-navy-800` | `#0d1b3e` | Card backgrounds |
| `--color-navy-700` | `#122050` | Elevated card, hover states |
| `--color-gold-400` | `#d4a843` | Primary gold accent |
| `--color-gold-500` | `#c9a84c` | Gold buttons, borders |
| `--color-gold-600` | `#b8972a` | Brass / darker gold |
| `--color-cream` | `#f5ede0` | Body text on dark bg |
| `--color-ivory` | `#fdf8f0` | Headings, light text |
| `--color-white` | `#ffffff` | RSVP card bg, pure white text |

### Typography Scale
| Role | Font | Weight | Size (desktop) |
|---|---|---|---|
| Couple names | Great Vibes | 400 | 7rem–9rem |
| Section titles | Cinzel | 400 | 2.5rem–3.5rem |
| Nav links | Cinzel | 400 | 0.75rem |
| Body / quotes | Cormorant Garamond | 400/600 | 1.1rem–1.4rem |
| Sanskrit text | Noto Serif Devanagari | 400 | 1rem–1.25rem |
| Small labels | Cinzel | 400 | 0.65rem letter-spaced |

### Spacing
- Section vertical padding: `py-24` desktop, `py-16` tablet, `py-12` mobile
- Max content width: `max-w-7xl mx-auto px-6`
- Card internal padding: `p-8` desktop, `p-6` mobile

### Gold Button Variants
- **Primary**: gold background `#c9a84c`, dark text, pill shape `rounded-full`, `px-8 py-3`
- **Outline**: transparent bg, gold border `1px`, gold text, same pill shape
- Hover: subtle scale `scale-105`, brightness increase

## Component Architecture

### `app/layout.js`
- Loads all Google Fonts via `next/font/google`
- Sets HTML lang, metadata title/description
- Wraps children with font CSS variables applied to `<body>`
- Mounts `<Navbar />` above `{children}`

### `app/page.js`
- Imports and renders all 10 section components in order
- No logic — purely compositional

### `app/globals.css`
- `@import "tailwindcss"`
- `@theme { ... }` block with all design tokens
- Base styles: `body` background, font smoothing, scroll behavior
- Custom utility classes: `.section-title`, `.sanskrit-text`, `.gold-rule`

### `components/layout/Navbar.jsx`
- `useState` for mobile menu open/close
- `useEffect` + `IntersectionObserver` for active section detection
- Links array from `siteContent.navLinks`
- Transparent on hero, dark background after scroll (`useScrollPosition`)

### `components/layout/Section.jsx`
- Props: `id`, `className`, `children`
- Renders `<section id={id}>` with consistent padding wrapper
- Prepared with `data-section` attribute for future ScrollTrigger

### `components/layout/Divider.jsx`
- SVG inline ornament: thin horizontal gold line with central diamond/lotus motif
- Props: `className` for spacing overrides

### `components/sections/Opening.jsx`
- Full-viewport dark section
- CSS background: carved temple door image (uses `night.jpg` or `himalaya.jpg` as stand-in)
- Central text: Sanskrit invocation + "Enter the Sacred Journey" CTA button
- Note: Animation (door opening) added in Phase 4

### `components/sections/Hero.jsx`
- Full-viewport (`min-h-screen`) with `peaks.jpg` or `night.jpg` background
- Layered gradients: dark overlay bottom-to-top + sides
- Sanskrit label `॥ श्री महादेवाय नमः ॥` in Noto Serif Devanagari
- Sub-line in Cormorant italic: "Together with their families, joyfully invite you to witness"
- Names: "Devansh" in Great Vibes large + small "weds" + "Saanvi" in Great Vibes
- Date + venue line in Cinzel spaced small-caps
- Two `GoldButton` components: "Explore Celebrations" (primary) + "Kindly RSVP" (outline)
- Bottom: "Scroll to Begin" with animated chevron

### `components/sections/Intro.jsx` (Blessings)
- Very dark background (`navy-950`)
- Centered arch-shaped card (CSS `border-radius` top)
- Ganesha SVG medallion at top center
- Sanskrit shloka: वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ / निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा
- English translation in Cormorant italic
- "With Warm Hearts & Family Blessings" in Cinzel
- Two-column family intro: Groom left / Bride right
- Smoke/incense decorative elements (CSS gradient or SVG)

### `components/sections/Events.jsx`
- Section header: Shivalinga image + "A Journey of Celebration" title + subtitle
- Day-filter tab bar (All / Day I / Day II / Day III) — `useState` for active tab
- 6 event cards in CSS grid (1→2→3 cols)
- Each card: Roman numeral badge, date, name, time, venue, description, color dot + name, Calendar link
- "Shubh Muhurat" highlight badge on Pheras card
- Cards styled: dark navy bg, subtle gold border, rounded-2xl

### `components/sections/Story.jsx`
- Dark background
- Sanskrit label `॥ संपर्ते प्रेमास्ति ॥`
- Large title "Two Paths, One Sacred Promise" in Cinzel
- Subtitle invoking Shiva-Shakti in Cormorant italic
- Cinematic image panel (garland-exchange — placeholder from raw images for Phase 1)
- Quote: "From a fleeting mountain conversation to forever beneath the stars."

### `components/sections/Gallery.jsx`
- Dark background
- Three polaroid-style cards (white bg, slight rotation, shadow)
- Each card: image (from raw/ photos), season label, story title below
- "Tap any photograph to view closer" hint text
- Lightbox: simple `useState` modal (Phase 1 — static enlargement)

### `components/sections/Venue.jsx`
- Full-bleed `annapurna.jpg` or `ridge.jpg` background, dark gradient overlay
- Section label + "The Sacred Setting" title
- Two-panel bottom section: venue info card left + map placeholder right
- Venue card: name, address, nearest airport, nearest station, hospitality, weather note
- Two buttons: "Open Google Maps" (primary gold) + "Copy Address" (outline)

### `components/sections/Celebration.jsx`
- Marigold/festive background (can use `fall1.jpg` or `sunset.jpg` with overlay)
- Sanskrit label + "Evenings of Lanterns & Joy" title
- Dress code description text
- 6 color swatches with labels (Midnight, Brass Gold, Vermilion, Emerald, Marigold, Ivory)
- Hashtag display `#DevSaanviKiShadi` in large Cinzel
- "Copy Hashtag" button

### `components/sections/RSVP.jsx`
- Very dark background (near black)
- Central white arched card (`rounded-t-full` / large `border-radius` top)
- Anchor icon at top of card
- "Kindly Respond by 25 January 2027" small label
- "Confirm Your Presence" title in Cinzel
- Form fields: Full Name, Phone/WhatsApp (side by side desktop)
- Attendance toggle: "Joyfully Attending" / "Sending Blessings"
- Number of guests stepper (−/number/+)
- Dietary preference dropdown
- Events checkboxes: Day I Sangeet, Day II Haldi & Mehendi, Day III Wedding & Feast
- Warm wishes textarea
- Submit button

### `components/sections/Closing.jsx`
- Full-bleed `himalaya.jpg` or `everest.jpg` background
- Dark gradient overlay, golden temple glow (CSS radial gradient)
- Sanskrit label + "The Countdown to Forever Begins" title
- Live countdown: `useEffect` + `setInterval` targeting Feb 18 2027
- Four flip boxes: Days / Hours / Minutes / Seconds in Cinzel
- Bottom bar: "DEVANSH & SAANVI · 18–20 FEBRUARY 2027 · DEVPRAYAG VALLEY · #DevSaanviKiShadi"
- "With love from the Sharma & Deshpande Families"

### `components/ui/GoldButton.jsx`
- Props: `variant` ('primary' | 'outline'), `href`, `onClick`, `children`, `className`
- Primary: gold bg, dark text
- Outline: transparent, gold border and text
- Renders `<a>` if `href` provided, `<button>` otherwise

### `components/ui/Ornament.jsx`
- SVG decorative divider: horizontal line + central lotus/diamond
- Props: `className`, `color` (default gold)

### `components/ui/SanskritLabel.jsx`
- Props: `devanagari`, `english`, `className`
- Small centered label: Devanagari text above, spaced English below
- Used at top of each section

## Responsive Strategy
- Mobile-first Tailwind utilities
- Breakpoints: `md:` (768px), `lg:` (1024px), `xl:` (1280px)
- Navbar: flex desktop → hamburger mobile
- Event grid: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Gallery: `grid-cols-1 md:grid-cols-3`
- Hero names: scale from `text-6xl` mobile to `text-9xl` desktop
- Touch targets minimum 44×44px
