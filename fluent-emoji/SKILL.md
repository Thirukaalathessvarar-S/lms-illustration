---
name: fluent-emoji
description: Makes LMS cover illustrations (course category covers, empty states, small feature pictures) from Microsoft Fluent Emoji Flat, recoloured to the 6 LMS palette colours only, as an SVG with a slow 3s float plus a still 512px PNG. Use when asked for a new cover, a category illustration or "an illustration like the category covers".
---

# Fluent Emoji covers in the LMS palette

Each cover is one or two Microsoft Fluent Emoji (Flat style) placed on a 128x128 canvas,
with every colour swapped for an LMS palette colour. The 8 category covers in `examples/`
were made exactly this way: `covers.json` rebuilds them byte for byte.

## Rules a cover must follow

1. **Palette only.** Every fill, stroke and stop colour is one of the 6 in `palette.json`:
   green `#5E8C31`, slate `#3A5A7A`, mustard `#E0B23A`, cream `#F6F1E8`, sage `#A7B8B3`, teak `#8A5A3B`.
   No white, no black, no orange, no other colour. `build-covers.mjs` stops the build if any other colour appears.
2. **Transparent background.** No background rectangle. The cover sits on the page's cream.
3. **Flat shapes only.** No gradients, no `<image>`, no `<text>` in a cover.
4. **Neighbouring shapes get different palette colours**, so the emoji stays readable
   (a screen and its frame, a leaf and its stem). Two shapes may share a colour only when they don't touch.
5. **Roles used in the examples** (follow them for a family look):
   - frames, bodies, dark outlines, blues and purples: **slate**
   - screens, leaves, "go"/positive parts: **green**
   - metal, light greys, soft panels: **sage**
   - highlights, coins, stars, sparkles, warm yellows: **mustard**
   - wood, handles, small accents, reds and pinks: **teak**
   - the lightest details (paper, glints, tiles): **cream**
6. **Layout on the 128 canvas.**
   - One emoji: `x 8, y 8, size 112`, and it floats.
   - Two emoji: main emoji `x 4, y 4, size 96` stays still; a smaller second emoji `x 66, y 66, size 58`
     sits bottom right and floats. Move the second one (e.g. top right `x 68, y 0, size 56`) when the
     main emoji's shape leaves room there, as Personal Development does.
7. **Animation.** Only the floating part moves: up 5px and back, 3s loop, eased (SMIL `animateTransform`,
   so it plays even inside `<img src="cover.svg">`). The PNG is the still resting frame.
8. **Licence.** Fluent Emoji is MIT. Keep `LICENSE-fluent-emoji.txt` and `SOURCES-AND-LICENCE.txt`
   next to the finished files wherever they are copied. The site itself doesn't need to show credit.

## Steps to make a new cover

Run everything from this skill folder.

1. **Pick the emoji.** Choose one or two Fluent Emoji that say the subject plainly.
   Names are the folder names at https://github.com/microsoft/fluentui-emoji/tree/main/assets
   (for example `Desktop computer`, `Money bag`, `Bullseye`).
2. **Fetch the source SVGs** into `sources/`:
   ```bash
   node scripts/fetch-emoji.mjs "Open book" "Light bulb"
   ```
3. **Get a starting colour map** for each emoji:
   ```bash
   node scripts/suggest-colours.mjs "Open book" "Light bulb"
   ```
   The suggestion is only a start. Check it against rules 4 and 5 and change it where two touching
   shapes would end up the same colour.
4. **Add the cover to `covers.json`**: `slug`, `title`, and one entry per emoji under `parts` with
   `emoji`, `x`, `y`, `size`, `float` (true on the one part that moves) and `colours`
   (source hex to palette name).
5. **Build the SVG**, then export the PNG and the preview sheet:
   ```bash
   npm install            # once, for the PNG export (@resvg/resvg-js)
   node scripts/build-covers.mjs out my-new-slug
   node scripts/export-png.mjs out
   ```
   With no slug, `build-covers.mjs` rebuilds every cover in `covers.json`.
6. **Look at `out/_preview-sheet.png`.** Check every shape is still readable, nothing is cut off at the
   canvas edge (the floating part moves up 5px, so keep it at least 5px from the top), and the cover
   matches the family in `examples/_preview-sheet.png`. Adjust colours or positions and rebuild until it does.
7. **Deliver** `out/<slug>.svg` and `out/<slug>.png`, with the two licence files beside them.

## Files

- `palette.json`: the 6 allowed colours.
- `covers.json`: every cover's emoji, placement and colour map (the 8 category covers to start).
- `sources/`: original Fluent Emoji Flat SVGs, unchanged.
- `scripts/fetch-emoji.mjs`: downloads sources from the fluentui-emoji repo.
- `scripts/suggest-colours.mjs`: lists an emoji's colours with a suggested palette colour for each.
- `scripts/build-covers.mjs`: recolours, places, adds the float, and checks the palette.
- `scripts/export-png.mjs`: still PNGs (512px by default, transparent) and `_preview-sheet.png`.
- `examples/`: the 8 finished category covers (SVG + PNG) and their preview sheet.
