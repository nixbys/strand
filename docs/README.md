# Strand documentation

Start with the design guide, then the component you need. Every page here is versioned with the code: the docs at a release tag match that release.

## Start here
- [Design guide](DESIGN.md): voice, colour, type, spacing, interaction, privacy tools and display preferences
- [Using Strand with a framework](FRAMEWORKS.md): Laravel, React, Vue, Angular, and the `Strand.init()` rule
- [Starter page](../templates/starter.html): a blank page with the right load order
- [Error pages](../templates/errors/): 400, 401, 403, 404, 410, 429, 500, 503 and offline, each saying what happened, why and what to do
- [Email templates](../templates/email/): confirm an email, reset a password, a receipt and a notification, in HTML and plain text
- [Recipes](RECIPES.md): short how-tos for common jobs
- [Deployment](DEPLOYMENT.md): headers, caching and hosting

## Components
Each folder has a README with markup, options and accessibility notes.

[Accordion](components/Accordion/README.md) · [Admin](components/Admin/README.md) · [AdminKit](components/AdminKit/README.md) · [AuthKit](components/AuthKit/README.md) · [Badges](components/Badges/README.md) · [Button](components/Button/README.md) · [Cards](components/Cards/README.md) · [Carousel](components/Carousel/README.md) · [Chat](components/Chat/README.md) · [Choice](components/Choice/README.md) · [CodeBlock](components/CodeBlock/README.md) · [CommandPalette](components/CommandPalette/README.md) · [Consent](components/Consent/README.md) · [Controls](components/Controls/README.md) · [Commerce](components/Commerce/README.md) · [Content](components/Content/README.md) · [Data](components/Data/README.md) · [DataViz](components/DataViz/README.md) · [DatePicker](components/DatePicker/README.md) · [Feed](components/Feed/README.md) · [Feedback](components/Feedback/README.md) · [Files](components/Files/README.md) · [Forms](components/Forms/README.md) · [Forum](components/Forum/README.md) · [FullCalendar](components/FullCalendar/README.md) · [Gallery](components/Gallery/README.md) · [Gantt](components/Gantt/README.md) · [Hero](components/Hero/README.md) · [Hotkeys](components/Hotkeys/README.md) · [IconBadge](components/IconBadge/README.md) · [Inputs](components/Inputs/README.md) · [Kanban](components/Kanban/README.md) · [Layout](components/Layout/README.md) · [ListGroup](components/ListGroup/README.md) · [Mail](components/Mail/README.md) · [MegaMenu](components/MegaMenu/README.md) · [Menu](components/Menu/README.md) · [Messenger](components/Messenger/README.md) · [Motion](components/Motion/README.md) · [Nav](components/Nav/README.md) · [Navigation](components/Navigation/README.md) · [Overlays](components/Overlays/README.md) · [Pickers](components/Pickers/README.md) · [Player](components/Player/README.md) · [Playground](components/Playground/README.md) · [Qr](components/Qr/README.md) · [Select](components/Select/README.md) · [Service](components/Service/README.md) · [Shell](components/Shell/README.md) · [Table](components/Table/README.md) · [Tabs](components/Tabs/README.md) · [Theme](components/Theme/README.md) · [Tour](components/Tour/README.md) · [Video](components/Video/README.md) · [Workspace](components/Workspace/README.md)

## Rules and checks
- [Layout rules](LAYOUT.md), including screen sizes and right-to-left
- [Alignment rules](ALIGNMENT.md)
- [Motion map](MOTION.md)

Every check below runs in CI on each push. Each one takes a folder of HTML pages (`orbit/site`), except the first three, which test the demo's behaviour directly.

| Check | What fails it |
|---|---|
| `itest.py`, `itest2.py` | A demo interaction that stops working (menus, forms, tabs, kanban, player and more) |
| `regress.py` | A fixed bug that comes back; each check loads `dist/strand.all` into a small page |
| `ttheme.py` | The theme module in Chromium, Firefox or WebKit |
| `motion-check.py`, `motion-map-check.py` | Animations that do not run as docs/MOTION.md describes, in all three engines |
| `site-check.py` | Broken links, assets or anchors, duplicate ids, a missing title, not exactly one h1, an attribute given twice, an app sidebar without exactly one current item, "1" with a plural noun, a count badge showing 0 |
| `layout-check.py` | Content that spills, clips or overlaps from 320 to 1280 px; `--text-spacing` for WCAG 1.4.12, `--dir rtl` for right-to-left |
| `align-check.py`, `icon-align-check.py` | Rows and icons out of line, and avatars or icons off the first line of the text beside them |
| `mobile-check.py` | At 320 and 390 px on a touch screen: zoom allowed, no sideways scroll, touch targets, text at least 11px (SVG text measured at its drawn size), fields at 16px, bars that cover too much |
| `box-check.py` | A child or artwork that paints over a rounded corner or over its frame's border, a table column that is empty in every row (every tab opened) |
| `open-check.py` | Everything that opens on a click (menus and submenus, popovers, dialogs, dropdowns, tooltips): squashed icons, small targets, clipped or overlapping text, rows whose text starts out of line, surfaces that open off screen |
| `a11y-check.py` | axe WCAG 2.2 AA violations, runtime errors, focus that cannot be seen |
| `hardened-check.py` | Breakage in a hardened browser: fingerprinting resistance, fonts or storage blocked |
| `cls-check.py` | Layout shift over 0.1 while a slow phone loads the page |
| `modes-check.py` | Contrast themes, more contrast, reduced transparency or print that do not apply; a large light block in the dark theme; a tour backdrop that lightens the page |
| `csp-check.py` | Anything a strict Content Security Policy blocks, in Chromium and Firefox |
| `scroll-check.py` | Content drawn over the sticky bars, a menu that leaves its button, fixed layers that cover each other on a phone (toasts, + button, bottom bar), long tasks while scrolling |
| `rtl-check.py` | A box, arrow or arrow key that does not mirror under `dir="rtl"` |
| `perf-check.py` | A page that misses a Core Web Vitals "good" threshold on a mid-range phone over slow 4G |

`tools/check-size.mjs` holds the gzip size budgets. `tools/reference.mjs` also fails on markup the docs say not to use (a `<br>` after a callout title, `text-align: right` in a table cell).

For manual reviews, `python tests/audit-sheets.py <group> <width> <light|dark>` shoots every part of one group (cards, forms, navigation...) across the demo at one width and scheme, and writes a contact sheet to compare them side by side. It is not part of CI.

## Versions
- [Compatibility policy](COMPATIBILITY.md): what the public interface is and how it changes between versions
- [Changelog](../CHANGELOG.md)

## Audits and status
- [Testing on real devices](DEVICE-TESTING.md): phones and screen readers, the checks emulation cannot do
- [Performance audit](audits/performance.md), 2026-12
- [Polish and cross-platform audit](audits/polish.md), 2026-12
- [Open items](OPEN-ITEMS.md): what is planned, parked, or not yet verified
