# Changelog

## Unreleased
- Fixed: the messenger send button showed no icon (padding squeezed it to 0 px). `layout-check` now fails on any icon squeezed below 10 px.
- Pointer targets are at least 24 x 24 px (WCAG 2.5.8): calendar events, inbox stars, reactions, sortable table headers, chart legend, comment actions, standalone links.
- The keyboard shortcuts sheet has a switch to turn off single-key shortcuts (WCAG 2.1.4); the demo Settings page has the same switch.
- Demo: escape user text before inserting it as HTML.
- Demo navigation: an "Explore the demo" section on the home page, "All pages" in the site header, social sidebar and admin sidebar; sidebar links go to the right pages; the social top bar shows labels; no dead links.

## 0.1.0 - 2026-12-12
- First public release: core, 18 modules (including `theme` and `motion`), Orbit demo.
- Fonts are self-hosted (`fonts/`, SIL OFL 1.1); no third-party requests.
- `tokens.css` ships with the package; design guide in docs/DESIGN.md.
- Build sources in `build/`, single source in `src/`; CI rebuilds and fails if `dist/` or `demo/` are stale.
- Added alignment rules (docs/ALIGNMENT.md) and `tests/align-check.py`; composer, message form and panel-header fixes.
- Added the full motion map (docs/MOTION.md) and `tests/motion-map-check.py`.
- Platform polish and open-items ledger (docs/OPEN-ITEMS.md).
- Added `strand.motion` module (bell ring until clicked, count bump, row removal, stagger, shake, press feedback). See docs/MOTION.md.
- Fixed: count badges centre the digit ink (was ~1px left and up to 0.6px high); bottom-nav height includes the safe-area inset; menu/dialog fade-in no longer overridden by the like bounce (`st-pop` -> `st-bump`).
- Pack preview bundle now includes the theme and motion modules.
- Layout fixes as pack components: `st-iconbadge` (badges never cover icons), `st-list-group` (grouped unread), donut label centring, reserved icon-placeholder size, layout-check tool.
- Polish pass: 0 axe violations on 45 pages in light and dark; 715 emulated device page loads without errors.
- Popover polyfill, dvh fallbacks, touch targets, iOS input-zoom fix.
