# Motion (`strand.motion`)

Small, intentional animations. Each one answers a question the user has: *did that register?*, *what changed?*, *what needs me?*

| Moment | Effect | API |
|---|---|---|
| New notification | Icon swings from the top and the dot pings, every N s until the control is activated | `Strand.motion.ring(el, {every, first, max})` or `data-st-ring="7000"` |
| Count changes | Badge bumps; at zero it shrinks away | `Strand.motion.count(badge, n)` |
| Item removed | Row slides out, then is removed | `Strand.motion.remove(row, cb)` |
| New item appears | Soft accent outline fades | `Strand.motion.play(el, 'hilite')` |
| List appears | Children rise in with a 45 ms stagger (first 12) | `data-st-stagger` |
| Field fails validation | Horizontal shake | set `aria-invalid="true"` |
| Any button or `.st-act` pressed | Scales to 0.97 | automatic |
| Bottom-nav icon pressed | Scales to 0.86 | automatic |
| Page navigation | 160 ms cross-fade (where the browser supports document transitions) | automatic |

## Rules this module enforces

1. **Only `transform`, `opacity`, `outline-color` and `stroke-dashoffset` animate**, so nothing moves the layout and CLS stays at 0.
2. **Repeating motion stops on interaction** (click, Enter, Space) and after `max` swings (default 10), so nothing runs forever (WCAG 2.2.2).
3. **`data-st-ring-group`** stops every control in the group when one is used (bell in the header and the bottom-nav Alerts tab).
4. **Paused while the tab is hidden.**
5. **`prefers-reduced-motion: reduce`** disables every effect; `ring()` becomes a no-op and `count()`/`remove()` apply instantly. `Strand.motion.reduced()` reports it.
6. **One attention-seeker per view.** Do not ring more than one group at a time.
7. Durations: 120 ms feedback, 200 ms state change, 320 ms entrance. Nothing decorative longer than 1.1 s.

Events: `st:ring-stop` (bubbles) when a ringing control is stopped.

Module size: about 1.5 KB gzipped. Load after core. Everything degrades to a static UI without it.

## Marquee

```html
<div class="st-marquee" data-st-marquee>
  <div class="st-marquee-view"><div class="st-marquee-track"><ul><li>Running club</li><li>Book circle</li>...</ul></div></div>
  <button type="button" class="st-btn st-btn--sm st-btn--ghost" data-st-marquee-toggle aria-pressed="false">Pause</button>
</div>
```

A slow, endless row of short items, such as names or logos. Anything that moves for more than five seconds needs a way to stop it (WCAG 2.2.2), so the pause button is required. It also pauses on hover and keyboard focus. With reduced motion it does not move at all: the items wrap onto lines instead. The copy that makes the loop seamless is hidden from screen readers and keyboards. `--marquee-time` sets the time for one loop (40s). Never put anything people must read in a marquee.
