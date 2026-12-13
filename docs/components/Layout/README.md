Fluid layout primitives. Use these instead of per-device breakpoints.

- `st-container` centers content to `--page-max` (1200px) with a `--gutter` that scales from 16 to 40px. Use `st-container--narrow` (800px) for reading and forms, `--wide` (1440px) for dashboards.
- `st-section` sets vertical rhythm with `--section` (48 to 112px). `st-section--sunken` swaps to `canvas-subtle` with hairlines.
- `st-auto` is a grid that adds columns as width allows; set the minimum card width with `--min`. `st-stack` and `st-cluster` give vertical and wrapping horizontal rhythm from `--gap`.
- `st-with-aside` is a main column plus aside (`--aside`) that stacks below 960px. `st-three` is nav, feed and rail; the rails drop out in order at 1100px and 760px.
- Type classes `st-display`, `st-h1`, `st-h2`, `st-h3` and `st-lead` use `--fs-*` clamp tokens. Wrap blocks in `st-cq` to respond to their container instead of the viewport with `@container`.
- Set body to `st-stage st-flush` for full-bleed pages.
