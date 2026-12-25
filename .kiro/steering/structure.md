# Structure

```
app/                   layout, page, globals.css (design tokens)
components/
  layout/              Navbar, Section
  sections/            one file per page section
  ornaments/           SVG artwork: OrnamentDivider, Mandala, Toran, RoyalFrame
  ui/                  GoldButton, SectionHeading
  three/               Stage (canvas), StageSlot (page space), InSlot (fits a model to it)
    lib/               painter, motifs, geometry, materials, palaceKit, quality
    parts/             Mandala, EnamelFrame, Palace, Chain, GardenView, Atmosphere
    scenes/            one file per scene
  legacy/              archived English version, not used by the site
lib/
  siteContent.js       all wedding content
  gujarati.js          numerals, dates and times
  designTokens.js      colours and motion values for JavaScript
scripts/               check-content.mjs
public/models/         optional GLB models that replace procedural ones
```

- Components: `PascalCase.jsx`. Library files: `camelCase.js`.
- Section ids match the navigation links in `siteContent.js`.
