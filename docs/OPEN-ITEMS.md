# Open items

Planned work is tracked in [GitHub issues](https://github.com/nixbys/strand/issues); this page keeps only what is not an issue.

Parked until the web side is settled: module dependencies and an event bus, an extension manifest with `Strand.extend()`, and an application layer.

Release history is in CHANGELOG.md.

## Known limits of what was verified
- Accordion height animation uses `::details-content`, which exists in Chromium only; other browsers open instantly. No demo page exercises it.
- Kanban lift, player knob, reaction pop and Gantt grow were checked by computed style, not by eye.
- `align-check.py` catches vertical row misalignment. It also catches edges shared down a list, across panes, and between the top bar and the page (ALIGNMENT.md rules 11 to 14), in left-to-right only. An icon inset from its own row's edge, like the action icons, is still found by eye.
- Component previews were checked with Playwright, not in a design tool.
