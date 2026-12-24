Dependency-free SVG and CSS charts that follow the theme tokens: `Strand.donut`, `gauge`, `funnel`, `heatmap`, `hbar`, alongside the earlier `line`, `bar`, `radar` and `sparkline`.

- All carry text alternatives (`role="img"` with `aria-label`, titles on segments). Never rely on colour alone: legends repeat values. Names, labels and the donut centre are written as text, never as HTML. A chart whose values are all zero draws empty, not broken.
- Pass `color` per item to override the six-hue palette. Values animate in via CSS transitions.
