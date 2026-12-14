Fluid layout primitives. Use these instead of per-device breakpoints.

- `st-container` centers content to `--page-max` (1200px) with a `--gutter` that scales from 16 to 40px. Use `st-container--narrow` (800px) for reading and forms, `--wide` (1440px) for dashboards.
- `st-section` sets vertical rhythm with `--section` (48 to 112px). `st-section--sunken` swaps to `canvas-subtle` with hairlines.
- `st-auto` is a grid that adds columns as width allows; set the minimum card width with `--min`. `st-stack` and `st-cluster` give vertical and wrapping horizontal rhythm from `--gap`.
- `st-with-aside` is a main column plus aside (`--aside`) that stacks below 960px. `st-three` is nav, feed and rail; the rails drop out in order at 1100px and 760px.
- Type classes `st-display`, `st-h1`, `st-h2`, `st-h3` and `st-lead` use `--fs-*` clamp tokens. Wrap blocks in `st-cq` to respond to their container instead of the viewport with `@container`.
- Set body to `st-stage st-flush` for full-bleed pages.

## Layout primitives (layout module)

Load `strand.layout` for the [Every Layout](https://every-layout.dev/) primitives the core does not have. CSS only. Each one adapts to the space it has rather than to the screen width, so it works inside cards and columns too.

| Class | What it does | Settings |
|---|---|---|
| `.st-switcher` | children side by side while the row is wider than `--threshold`, otherwise stacked | `--threshold` (640px), `--gap` |
| `.st-with-sidebar` | first child is a sidebar of `--side`, the last takes the rest; stacks once the content would be narrower than `--content-min` | `--side` (240px), `--content-min` (60%), `--gap`; `--end` puts the sidebar last |
| `.st-frame` | crops an image, video or SVG to `--ratio` | `--ratio` (16 / 9) |
| `.st-reel` | a row that scrolls sideways | `--item` (240px), `--gap` |
| `.st-imposter` | centred over its parent, never larger than it | `--margin` (16px); `--fixed` centres it on the screen |

```html
<div class="st-with-sidebar" style="--side:220px">
  <nav class="st-sidenav">...</nav>
  <article>...</article>
</div>

<div class="st-reel" tabindex="0" role="region" aria-label="Recently viewed">
  <a class="st-card" href="...">...</a> ...
</div>
```

Give a reel `tabindex="0"`, a role and a label, so people using a keyboard can scroll it.

## Center and app shell variants

`.st-center` (layout module) is a column of at most `--measure` (60ch), centred. Add `--text` to centre the text and `--intrinsic` to centre each child at its own width, such as a row of buttons.

`strand.shell` adds layout variants to the app shell: `data-shell="rail"` (icon rail at every width above a phone), `"top"` (navigation across the top), `"boxed"` (a centred frame on wide screens) and `"end"` (sidebar on the other side). The demo's admin settings let you try them; `variants-shell.html` shows them side by side.
