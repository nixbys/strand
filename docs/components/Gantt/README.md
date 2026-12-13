Pure CSS timeline. Each row sets `--cols`; each bar sets `--s` (start column), `--l` (length in columns), `--p` (progress) and `--c` (colour). Label column is sticky so it scrolls horizontally on phones.

- `.st-today` draws the current-position marker via `--t` (column units).
- Bars are buttons: attach your own click handler for detail flyouts.
- Use for project plans, roadmaps, resource schedules and release trains.
