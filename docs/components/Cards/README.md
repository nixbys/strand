# Cards

Containers for related content: plain card, interactive feature tile, stat, and pricing card.

**The consumer provides** a heading, one sentence of body, and for interactive cards a real link or button inside (the whole card is a larger hit area, not the only one). Add `tabindex="0"` only to cards that act when activated.

- Cards sit on `canvas` or `canvas-subtle`, with a `line` hairline and `shadow-xs`; they lift 2px and gain `shadow-sm` on hover.
- No colored side borders. Emphasis comes from the icon tile (`hue-*`) or, on pricing, the accent border with `glow-accent`.
- Stats: label above, 30px value, one badge for the delta. Never more than one number per stat.
- One featured pricing card per row.
