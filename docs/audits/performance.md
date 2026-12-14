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
8. **Add a CLS/LCP budget to the GitHub Action** so these numbers cannot regress. Done without Lighthouse: `tests/perf-check.py` (see below) runs in CI.

## Slow networks and devices

`tests/perf-check.py` loads 8 key pages cold (cache off) under three profiles set through the Chrome DevTools Protocol, and measures LCP, the load event, CLS, the slowest click response (Event Timing API) and the longest task while scrolling. Only the phone profile is gated; CI fails if any page there misses a Core Web Vitals "good" threshold (LCP 2.5 s, CLS 0.1, click 200 ms, task 200 ms).

| Profile | Network | CPU | LCP (range over 8 pages) | Worst CLS | Slowest click | Longest scroll task |
|---|---|---|---|---|---|---|
| Desktop, 1280 px | 9 Mbps, 60 ms | full speed | 0.32 to 0.49 s | 0.001 | 56 ms | none over 50 ms |
| Phone, 390 px (gated) | 1.6 Mbps, 150 ms | 4x slower | 1.28 to 2.02 s | 0 | 32 ms | none over 50 ms |
| Low-end phone, 390 px | 0.4 Mbps, 400 ms | 6x slower, 2 cores, memory pressure | 4.5 to 7.2 s | 0.017 | 32 ms | none over 50 ms |

The test server sends files uncompressed (230 to 290 KB per page), so these load times are an upper bound; GitHub Pages compresses them. On the low-end profile, transfer time dominates: 260 KB at 0.4 Mbps is about 5 s before any CPU work. Clicks and scrolling stay well inside budget on every profile, so the slow part is the download, not the scripts.

## Limits

Lab data on one machine, not field data. Real-device timing and real CDN behaviour are not covered; slow networks are emulated (see above), not measured on real ones.
