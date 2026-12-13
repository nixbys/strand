# Contributing

1. Open an issue before large changes.
2. Keep modules independent: a module may depend on core only.
3. Every component needs: keyboard support, visible focus, 4.5:1 text contrast in light and dark, and a `docs/components/<Name>/preview.html` + README.
4. Run the tests in `tests/` against the demo; axe must report zero violations.
5. Keep the size budget (see `.github/workflows/ci.yml`).
