# Strand + Orbit: performance audit

Method: Chromium 158 via Playwright, all 45 pages, two profiles: desktop (1280px, no throttle) and phone (390px, CPU 4x slower). Page weight and request counts from Resource Timing. Dec 12, 2026.

## Results (final)

| Metric | Desktop | Phone (4x CPU) | Good threshold |
|---|---|---|---|
| Median FCP / LCP | 84 / 84 ms | ~200 / ~208 ms | under 1800 / 2500 ms |
| Median DOMContentLoaded | 70 ms | 206 ms | n/a |
| Worst CLS | 0.000 | 0.04 (was 0.23 before metric-matched fallback fonts) | under 0.1 |
| Worst total blocking time | 1 ms | 73 ms | under 200 ms |
| Largest page | 174 KB transferred, 16 requests | same | n/a |
| Largest DOM | 897 elements (admin dashboard) | same | under 1500 |
| Images without width/height | 0 | 0 | 0 |

Bundle sizes (min / gzip): core 89 / 23 KB, everything 182 / 44 KB, theme module 19 / 8 KB. The size budget runs in CI (`tools/check-size.mjs`).

## Fixed during the audit

1. **Feed layout shift 0.16** (loading skeleton jumped when posts rendered). The feed now reserves its height.
2. **Messenger layout shift 0.23.** The `st-msgr` class was added by JS after paint, so the box was 0px tall first. The host now carries the class in the markup.
3. **Icon placeholders resized buttons after JS ran** (an empty `<i data-icon>` became a 16px SVG, widening buttons and re-wrapping page headers, a 48px jump). Placeholders now reserve the same box in CSS, and absolutely positioned ones (search inputs) are positioned the same way. This is a pack-level fix, so every consumer benefits.
4. Theme module event renamed `st:accent` so it cannot collide with the existing light/dark `st:theme` event.

## Remaining and recommended (largest gain first)

1. **Self-host fonts** (WOFF2 subset, `font-display: swap`) with a size-matched fallback (`size-adjust`, `ascent-override`). Done: fallbacks are metric-matched in `src/base.css`, and the remaining admin-page shifts (0.19 to 0.23 on a 4x-throttled phone with fonts delayed) dropped to 0.04 at worst. `tests/cls-check.py` runs in CI.
2. **Ship only the modules a page uses.** The demo already does this per page (core plus the detected modules). Consumers using `strand.all` pay 44 KB gzip instead of the 23 KB core.
3. **Serve with Brotli, long-lived `immutable` caching on hashed file names, and HTTP/2 or 3.** Min files are about 5x smaller gzipped; Brotli saves roughly another 10 to 15 percent. Add a content hash to file names when publishing to npm/CDN.
4. **`content-visibility: auto`** on long below-the-fold sections (feed posts, footer, long docs) to cut initial layout cost. Test anchors and print before adopting.
5. **Defer non-critical module scripts** (`defer` is already compatible; the modules are idempotent and hook on `DOMContentLoaded`).
6. **Virtualise very long lists** (mail, files, tables beyond about 500 rows). Not needed for the demo (largest DOM 897).
7. **Video:** `preload="metadata"` is used; add `poster` images and a lower-bitrate rendition for mobile.
8. **Add Lighthouse CI and a CLS/LCP budget to the GitHub Action** so these numbers cannot regress.

## Limits

Lab data on one machine, not field data. Real-device timing, slow networks and real CDN behaviour are not covered. A first cold load over a slow connection is dominated by the 174 KB payload; that is small, but not measured under network throttling here.
