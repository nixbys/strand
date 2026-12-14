# Strand + Orbit: polish pass and cross-platform audit

Date: 2026-12-12. Scope: 45 demo pages, the 17-module pack, light and dark modes.

## 1. How it was tested (and the limits)

| Check | Result |
|---|---|
| axe-core, 45 pages x light/dark | 0 violations (after fixes) |
| Integration suites | 48/48 and 71/71, no console or page errors |
| Device matrix (emulated) | 19 iOS, 20 Android (Samsung, Motorola, LG, Pixel, Nexus, Fold/Flip), 16 desktop/laptop configs (Windows, MacBook/iMac on WebKit, Linux Firefox/Chromium, Chromebook, ultrawide). 715 page loads, 0 errors, 0 horizontal overflows |
| Engines | Chromium 158, Firefox 155, WebKit 26.6 |
| Reflow at 320px, WCAG text spacing, reduced motion, forced colours, RTL, print, keyboard focus | Pass (RTL overflow found and fixed) |
| Links and IDs | No broken internal links or anchors, no duplicate IDs |
| Video | 5 walkthrough clips (admin, kanban/calendar/messenger/mail, player, mobile, login/signup) |

**Honest limits.** This is emulation, not real hardware.
- Not covered: real Samsung/Motorola/LG skins, real old iOS versions (12 to 15.3), Windows High Contrast, and real screen readers (VoiceOver, NVDA, TalkBack, JAWS).
- Old iOS versions are covered by feature-support analysis only (doiuse), not live runs.
- "As close to zero as possible" is achieved for everything that can be tested here. It is not a guarantee for untested hardware.

## 2. Fixed in this pass

1. Primary link-buttons had dark text (contrast 2.8 to 3.66). Root cause fixed with `:where(.st-stage) a`.
2. Notifications page was unstyled because `.st-list` lived in the feed module. Moved to core.
3. Skip link caused horizontal overflow in RTL. Now logical and transform-based.
4. Moderation avatars produced an invalid hue (`var(--hue-DL)`).
5. Light-mode avatar hues 3 and 4 darkened to reach 4.5:1.
6. Mail list used nested buttons (invalid). Now `div[role=listitem]` with keyboard handling.
7. Calendar month: ARIA roles corrected.
8. Heading order: footer headings now h2, automatic `aria-level` on skipped levels.
9. Empty table headers now carry screen-reader labels.
10. Missing h1 added on chat and feed (visually hidden).
11. Nav label now matches its visible text plus badge count.
12. Auth "reveal" handler collided with scroll-reveal (threw "selector is empty" on Shop). Guarded.
13. Popover polyfill for browsers without the Popover API (Safari < 17, Chrome < 114, Firefox < 125). Tested with the native API deleted.
14. `dvh` fallbacks added (`100vh` then `100dvh`).
15. Footer links, small buttons, icon buttons and list rows meet touch-target sizes on coarse pointers.
16. Donut chart and legend overflow in the 300px Files panel.
17. Files-page profile icon is a real account menu: profile, settings, notifications, theme toggle, shortcuts, sign out.
18. Video player has WebM and MP4 sources (H.264 is not universal).
19. New in this final step: inputs are 16px on touch devices, which stops iOS Safari zooming on focus. A bottom safe-area inset was added for tab bars.

## 3. Browser support policy (recommended)

| Tier | Browsers | Behaviour |
|---|---|---|
| 1 | iOS/Safari 15.4+, Chrome and Samsung Internet 100+, Firefox 102+, Edge 100+ | Full |
| 2 | Safari 14.1 to 15.3, Firefox 91 to 101 | Works, minor visual degradation |
| 3 | iOS 12 to 14.0, IE | Not supported. Content readable, layout degraded |

Known gaps below Tier 1: flex `gap` (Safari < 14.1), `clamp()` (< 13.4), logical properties, `:focus-visible` (< 15.4), `aspect-ratio` (< 15), `dvh` (< 15.4), `overflow: clip` (< 16), `backdrop-filter` (Firefox < 103), container queries (Safari < 16), Popover API (polyfilled).

## 4. Remaining recommendations (everything, smallest to largest)

### Small
- 45 `href="#"` placeholder links: docs 14, shop 8, notifications 6, profile 5, admin-docs 4, admin-files 2, index 1. Point each at a real target or make it a button.
- Calendar month event dots (6x6) and inbox stars are under 24px on touch. Enlarge the hit area with padding or a pseudo-element.
- Feed small buttons, files and login/admin small controls: same fix.
- `watch()` in `pages_site.py` has a duplicated `if False else` expression. Clean up.
- Add `<meta name="theme-color">` per mode, `color-scheme`, and a web manifest for installability.
- Add `-webkit-text-size-adjust:100%` and `-webkit-tap-highlight-color` for iOS and Android consistency.
- Add `touch-action: manipulation` on interactive controls to remove the 300ms tap delay on older WebViews.
- Add `overscroll-behavior: contain` on modal panels, drawers and chat lists.
- Use `@supports` fallbacks for `backdrop-filter` (opaque surface when unsupported).
- Add `text-wrap: balance` on headings (progressive enhancement).
- Use `scroll-margin-top` on anchors so sticky headers don't cover targets.
- Document that the pack's own `itest` and contrast scripts were not re-run on the 13 new previews.

### Medium
- Tablet breakpoint at about 744 to 1000px. iPad Mini and Tab S4 portrait currently get a stretched mobile layout.
- Self-host fonts. Instrument Sans is referenced but not bundled, so it falls back to system fonts. Use WOFF2 subsets, `font-display: swap`, and a size-adjusted fallback to avoid layout shift.
- RTL and i18n: only overflow was verified. Convert remaining physical properties (left/right, margin-left) to logical ones, and test Arabic and Hebrew.
- Print stylesheet: PDFs were generated but not visually reviewed. Review them, hide nav and chrome, expand link URLs.
- Safe-area insets: the remaining fixed headers and drawers need left/right insets for landscape notch devices.
- Forced-colours: review focus rings, borders and icons for Windows High Contrast.
- `prefers-contrast: more` and `prefers-reduced-transparency` support.
- Update docs/DESIGN.md: popover fallback, support tiers, touch-target rules.

### Large
- Real-device and screen-reader testing: VoiceOver (iOS and macOS), TalkBack, NVDA and JAWS. Use BrowserStack or real hardware for Samsung, Motorola and LG skins and old iOS.
- CI pipeline: Playwright on Chromium, Firefox and WebKit; axe in both colour modes; a visual-regression baseline; a size budget (core under 25 KB gzip); Lighthouse CI.
- Publishing: npm package, docs site, LICENSE, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, changelog, semantic versioning. GitHub repo scaffold is ready to generate on request.
- Odoo-style modularity: dependency declarations in the manifest, a shared event bus, a "chatter" panel and an app switcher.
- VS Code-style extensions: `strand-extension.json` manifest, `Strand.extend()` API, contribution points, a permissions field, token and theme packs.
- Keyboard shortcuts: single-key shortcuts must be disable-able or remappable (WCAG 2.1.4). OS-level combos such as Win+S can't be captured by a web page, so don't rely on them.

## 5. Size reference (min / gzip KB)

Core 89/23. All modules 182/44. Largest module: player 17/5. Smallest: commerce, files, forum, gantt (about 1 each).

## 6. Evidence in this folder

- `video/`: 5 clips
- `contact-sheets/`: 6 sheets plus a device sheet
- `device-screenshots/`: 17
- `special-modes/`: RTL, forced-colours, print PDFs
- `data/`: raw JSON results
