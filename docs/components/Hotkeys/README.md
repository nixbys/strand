`Strand.hotkeys` is a small shortcut registry.

- `Strand.hotkeys.register({keys, desc, group, run, when, toast})`. Keys: `"/"`, `"?"`, `"mod+k"` (Ctrl or Command), `"shift+d"`, sequences `"g h"`. Returns an unregister function.
- Declarative: add `data-st-hotkey="n"` to a button or link and it is wired, labelled and given `aria-keyshortcuts`.
- Safe by design: single-key shortcuts never fire while typing in fields, can be turned off (WCAG 2.1.4) from the cheat sheet (`?`), and the player handles its own keys only when focused. Modifier shortcuts avoid browser-reserved combos.
- Defaults: `?` cheat sheet, `Ctrl/Cmd+K` palette, `/` search, `Shift+D` theme.
