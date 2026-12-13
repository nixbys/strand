# Select

A custom listbox (`data-st-combo="select"`) and a searchable combobox (`data-st-combo="search"`), built from a JSON `data-options` list of `{value,label,meta}`.

**The consumer provides** `data-options`, an accessible name via `data-label`, and optionally `data-value` for the starting choice. Listen for `st:change` on the host for `{value,label}`.

- Keyboard: Arrow keys move, Home/End jump, Enter or Space choose, Escape closes, typing filters (search mode).
- Use a native `<select>` when there are fewer than five options and no styling is needed.
- Empty results show "No matches" with the typed text; never an empty list.
