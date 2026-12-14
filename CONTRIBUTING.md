# Contributing

1. Open an issue before large changes.
2. Keep modules independent: a module may depend on core only. Core sources are in `src/core/` (joined in the order `tools/modules.json` lists); each module has `src/modules/<name>/<name>.css` and, if it has behaviour, `<name>.js`. A new module needs an entry in `tools/modules.json`.
3. Every component needs: keyboard support, visible focus, 4.5:1 text contrast in light and dark, and a `docs/components/<Name>/preview.html` + README.
4. Run `bash build/rebuild_all.sh`, then the tests in `tests/` against the demo (`orbit/site`); axe must report zero violations. Never edit `dist/` or `orbit/site/` by hand.
5. Keep the size budget (`tools/check-size.mjs`).
6. Keep the pack free of the demo: nothing outside `orbit/` names Orbit.
