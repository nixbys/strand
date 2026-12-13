# Strand documentation

Start with the design guide, then the component you need. Every page here is versioned with the code: the docs at a release tag match that release.

## Start here
- [Design guide](DESIGN.md): voice, colour, type, spacing, interaction, privacy tools and display preferences
- [Using Strand with a framework](FRAMEWORKS.md): Laravel, React, Vue, Angular, and the `Strand.init()` rule
- [Starter page](../templates/starter.html): a blank page with the right load order
- [Error pages](../templates/errors/): 400, 401, 403, 404, 410, 429, 500, 503 and offline, each saying what happened, why and what to do

## Components
Each folder has a README with markup, options and accessibility notes.

[Accordion](components/Accordion/README.md) · [Admin](components/Admin/README.md) · [AdminKit](components/AdminKit/README.md) · [AuthKit](components/AuthKit/README.md) · [Badges](components/Badges/README.md) · [Button](components/Button/README.md) · [Cards](components/Cards/README.md) · [Chat](components/Chat/README.md) · [Choice](components/Choice/README.md) · [CodeBlock](components/CodeBlock/README.md) · [CommandPalette](components/CommandPalette/README.md) · [Commerce](components/Commerce/README.md) · [Content](components/Content/README.md) · [DataViz](components/DataViz/README.md) · [DatePicker](components/DatePicker/README.md) · [Feed](components/Feed/README.md) · [Feedback](components/Feedback/README.md) · [Files](components/Files/README.md) · [Forms](components/Forms/README.md) · [Forum](components/Forum/README.md) · [FullCalendar](components/FullCalendar/README.md) · [Gallery](components/Gallery/README.md) · [Gantt](components/Gantt/README.md) · [Hero](components/Hero/README.md) · [Hotkeys](components/Hotkeys/README.md) · [IconBadge](components/IconBadge/README.md) · [Inputs](components/Inputs/README.md) · [Kanban](components/Kanban/README.md) · [Layout](components/Layout/README.md) · [ListGroup](components/ListGroup/README.md) · [Mail](components/Mail/README.md) · [MegaMenu](components/MegaMenu/README.md) · [Menu](components/Menu/README.md) · [Messenger](components/Messenger/README.md) · [Motion](components/Motion/README.md) · [Navigation](components/Navigation/README.md) · [Overlays](components/Overlays/README.md) · [Player](components/Player/README.md) · [Playground](components/Playground/README.md) · [Select](components/Select/README.md) · [Shell](components/Shell/README.md) · [Table](components/Table/README.md) · [Tabs](components/Tabs/README.md) · [Theme](components/Theme/README.md) · [Workspace](components/Workspace/README.md)

## Rules and checks
- [Layout rules](LAYOUT.md), enforced by `tests/layout-check.py`
- [Alignment rules](ALIGNMENT.md), enforced by `tests/align-check.py` and `tests/icon-align-check.py`
- [Motion map](MOTION.md), enforced by `tests/motion-map-check.py`

## Audits and status
- [Performance audit](performance.md)
- [Polish and cross-platform audit](polish-audit.md)
- [Open items](OPEN-ITEMS.md): what is planned, parked, or not yet verified
- [Changelog](../CHANGELOG.md)
