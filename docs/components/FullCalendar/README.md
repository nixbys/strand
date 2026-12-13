`Strand.fullCal(host, {events, view, date})` renders a month grid, a week time grid and an agenda list. Events are `{id, title, date: "YYYY-MM-DD", start: "HH:MM", end, color: 1-6}`.

- Instance methods: `stAdd(event)`, `stRemove(id)`, `stEvents()`, `stGo("YYYY-MM-DD")`.
- Events: `st:cal-day` (empty day or hour slot clicked, detail `{date, time}`) and `st:cal-event` (detail `{event}`).
- Small screens collapse event chips to dots in the month view; agenda stacks.
- Use for scheduling, bookings, editorial calendars, shifts, or release plans.
