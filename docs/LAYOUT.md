# Layout consistency rules

These came from real bugs found in the Orbit demo. Each one is enforced by `tests/layout-check.py`.

1. **No content spills out of its box.** Flex and grid children need `min-width: 0` (the stylesheet sets it for `st-stack`, `st-cluster`, panels, and the theme/donut layouts). A fixed-size child (an SVG ring, a chart) gets an explicit width on its wrapper, not a percentage of an auto-sized parent.
2. **Overlays attach to a sized box.** Anything absolutely positioned (donut centre label, badges, chat bubbles) lives inside a wrapper that has `position: relative` and a defined width and height. The donut centre label was off-centre because its wrapper had no explicit size.
3. **Badges and dots never cover their icon.** Use `st-iconbadge` (see `components/IconBadge`).
4. **Group things that share a state.** Unread items sit in one `st-list-group` block, not as separately tinted rows (see `components/ListGroup`).
5. **Text never overlaps other text.** Long labels wrap or truncate with an ellipsis; they do not run under neighbouring controls.
6. **JS-filled hosts reserve their space.** Put the layout class on the host in the markup (for example `class="st-msgr"`), and give async lists a `min-height`, so content does not shift on load (CLS under 0.1).
7. **Logical properties for offsets** (`inset-inline-*`, `margin-inline-*`) so everything mirrors in RTL.

## Run the check

```bash
pip install playwright && playwright install chromium
python tests/layout-check.py path/to/html-folder            # 320 to 1280 px
python tests/layout-check.py path/to/html-folder --widths 390  # one width
```

It reports `spill`, `clipped`, `overlap` and `edge` issues per page and width, and exits 1 if there are any. It ignores fixed overlays (cookie banners, toasts), closed `<details>`, hidden and `aria-hidden` content, and closed popovers.

## 8. Fixed bars add the safe-area inset to their height

A fixed bar (`.st-bottomnav`, `.st-tabbar`) must use `height: calc(<bar height> + env(safe-area-inset-bottom, 0px))` with `box-sizing: border-box`, and the page gets matching bottom padding. Putting the inset in `padding-bottom` while the height stays fixed shrinks the content area on phones with a home indicator, and the icons clip against the top edge.

## 9. Screen sizes

The app shell (`st-app`) has three layouts:

| Width | Sidebar | Why |
|---|---|---|
| up to 743 px (phones) | Hidden; opens as a drawer from the menu button | No room for a column beside the content |
| 744 to 1199 px (tablets, small laptops) | A 64 px rail: icons only, labels kept for screen readers, counts shown as dots | A full sidebar would squeeze the content below a readable width |
| 1200 px and up | Full sidebar with labels and counts | |

744 px is the narrowest common tablet in portrait (iPad mini). `tests/layout-check.py` checks 320, 390, 768, 820, 1000 and 1280 px by default, so every layout is covered.
