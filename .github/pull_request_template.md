## What this changes

<!-- One or two sentences. If it fixes an issue, write "Fixes #123". -->

## Checklist

- [ ] Edited `src/` (not `dist/` or `orbit/site/`) and ran `bash build/rebuild_all.sh`
- [ ] Tests pass: `itest`, `itest2`, `ttheme`, `motion-check`, `motion-map-check`, `layout-check`, `align-check`
- [ ] `node tools/check-size.mjs` stays inside the budget
- [ ] Keyboard support, visible focus and 4.5:1 text contrast in light and dark
- [ ] Follows docs/LAYOUT.md, docs/ALIGNMENT.md and docs/MOTION.md
- [ ] No third-party requests (fonts, CDNs, analytics)
