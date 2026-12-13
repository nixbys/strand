Board with columns and cards. Markup: `.st-kanban > .st-kcol[data-col] > .st-kcol-head + .st-kcol-body > .st-kcard[data-id]` and a `.st-kadd` button per column. Behaviour attaches automatically.

- Drag with mouse or pen, or long-press on touch. A ghost follows the pointer and a drop marker shows the insertion point. The board autoscrolls at its edges.
- Keyboard: focus a card, Alt + Left/Right moves between columns, Alt + Up/Down reorders. A polite live region announces the move.
- `st:move` detail `{id, from, to, index}`; `st:kadd` detail `{col, title, id}`. Counts update automatically.
- Use for tasks, deals, hiring, orders, content pipelines or any staged workflow. Card contents are free-form.
