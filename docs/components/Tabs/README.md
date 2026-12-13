# Tabs

Switches between panels of the same page. Wrap in `data-st-tabs`; each `role="tab"` points at its panel with `aria-controls`.

**The consumer provides** unique ids, a labelled `role="tablist"`, and the panels with `role="tabpanel"` and `hidden` on all but the first. Arrow keys, Home and End move between tabs (roving tabindex).

- Underline tabs for page sections; pill tabs for compact in-card switches.
- The active tab's indicator is `accent`; the label stays `ink`.
- Tabs never navigate to a new URL; use Navigation links for that.
