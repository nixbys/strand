The social feed pattern: a vertical stream of self-contained posts with fast, forgiving interaction.

- `st-composer` is a pill textarea that auto-grows; the Post button enables only with text and emits `st:post {text}`. The page inserts the new post at the top with `st-enter`.
- `st-post` is `surface` with a `line` hairline and `shadow-xs`; header (avatar, name, meta, menu), body at 15px, optional `st-art` media, stats row, three-column action bar, then comments.
- Like toggles `aria-pressed` with a spring pop; hover (after 380ms), long-press or Arrow Up on the button opens `st-reactions`, and Arrow keys move between them. The like count updates and `st:react` fires.
- Comments append to `[data-st-thread]` with `st-enter`, increment `[data-st-ccount]` and emit `st:comment`.
- `st-stories` scroll-snaps horizontally; `st-presence` adds the online dot; `st-list-item` and `data-unread` style notification and contact rows; `st-chatdock` holds `st-chatwin` message windows on wide screens.
