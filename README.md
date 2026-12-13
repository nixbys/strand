# Strand

A modular, framework-free UI kit: tokens, a small core, and 18 opt-in modules (kanban, calendar, messenger, mail, player, charts, auth, theme picker and more). Light and dark, keyboard-first, WCAG-checked. The `demo/` folder is **Orbit**, a 45-page demo site (admin, feed, shop, docs, auth).

Live demo: https://nixbys.github.io/strand/

## Use it

How to use Strand well (voice, colour, type, spacing, motion, privacy tools): `docs/DESIGN.md`. Using it with Laravel, React, Vue or Angular: `docs/FRAMEWORKS.md`. A blank page to start from: `templates/starter.html`.

All documentation, by topic: [`docs/`](docs/README.md).

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="dist/strand.core.min.css">
<script src="dist/strand.core.min.js"></script>
<!-- add only the modules you need -->
<link rel="stylesheet" href="dist/strand.kanban.min.css">
<script src="dist/strand.kanban.min.js"></script>
```

Wrap your page in `class="st-stage"`. Every module requires core.

Custom bundle: `node tools/strand-build.mjs --list` shows sizes; `node tools/strand-build.mjs core kanban theme` builds one file.

| Bundle | min | gzip |
|---|---|---|
| core | 89 KB | 23 KB |
| everything | 182 KB | 44 KB |
| theme module | 19 KB | 8 KB |

## Theme picker

`Strand.theme` takes a colour from hex/RGB/HSL/name, the screen eyedropper, or an image, and generates contrast-safe light and dark tokens. See `docs/components/Theme/README.md`.

## Browser support

Tier 1: iOS/Safari 15.4+, Chrome/Edge/Samsung 100+, Firefox 102+. Popover API is polyfilled. Details and known gaps: `docs/polish-audit.md`.

## Develop

CSS and JS sources are in `src/`. `build/rebuild_all.sh` rebuilds everything from them: `build/mod/split.py` splits them into core + modules in `dist/`, esbuild minifies, and `build/demo/` regenerates the Orbit demo in `demo/`. All paths come from `build/paths.py`.

```bash
npm ci --prefix build/mod                      # esbuild
pip install playwright && playwright install chromium firefox webkit
bash build/rebuild_all.sh
node tools/check-size.mjs
python3 tests/itest.py                         # also: itest2, ttheme, motion-check, motion-map-check
python3 tests/layout-check.py demo && python3 tests/align-check.py demo
```

CI runs all of these and fails if the committed `dist/` or `demo/` differ from a fresh build.

Layout rules and the checker: `docs/LAYOUT.md`, `tests/layout-check.py`. Performance audit: `docs/performance.md`.

Honest limits: tested on emulated devices and three engines, not real hardware or screen readers.

## Roadmap

Planned work is in [GitHub issues](https://github.com/nixbys/strand/issues); what is parked and what was not verified is in `docs/OPEN-ITEMS.md`.

MIT licensed.
