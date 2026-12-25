# Project: Cinematic Gujarati Wedding Invitation

Earlier versions of these steering files are in `.kiro/archive/`.

## Vision
A royal Gujarati palace wedding told as one continuous scroll: ivory paper, blue
enamel mandalas, sandstone palace, jewelled frames. The visual baseline is
`Recording 2026-12-25 231154.mp4`; all artwork here is original.

## Sections, in order
Peacock gate, Names and palace, Date shutters, Countdown, Invitation and scratch
card, Couple and family, Story (includes the photo gallery), Ceremonies, Venue and
RSVP, Village sunset finale.

## Rules
- All visible text, labels and alt text are natural Gujarati, with Gujarati numerals.
- All wedding content lives in `lib/siteContent.js`; never hardcode it in components.
- Never invent names, dates, families or venues. Keep [bracketed] placeholders or null.
- RSVP goes through WhatsApp. Never show success before WhatsApp has been opened.
- No dress code section. Old English sections stay archived in `components/legacy/`.
- Work phase by phase and wait for approval between phases.
- Do not modify the reference video.
