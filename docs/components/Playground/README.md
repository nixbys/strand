# Playground

A working mini-app that wires every component together, so you can feel how they interact. It is a demo, not a template to copy whole. It adds no names of its own: each class and call it uses is listed on that component's page (Data, Overlays, Pickers, DataViz and the rest).

Try these paths:

- Press `Ctrl K` (or `Cmd K`), type "projects", press Enter: the command palette drives view switching, theme and dialogs.
- Open **Projects**, sort a column, filter, tick rows: the bulk bar appears; Delete opens a confirm Modal, and confirming removes rows, updates the sidebar count and raises a Toast.
- Click a row: a Flyout shows that project; **Mark resolved** updates the table and raises a Toast.
- **New project**: submit empty to see validation; pick a layer in the Select and a due date in the Calendar Popover; creating adds a row.
- Hover or focus a radar point on Overview; toggle the theme from the top bar; collapse the sidebar.
- Everything is keyboard reachable; focus returns to the opener when a dialog closes.
