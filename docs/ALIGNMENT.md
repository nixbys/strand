# Alignment rules

Found by auditing every page with `tests/align-check.py`, then fixed once in the pack. The checker reports any flex or grid row whose children share no top, centre, bottom or baseline (a "near miss" of 1 to 10 px), and any top-aligned row where the smaller item is 2 to 16 px shorter (the smaller item looks too high). It also reports any table column whose header aligns differently from its cells.

1. **Beside a field that can grow, anchor to the first line.** An avatar or icon next to a multi-line textarea stays at the top (so it does not drift down as the field grows) but is offset so its centre is on the first line: `margin-block-start: calc((first-line-height - own-height) / 2)`. Composer: field 44 px, avatar 32 px, offset 6 px.
2. **One row, one height, one radius family.** Controls that share a row share a height. A pill-shaped field gets a pill button.
3. **Heading margins never leak into flex headers.** The heading box is the text box; otherwise a badge centred on the margin box sits 4 px off the text.
4. **Ghost controls hang their padding into the margin.** The glyph, not the invisible hover area, meets the content edge (action row icon aligned to the avatar and divider).
5. **Disabled primary actions go flat and neutral.** A faded accent with dark text reads as muddy, not unavailable.
6. **Fixed bars add the safe-area inset to their height** (see LAYOUT.md rule 8).
7. **Digits in count badges are centred by ink**, trimmed to cap height.
8. **A table header aligns with its column.** Quantities (amounts, counts, scores) take `num` on the cells and on the header, so both end-align. IDs and dates are labels and stay at the start.
9. **Columns side by side start level.** The first child of `st-prose` has no top margin, so an article starts level with the side navigation and outline beside it. Outline and side-nav titles share one style and one inset.
10. **Buttons in a line of text centre on the line**, whether or not they start with an icon (`st-btn` is `vertical-align: middle`).

## Deliberate exceptions
Mark with `data-st-align="reason"` on the container; the checker skips it. Currently: profile header (avatar overlaps the cover; the name block starts below the cover edge).

Columns of different height top-align by design and are not flagged. A chip beside a multi-line block aligns to the block's first line.
