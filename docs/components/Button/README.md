# Button

Triggers an action. One `primary` (accent) button per view for the single thing the page exists for; everything else is `solid`, outline or ghost.

**The consumer provides** a verb-first label in sentence case ("Run checks", not "Submit"), and an `aria-label` for icon-only buttons. Add `aria-busy="true"` while work runs; the button keeps its width and ignores clicks.

- Use `st-btn--pill` only on marketing pages (hero, pricing, footer CTAs). Product UI keeps the `radius-md` rectangle.
- Use `st-btn--danger` only for irreversible actions, and confirm them in a Modal.
- Never pair two `primary` buttons side by side.
- Segmented controls (`st-seg`) switch a view in place; they are not navigation.
