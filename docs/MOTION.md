# Motion map

Every animation in Strand has a job. This is the plan: where motion exists, what it does, and why it is there. If a component is not listed, it does not move on purpose.

Three jobs only: **attention** (something needs you), **confirmation** (that worked), **continuity** (here is what changed). Everything else stays still.

## Timing scale
| Token | Value | Use |
|---|---|---|
| `--st-dur-fast` | 120 ms | hover and press feedback |
| `--st-dur` | 200 ms | state changes, panel swaps, lifts |
| `--st-dur-slow` | 320 ms | entrances, list stagger |
| one-offs | up to 900 ms | data drawing itself, bell swing (1.1 s) |
Easing: `--ease-out` for things arriving, `ease-in` for things leaving, `--st-spring` only for confirmations (bump).

## Map
| Area | Component | Motion | Job | Why |
|---|---|---|---|---|
| Attention | Bell / alert icon | swings from the top, dot pings, repeats every N s until activated (max 10) | attention | the only thing on screen asking for you |
| Attention | Form field with an error | 320 ms horizontal shake on `aria-invalid="true"` | attention | says "this one" without a colour-only cue |
| Confirmation | Any button, `.st-act` | scales to 0.97 on press | confirmation | the press registered |
| Confirmation | Bottom-nav icon | scales to 0.86 on press | confirmation | thumb feedback on a small target |
| Confirmation | Count badge | bumps on change, shrinks away at zero | confirmation | the number changed |
| Confirmation | Like, reaction | bump; reaction picker icons pop in one after another | confirmation | reaction was received |
| Confirmation | Success callout | icon bumps once | confirmation | the outcome is good |
| Confirmation | Toast | slides in, countdown bar | confirmation | it arrived, here is how long it stays |
| Continuity | Menu, popover | scales and fades from the corner it opened from; reverses on close | continuity | shows where it came from and where it went |
| Continuity | Modal, flyout, command palette | rises and fades; backdrop fades; reverses on close | continuity | the page is not replaced, it is covered |
| Continuity | Tab panel | rises in on activation | continuity | content changed, here |
| Continuity | Accordion | panel opens to its height, chevron turns (where the browser supports it) | continuity | the rest moves down for a reason |
| Continuity | Removed row | slides out 16 px and fades, then leaves | continuity | it did not just vanish |
| Continuity | New item | accent outline fades over 1.8 s | continuity | find the new thing |
| Continuity | List groups | children rise with a 45 ms stagger | continuity | read top to bottom |
| Continuity | Hero | children rise one after another once | continuity | the page introduces itself |
| Continuity | Scroll reveal (`data-st-reveal`) | rises 14 px and fades in once when scrolled to | continuity | content arrives as you reach it |
| Data | Progress, bars, funnel, Gantt bars | grow from the left, staggered; below the fold they wait until seen | continuity | magnitude is read as it appears |
| Data | Donut, gauge | arcs draw from zero, ring sweeps in | continuity | proportion is read as it appears |
| Hover | Product, article, feature cards | lift 2 px, shadow deepens; article image zooms 4 % | invitation | this is clickable |
| Hover | Kanban card | lifts 1 px; the dragged ghost tilts 2° with a deep shadow | invitation | it can be picked up |
| Hover | Player seek knob | grows 35 % | invitation | grab here |
| Hover | Rows, menu items, nav links | background fades in 120 ms | invitation | where the pointer is |
| Navigation | Page to page | 160 ms cross-fade (where supported) | continuity | not a hard cut |

## Rules this system enforces
1. Only `transform`, `opacity`, `translate`, `outline-color`, `stroke-dash*` animate, with two deliberate exceptions on user action (`block-size` of an opening accordion, sidebar collapse). Nothing moves layout on its own.
2. Anything that repeats stops on interaction and after a cap (WCAG 2.2.2).
3. One attention-seeker per view.
4. Exit is faster than entrance (menus 140 ms in, 140 ms out; modals 220 ms).
5. `prefers-reduced-motion: reduce` removes all of it. Content never depends on an animation to be readable.
6. Hover motion is gated to `(hover: hover)`, so touch never shows a stuck lifted card.
7. Lifts use `translate`, not `transform`, so they never fight a reveal.
8. Below-the-fold data holds its first frame (`.st-wait`) and plays when seen. Nothing animates where the user cannot see it.

## API
`Strand.motion.{ring, stop, play, count, remove, stagger, waitInView, reduced}`; attributes `data-st-ring`, `data-st-ring-group`, `data-st-stagger`, `data-st-reveal`; classes `st-bump`, `st-hilite`, `st-shake`, `st-draw`.

## Checklist for a new animation
1. Which job (attention, confirmation, continuity, invitation)?
2. Transform/opacity only?
3. Stops on interaction, capped if it repeats?
4. Gone under reduced motion?
5. Inside the timing scale?
6. Is it in the map above? If not, add the row, or remove the animation.

Tests: `tests/motion-check.py` (bell, count, caps, reduced motion) and `tests/motion-map-check.py` (overlay exit, tabs, charts, hover, CLS), each on Chromium, Firefox and WebKit.
