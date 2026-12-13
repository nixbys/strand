# DatePicker

A single-date month calendar.

**The consumer provides** a host element with `data-st-cal`, an optional `data-value="YYYY-MM-DD"`, and `data-st-cal-for="#input"` to write the formatted date into an input. It emits `st:change` with `{value}` as an ISO date.

- Today has a `line-control` ring; the selected day fills `accent`.
- Days from adjacent months are shown in `ink-subtle` and still selectable.
- Place it in a Popover when it opens from an input; render it inline when the date is the main task.
