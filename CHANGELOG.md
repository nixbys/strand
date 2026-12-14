# Changelog

## Unreleased
- CI installs its Python test tools from a hash-pinned list (`tests/requirements.txt`). SECURITY.md links straight to private reporting and states response times.
- Docs: a compatibility policy (`docs/COMPATIBILITY.md`) defines the public interface and how renamed features keep working; the dated audit reports moved to `docs/audits/`. `package.json` gains `repository`, `bugs` and `exports`; `templates/site/` gains `.nojekyll`.
- Fixed: `strand.all.js` (the package `main`) left out the gallery script, so its lightbox did nothing; it has been missing since 0.1.0.
- Sources are reorganised: `src/core/` holds the core in named files and each module has its own folder in `src/modules/`. `build/assemble.py` joins them in the order `tools/modules.json` gives, replacing the script that cut three catch-all files apart at comment markers. Published file names in `dist/` do not change.
- The Orbit demo now lives in `orbit/` (generators in `orbit/src/`, built site in `orbit/site/`), apart from the pack. It uses only what any site would (`dist/`, `tokens.css`, `fonts/`) and has its own favicon; CI fails if the pack mentions it.
- Base details, at zero specificity so any site rule wins: `tab-size`, text-size adjust, `overflow-wrap`, `accent-color` and `caret-color` from the accent, themed scrollbars and selection, dotted `abbr[title]`, even `sub`/`sup`, search field reset, `[inert]` and `[aria-busy]` cursors, `resize: vertical` on textareas, hyphenation on narrow screens. Print shows link addresses and abbreviations, and keeps headings with their text. `prefers-reduced-data` switches to the system fonts and hides `[data-st-decorative]`. Anchor offset is `--st-anchor-offset` (default 72px).
- `templates/site/`: robots.txt, sitemap.xml, site.webmanifest, an icon that follows dark mode plus PNG sizes, a social share image, an Atom feed, `.well-known/security.txt`, humans.txt, llms.txt, `_headers` with a strict security policy, an offline service worker, and JSON-LD examples. The README covers the `change-password` redirect and points to the HTML5 Boilerplate server configs. `tools/make-icons.py` makes the PNG icons. The starter page links the manifest, touch icon and share tags. `package.json` lists the supported browsers (browserslist).
- Demo: stylesheet and script links carry a content fingerprint (`?v=`), so after an update no browser pairs a new page with an old cached file. GitHub Pages caches files for 10 minutes and its headers cannot be changed, so this is the only fix there.
- Fixed: a button inside `st-input-wrap` (such as the password reveal) dropped by half its height while pressed, because the press effect replaced the transform that centred it; the release could then miss the button, so it did not toggle back. It is now placed with top and bottom offsets.
- Fixed: `Strand.theme.reset()` left a theme applied in browsers that use constructed stylesheets.
- New tokens have built-in fallbacks, so updating Strand's CSS without its `tokens.css` keeps controls at their normal size.
- Themes reach everything: every corner uses the radius tokens (CI fails on a hard-coded one), and new tokens `--control-h`, `--control-h-sm`, `--control-h-lg`, `--font-heading` and `--heading-weight` set control height and heading type. The theme module sets them through `density`, `heading` and `pill`, and ships four personalities (Ledger, Gazette, Civic, Studio) that change colour, corners, density and headings together.
- `Strand.theme.scope(el, theme)` and `data-st-theme-scope` theme one part of a page; `data-st-apply-theme` applies a theme to the whole site.
- Demo: the home page shows the same markup in all four personalities; a Principles page lists the rules behind the kit with a way to check each; a footer switch previews the whole demo right-to-left.
- The password reveal attribute is now `data-st-password="#input"`. `data-st-reveal` also meant "fade in on scroll", so reveal buttons picked up the scroll animation; `data-st-reveal="#input"` still works until 1.0, without the animation.
- Fixed: a form error appeared below anything else in the field (such as the password strength meter) instead of directly under the input.
- Links inside `st-muted` text keep the normal link colour, so "Create an account" and "Forgot password?" match.
- `st-auth-brand`: a brand link for the top of `st-auth-card`, shown only on phones, where the side panel is hidden.
- Demo: "Keep me signed in" starts unticked; the reset page's email field has `autocomplete="email"`.
- `st-input-wrap` can hold a button at the end of a field, such as the password reveal: the field keeps its full width and the text stops short of the button. The demo login and sign-up pages use it, so the password field now matches the email field's width.
- Fixed: a table directly inside `.st-panel` painted square corners over the panel's rounded ones. The table's first and last edges now follow the panel's radius. `box-check` fails on any child that paints over a rounded corner.
- Demo: four tables (CRM contacts, projects, task list, plan comparison) had an empty first column with no checkboxes under it; it is gone. `box-check` also fails on any column that is empty in every row.
- Fixed: pressing Enter to pick a character in an input method (Japanese, Chinese, Korean keyboards) also added a tag, chose a combobox option, ran a command palette item or added a kanban card. These now wait until composition ends.
- Demo: the video has a 3.6 KB poster frame, shown before any video data loads. The Player docs recommend one.
- Framework guide, after testing in a real Laravel app and a new Angular project: Livewire needs a `livewire:navigated` handler, or icons and widgets stay blank after `wire:navigate`; with Tailwind CSS 4, import Strand into cascade layers so it does not replace Tailwind's tokens or block its utilities. The Angular setup works as documented.
- docs/DEVICE-TESTING.md: a 30-minute walk-through per device for what emulation misses (notch, shrinking toolbars, on-screen keyboard, input methods, screen readers).

