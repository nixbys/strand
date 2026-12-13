# Table

A data table with sorting, text filter, row selection, bulk actions and pagination, driven by `data-st-table` on the wrapper.

**The consumer provides** a `thead` with `th[data-sort]` (add `data-type="num"` for numbers, and `data-v` on cells whose sort value differs from their text), a `tbody` of rows, and optional hooks: `[data-st-filter]`, `[data-st-all]`, `[data-st-count]`, `[data-st-bulk]`, `[data-st-pager]`, `[data-st-range]`, plus `data-page-size`. Rows emit `st:row`; selection emits `st:select`.

- Numbers are right-aligned in the mono family; text is left-aligned.
- Sort state shows in `aria-sort` and the header icon; the header text never changes.
- A selected row tints `accent-soft`. Bulk actions appear only while something is selected.
- Always show a range ("1-5 of 10") and a no-results state.
