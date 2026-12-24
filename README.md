<img src="brand/strand-mark.svg" width="56" height="56" alt="">

# Strand

One design pack for any brand, framework or product. Tokens, a small core and 31 opt-in modules give a site the parts it might need, from forms, tables and navigation to charts, calendars, messaging, mail and a shop. Themes change colour, corners, density and heading type together, so the same markup can read as a bank, a newspaper or a public service.

Plain HTML, CSS and JavaScript: no build step, no dependencies, no third-party requests, fonts served from your own site. WCAG 2.2 AA and right-to-left ready, checked on every change, and readable with JavaScript off.

**Orbit**, in `orbit/`, is a 46-page demo site built with Strand: a social app, an admin suite, a shop, a help centre, a journal and a video site, all from the same parts. It is a separate product that uses only what any site would (`dist/`, `tokens.css`, `fonts/`), and the pack never depends on it.

Live demo: https://nixbys.github.io/strand/ · Principles: https://nixbys.github.io/strand/principles.html

## Use it

How to use Strand well (voice, colour, type, spacing, motion, privacy tools): `docs/DESIGN.md`. Using it with Laravel, React, Vue, Angular or Sass: `docs/FRAMEWORKS.md`. A blank page to start from: `templates/starter.html`.

All documentation, by topic: [`docs/`](docs/README.md).

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="dist/strand.core.min.css">
<script src="dist/strand.core.min.js"></script>
<!-- add only the modules you need -->
<link rel="stylesheet" href="dist/strand.kanban.min.css">
<script src="dist/strand.kanban.min.js"></script>
```

Wrap your page in `class="st-stage"`. Every module requires core. `strand.all` holds core and every module except `video` (playlists, queue, shorts, channels, subscriptions, watch history, comments, live chat and upload for video sites), which you add after `player` when you need it.

Custom bundle: `node tools/strand-build.mjs --list` shows sizes; `node tools/strand-build.mjs core kanban theme` builds one file.

With Sass, set your brand when you compile, as with Bootstrap: `@use "@nixbys/strand" with ($accent: #0b6e4f);`. Every token is a variable, and themes still switch in the browser.

CSS and JavaScript together (`node tools/check-size.mjs --table` prints this table; the same script checks the budgets in CI):

| Bundle | min | gzip |
|---|---|---|
| core | 110 KB | 28 KB |
| everything | 251 KB | 64 KB |
| theme module | 31 KB | 11 KB |

## Theme picker

`Strand.theme` takes a colour from hex/RGB/HSL/name, the screen eyedropper, or an image, and generates contrast-safe light and dark tokens. See `docs/components/Theme/README.md`.

## Browser support

Tier 1: iOS/Safari 15.4+, Chrome/Edge/Samsung 100+, Firefox 102+. Popover API is polyfilled. Details and known gaps: `docs/audits/polish.md`.

## Develop

CSS and JS sources are in `src/`: `src/core/` holds the core, and each module has its own folder in `src/modules/`. `build/rebuild_all.sh` rebuilds everything from them: `build/assemble.py` joins them into core + modules in `dist/`, `build/scss_gen.py` writes the Sass variables in `scss/` from `tokens.css`, esbuild minifies, and `orbit/src/` regenerates the Orbit demo in `orbit/site/`. All paths come from `build/paths.py`.

```bash
npm ci --prefix build/mod                      # esbuild and Dart Sass
pip install playwright && playwright install chromium firefox webkit
bash build/rebuild_all.sh
node tools/check-size.mjs
python3 tests/itest.py                         # one of the checks; all of them are listed in docs/README.md
python3 tests/layout-check.py orbit/site
```

CI runs every check and fails if the committed `dist/`, `scss/` or `orbit/site/` differ from a fresh build.

Layout rules and the checker: `docs/LAYOUT.md`, `tests/layout-check.py`. Performance audit: `docs/audits/performance.md`.

Testing: every check runs in emulated devices across three engines in CI, and the demo has been walked through by hand on an iPhone (Safari, VoiceOver), an Android phone (Chrome, TalkBack) and a desktop screen reader ([docs/DEVICE-TESTING.md](docs/DEVICE-TESTING.md)).

## Roadmap

Planned work is in [GitHub issues](https://github.com/nixbys/strand/issues); what is parked and what was not verified is in `docs/OPEN-ITEMS.md`.

MIT licensed.
