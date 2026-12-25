# Structure

```
app/                   layout, page (section order), globals.css (design tokens, veil, track)
components/
  layout/              Navbar, Section
  motion/              useCue (scrubbed timelines, cascade), Track (pinned section), Words, Reveal
  sections/            one file per page section
  ornaments/           SVG artwork: OrnamentDivider, Mandala, Toran, RoyalFrame
  ui/                  GoldButton, SectionHeading
  three/               Stage, StageCanvas, Director (camera, worlds, veil), Later (builds pieces after
                       the opening), StageSlot + InSlot (model in the page), InTrack (model in a pinned section)
    lib/               stage (shared state), slots, pendulum, painter, motifs, geometry, materials, quality
    parts/             one file per model: Palace, Mandala, EnamelFrame, InvitationCard, VelvetScroll, Camel ...
    scenes/            PalaceScene, PaperScene, VillageScene
  legacy/              archived English version, not used by the site
lib/
  siteContent.js       all wedding content
  cues.js              shared progress of every scene, read by text and 3D alike
  countdown.js         time left (labelled sample while the date is null)
  scroll.js            smooth scrolling helpers
  gujarati.js          numerals, dates and times
  designTokens.js      colours and motion values for JavaScript
renders/               preview images and videos for approval
scripts/               check-content.mjs
```

- Components: `PascalCase.jsx`. Library files: `camelCase.js`.
- Section ids match the navigation links in `siteContent.js`.

## How motion works
- Each scene has one cue, scrubbed 0 to 1 by ScrollTrigger. Text (GSAP) and 3D both follow it.
- Three worlds share one canvas: palace, paper, village. They change only while the veil is closed.
- Use `cascade` for word by word entrances on scrubbed timelines, not `stagger` with `from`.
- Split Gujarati by word only, never by letter.
- Heavy models go inside `Later`, which compiles and draws them once out of sight.
- With reduced motion, pinned sections are one screen tall and cues stay at their `rest` value.
