# Navigation

Navbar, sidebar, breadcrumbs and pagination.

**The consumer provides** a labelled landmark for each (`nav aria-label`), `aria-current="page"` on the active link, and real `href`s.

- Navbar: brand left, links, then utilities (theme toggle, avatar) right. The active link is `ink`; others are `ink-muted`.
- Sidebar: 232px wide; `data-st-collapse` on any button inside folds it to a 60px icon rail. Every icon-only item needs a tooltip or label when collapsed.
- Breadcrumbs: the last item is the current page and is not a link.
- Pagination: show first, last, current and its neighbours; the rest collapse to an ellipsis.
