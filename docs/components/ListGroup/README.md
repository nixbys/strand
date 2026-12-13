Grouped list for items that share a state, such as unread notifications.

- Markup: `h2.st-list-label` as the section label, then `div.st-list-group` containing `a.st-list-item[data-unread="true"]` rows. Read items go in a plain `div.st-list` under an "Earlier" label.
- Why a group: one tinted block with hairline dividers reads as a single "new" set. Tinting each row separately looks like a stack of unrelated cards.
- Behaviour to implement in the page: "Mark all read" moves the rows into the earlier list and hides the group; an "Unread" tab re-renders the unread rows inside a `st-list-group`.
- Tokens: tint is `--accent-soft`, dividers are 14% of `--accent`, so it follows the theme picker in light and dark.
- Keep the label as a real heading (`h2`) so screen reader users can jump between New and Earlier.
