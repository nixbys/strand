# Orbit

Orbit is a made-up product used to show Strand at work: 46 pages covering a social app, an admin suite, a shop, a help centre, a journal and a video site. Live at https://nixbys.github.io/strand/.

| Folder | What it holds |
|---|---|
| `src/` | Page generators (`pages_*.py`), shared page parts (`common.py`), demo data (`data/`) and the demo's own CSS and JS (`extra.css`, `extra.js`). |
| `site/` | The built site, published to GitHub Pages. Do not edit it by hand: run `bash build/rebuild_all.sh`. |

Orbit uses Strand the way any site would: the files in `dist/`, `tokens.css` and `fonts/`. Its name, logo and copy belong to the demo only; nothing in the pack (`src/`, `dist/`, `templates/`, `tokens.*`, `docs/components/`, `tools/`) mentions it, and CI checks that.
