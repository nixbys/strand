# Open items

Planned work is tracked in [GitHub issues](https://github.com/nixbys/strand/issues):

- #1 Real devices and screen readers
- #2 Tablet layout
- #3 Right-to-left support
- #4 Accessibility modes (forced colours, contrast, transparency, print)
- #5 Size-adjusted fallback fonts and calendar layout shift
- #6 Performance (long lists, media, manifest, caching)
- #7 Lighthouse budget and visual-regression baseline
- #8 Roles and capabilities (needs a decision)
- #9 npm package and docs site
- #10 Work without JavaScript (build-time icons, widget fallbacks)
- #11 Strict Content Security Policy
- #12 Framework starter templates (needs a decision)

Parked until the web side is settled: module dependencies and an event bus, an extension manifest with `Strand.extend()`, and an application layer.

Release history is in CHANGELOG.md.

## Known limits of what was verified
- Accordion height animation uses `::details-content`, which exists in Chromium only; other browsers open instantly. No demo page exercises it.
- Kanban lift, player knob, reaction pop and Gantt grow were checked by computed style, not by eye.
- `align-check.py` catches vertical row misalignment. Horizontal edge consistency (like the inset action icons) is not automated yet; that one was found by eye.
- Component previews were checked with Playwright, not in a design tool.
