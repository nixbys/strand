# Data

A diff view and a virtual list. Load `strand.data` after core.

## Diff view

```html
<div class="st-diff" data-st-diff data-context="3" data-title="Release notes, version 3 to 4">
  <template data-before>...old text...</template>
  <template data-after>...new text...</template>
</div>
```

Compares two texts line by line and shows the result as a table with old and new line numbers. Added and removed lines are marked with `+` and `-`, a background colour, `ins` and `del`, and the words "Added" or "Removed" for screen readers, so the meaning never rests on colour alone. Unchanged stretches longer than `data-context` lines on each side collapse into a count. The caption gives the totals. `data-before` and `data-after` can also name elements elsewhere in the page, such as `data-before="#v3"`. `Strand.diff.lines(a, b)` returns the comparison of two arrays of lines.

## Virtual list

```html
<div class="st-vlist" id="log" aria-label="Full history" style="--vlist-h:420px"></div>
<script>
  Strand.vlist(document.getElementById('log'), {
    count: 5000, row: 48,
    render: function (i) { return '<b>Event ' + (i + 1) + '</b>'; }
  });
</script>
```

Only the rows in view (and a few either side) exist in the page, so a list of thousands stays fast. Each row says its place in the list (`aria-setsize`, `aria-posinset`). Rows have a fixed height, `row`; make it tall enough for the content to wrap on narrow screens (the Orbit audit log uses 128px below 640px wide). The list can be scrolled with the keyboard once it has focus. `render` returns HTML, so escape any text that comes from users. Put a short message inside the list for visitors without JavaScript; it is replaced once the list draws. `.st-vlist-meta` pushes a detail, such as a date, to the end of a row.

Use it only for very long lists. The browser's find-in-page cannot see rows that are not drawn, so offer a search or filter too. `.refresh(count)` redraws with a new count; `.scrollTo(i)` jumps to a row; `st:range` reports which rows are drawn.
