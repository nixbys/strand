Count badge or notification dot attached to an icon button or link.

- Markup: add `st-iconbadge` to the host (`a` or `button`), then a child `span.st-badge` for a count or `span.st-dot` for a plain dot. Keep the icon as a direct `svg` child.
- Rule: a badge must never cover the glyph. The count sits beside the icon (`inset-inline-start: calc(50% + 8px)`), the dot hugs the corner. Offsets are logical, so they flip in RTL.
- Accessibility: the host carries the accessible name including the count (`aria-label="Friends, 2"`). The badge itself is decorative, so keep it out of the accessible name twice.
- Colours: `--accent` fill with `--on-accent` text and a canvas-coloured ring, so it stays legible on any surface and follows the theme picker.
- Bottom navigation: `st-bottomnav` uses the same idea with its own offsets (label sits below the icon).
- Checked by `tests/layout-check.py` (`edge` rule fails if a badge overlaps its icon).