## 0.2.0 - 2026-12-13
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
- Error page templates (`templates/errors/`: 400, 401, 403, 404, 410, 429, 500, 503, offline): what happened, why and what to do; no JavaScript, no inline styles. Generated by `build/errors_gen.py`.
- Demo: an arriving notification wrote its text into the avatar circle (it used the first `span`), so the text overflowed onto the next item.
- Core JS size budget raised from 16 to 17 KB gzip for strict-CSP support, the "can't load" notice, the Reduce motion setting and menus that follow their button.
- Fixed: a menu shared by several buttons (one per post) opened next to the first button instead of the one clicked, and an open menu stayed fixed while the page scrolled, so it could float over the top bar. Menus now open at the clicked button, follow it while scrolling and close when it scrolls away or under a sticky bar. `tests/scroll-check.py` checks this, nothing drawn over the sticky bars, and long tasks while scrolling.
- Display preferences in core (`src/prefs.css`): Windows contrast themes, `prefers-contrast: more`, `prefers-reduced-transparency` and a print stylesheet; checked by `tests/modes-check.py`.
- Tests: `hardened-check.py` (Firefox with fingerprinting resistance, fonts and storage blocked), `site-check.py`, `icon-align-check.py`, `a11y-check.py` (axe WCAG 2.2 AA, runtime errors in three engines, visible focus); layout checks cover 320 px and WCAG text spacing.
- Works with JavaScript off (Tor Browser "Safest", NoScript): demo icons are inline SVG written at build time (the same markup as `Strand.icon()`), every script-built widget has a `<noscript>` notice saying what is missing and why, and the verify page falls back to a single code field. New CSS hook `data-st-js` hides a script-only box when scripting is off. `hardened-check.py` now fails on a blank icon or an unexplained empty box. Pattern in docs/components/Feedback.
- Right-to-left languages: `dir="rtl"` mirrors the whole layout. `src/` uses logical properties (`margin-inline`, `inset-inline`, `text-align: start`) instead of left and right; sideways movement and gradients follow `--st-x` and `--st-end`; chevrons and arrows mirror (`st-ico--flip`); menus line up with the start edge of their button; arrow keys in tabs, the calendar, the lightbox and kanban follow the reading direction. The video timeline and one-time code inputs stay left to right. Guide in docs/LAYOUT.md; `tests/rtl-check.py` checks every demo page.
- `tests/perf-check.py`: 8 key pages load cold on desktop over fast 4G, a mid-range phone over slow 4G (CPU 4x slower) and a low-end phone over 3G (CPU 6x slower, 2 cores, memory pressure). CI fails if a page on the mid-range phone misses a Core Web Vitals "good" threshold. Results in docs/performance.md.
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
