The responsive application frame, used for dashboards, admin panels and social apps.

- `st-app` is a two-column grid (`--side-w`, default 248px): `st-side` plus `st-app-main`. From 744 to 1199px (tablets) the sidebar is a 64px icon rail: labels stay for screen readers and counts show as dots. Below 744px it becomes an off-canvas drawer; a `[data-st-drawer]` button toggles `data-drawer="open"`, and the `st-scrim`, Escape or choosing a link closes it.
- `st-topbar` is sticky, 56px, blurred `canvas` over a `line` hairline; put the drawer button first, search in the middle, actions last.
- `st-page` pads with `--gutter` and caps at 1280px; `st-page-head` wraps title and actions.
- Under 640px use `st-bottomnav` (max five items, with `aria-current="page"`) and add `st-has-bottomnav` to the page.
- Keep the active item in `surface` with a `line` border, never a colored side bar.
