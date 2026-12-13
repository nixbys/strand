# Menu

A dropdown of actions on the native `popover` attribute. The trigger carries `popovertarget`; the menu is `div.st-menu[popover][role=menu]`.

**The consumer provides** `role="menuitem"` buttons with a `data-value`, and `data-align="end"` when the menu should align to the trigger's right edge. The menu positions itself under the trigger (or above, when there is no room), closes on outside click and Escape, and emits `st:select` with `{value}`.

- Arrow keys move between items; the first item takes focus on open.
- Destructive items sit last, after a separator, in `danger`.
- Show a shortcut with `st-kbd`; the shortcut must work without the menu open.
- Use a Select, not a Menu, when the choice sets a value.
