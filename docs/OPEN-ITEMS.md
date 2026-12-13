# Open items (as of 2026-12-13)

## Closed in this pass
- Composer avatar centred on the first line; Post button pill with a neutral disabled state; action icons aligned to the content edge. Message-form button height and radius. Panel-header badge no longer 4 px off. Rules in ALIGNMENT.md; `tests/align-check.py` finds 0 across 45 pages at 390/768/1280.
- Motion map (MOTION.md): overlay exits, tab swaps, accordion open, card lifts, data drawing in, reaction pop, hero entrance, plus the earlier bell, count and row motions. `tests/motion-map-check.py` passes on Chromium, Firefox and WebKit; CLS under 0.05.
- Pack preview bundle now includes the theme and motion modules (the Theme preview was empty before).
- Fixed: menus and dialogs were bouncing open because the like-button keyframes shared a name.
- Platform polish: text-size-adjust, tap highlight, touch-action, overscroll containment, scroll-margin, text-wrap balance and pretty, backdrop-filter fallback, `color-scheme` and `theme-color` meta, placeholder links now show a "Demo link" toast.
- Settled axe scan: 0 violations, light and dark, 45 pages. Size budget (gzip): core CSS 9.9/12, core JS 14.9/16, all CSS 19.2/30, all JS 34.9/40 KB.

## Needs real hardware
- **Real devices and screen readers**: everything so far is emulation (Chromium, Firefox, WebKit). Needs real iOS Safari, Samsung Internet, VoiceOver, TalkBack, NVDA.

## Open, not started
- Size-adjusted fallback fonts (fonts are now self-hosted). Re-measure the calendar CLS (was 0.22 on a throttled phone).
- Tablet breakpoint (about 744 to 1000 px).
- RTL logical-property conversion.
- Tap targets under 24 px: calendar event dots, inbox stars, some small controls.
- Print stylesheet, forced-colors, prefers-contrast and prefers-reduced-transparency reviews.
- Web app manifest.
- Single-key shortcuts need a user setting to turn them off (WCAG 2.1.4).
- Brotli and immutable caching with hashed filenames, `content-visibility`, list virtualisation, video posters.
- CI: Lighthouse budget and a visual-regression baseline. Docs site and npm release process.
- v4: Odoo-style module dependencies and event bus, VS Code-style `strand-extension.json` and `Strand.extend()`.

## Known limits of what was verified
- Accordion height animation uses `::details-content`, which exists in Chromium only; other browsers open instantly. No demo page exercises it.
- Kanban lift, player knob, reaction pop and Gantt grow were checked by computed style, not by eye.
- `align-check.py` catches vertical row misalignment. Horizontal edge consistency (like the inset action icons) is not automated yet; that one was found by eye.
- Component previews were checked with Playwright, not in a design tool.
