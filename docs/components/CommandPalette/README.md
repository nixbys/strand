# CommandPalette

A global search-and-run dialog. Opens with `Cmd/Ctrl + K` or any element with `data-st-open="#id"`.

**The consumer provides** a `dialog.st-cmd` containing an input, `button.st-cmd-item` rows each with a `data-action`, and optional `st-menu-label` group headings. Built-in actions: `theme:dark|light|toggle`, `toast:tone|Title|Text`, `open:#dialog`. Every action also fires `st:command` on the document so a page can handle its own (`view:projects`).

- Filtering is a forgiving subsequence match ("nwad" finds "New project"); empty groups hide with it.
- Every command must also exist somewhere in the visible UI; the palette is a shortcut, not the only path.
- Group headings use the kicker style; keep to three groups or fewer.
