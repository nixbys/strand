# Changelog

## Unreleased
- Fixed: the messenger send button showed no icon (padding squeezed it to 0 px). `layout-check` now fails on any icon squeezed below 10 px.
- Pointer targets are at least 24 x 24 px (WCAG 2.5.8): calendar events, inbox stars, reactions, sortable table headers, chart legend, comment actions, standalone links.
- The keyboard shortcuts sheet has a switch to turn off single-key shortcuts (WCAG 2.1.4); the demo Settings page has the same switch.
- Demo: escape user text before inserting it as HTML.
- Reduce motion setting for browsers that hide the system preference (Tor Browser, Firefox resistFingerprinting): `Strand.reduceMotion(true)`, a `[data-st-motion-toggle]` switch, or `data-st-motion="reduce"` on `<html>`. The demo Settings page has the switch.
- Theme from image: detects canvas data blanked or randomised by privacy protections and asks for a colour instead of showing wrong ones.
- Added `templates/starter.html` and `templates/favicon.svg`, and a framework guide (docs/FRAMEWORKS.md: Laravel, React, Vue, Angular).
- Design guide: privacy tools and hardened browsers (what changes, and rules for sites built with Strand).
- Demo: favicon and web app manifest.
- Metric-matched fallback fonts (`size-adjust` and ascent/descent overrides against Arial, Times New Roman and Courier New and their metric twins): text no longer moves when the web fonts arrive. Worst page CLS on a slow phone went from 0.23 to 0.04; `tests/cls-check.py` keeps it under 0.1.
- Tablet layout: from 744 to 1199 px the app sidebar is a 64 px icon rail (labels kept for screen readers, counts as dots) instead of a hidden drawer or a full sidebar; the drawer starts below 744 px. Kanban columns narrow on tablets and fade at the edge while more columns are off screen. `layout-check` covers 820 and 1000 px.
- Fixed: a collapsed sidebar (`data-collapsed`) hid its labels with `display: none`, leaving icon links without an accessible name. The mail folder buttons had the same problem below 1100 px.
- Works under a strict Content Security Policy (no `'unsafe-inline'`): templates write `data-st-style`, applied through the CSSOM; icons copy styles through `element.style`; the theme module uses a constructed stylesheet. Policy and notes in docs/FRAMEWORKS.md; `tests/csp-check.py` checks all demo pages in Chromium and Firefox.
- "Can't load" notice: a widget that fails is replaced by a notice that says what, why (only a detected reason: Content Security Policy, offline, or unknown) and what to do, with a Reload button; the rest of the page keeps working. Built-in widgets are guarded; `Strand.guard()` and `Strand.unavailable()` for your own.
- Display preferences in core (`src/prefs.css`): Windows contrast themes, `prefers-contrast: more`, `prefers-reduced-transparency` and a print stylesheet; checked by `tests/modes-check.py`.
- Tests: `hardened-check.py` (Firefox with fingerprinting resistance, fonts and storage blocked), `site-check.py`, `icon-align-check.py`, `a11y-check.py` (axe WCAG 2.2 AA, runtime errors in three engines, visible focus); layout checks cover 320 px and WCAG text spacing.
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
