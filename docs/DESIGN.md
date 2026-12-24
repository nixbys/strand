# Strand design guide

Strand is a quiet, precise design system for product UI and marketing pages: near-white and near-black surfaces, hairline borders, one loud red, and a faint web of concentric rings as its only decoration. It has no logo; set the name "Strand" in `display-lg` or `h3`, weight 600, `ink`.

## Content fundamentals

- Write in sentence case. Buttons start with a verb: "Run checks", "Create project", never "Submit" or "OK".
- Address the reader as "you". Describe the system as "we" only in help text. No exclamation marks, no emoji.
- Say what to do in errors: "Enter a valid email address.", not "Invalid input."
- Keep headlines short. One phrase in a hero headline may be set in `display-serif`: "Interfaces, *quietly* made."
- Eyebrows and card kickers are uppercase mono: "FOUR LAYERS". Never put them on buttons.
- Numbers are tabular. Use the `code` style for any figure that lines up in a column.
- Dates: "Today" and "Yesterday", then "Dec 9", adding the year only when it is not the current one ("Dec 9, 2025"). One format per product.
- An empty value is a muted em dash (`st-empty-cell`, hidden from screen readers) with screen-reader text that says what is missing ("Not included", "Not joined yet"), never a hyphen or a bare "No".
- A status keeps one tone everywhere: done, paid or active is `success`; waiting, pending or at risk is `warning`; failed, late or suspended is `danger`; new or open is `info`; closed, refunded or archived is a plain badge.

## Visual foundations

**Color.** Set the page on `canvas` and app shells on `canvas-subtle`. Cards, tables and inputs sit on `surface`; menus, modals, popovers and toasts sit on `surface-raised`. Body text is `ink`, secondary text `ink-muted`, placeholders and captions `ink-subtle`. `accent` is the only loud color: one primary button per view, the active tab indicator, the switch-on state, chart emphasis. Text on an accent fill is `on-accent`, never literal white. Accent-colored text and links use `accent-ink`. Status is `success`, `warning`, `danger`, `info`, each with a `-soft` background, and always carries a word or icon. Categorical color (chart series, tags, collaborator cursors, product tiles) uses `hue-1` to `hue-6` in order, with icon or label in `canvas`.

**Type.** Instrument Sans for all UI and headlines, Instrument Serif italic for a single accent phrase, JetBrains Mono for kickers, code and numbers. Product pages open with `h1` (36px) and use `body` (14px) for everything else; marketing pages open with `display-xl` (72px, -0.04em) and set copy in `body-md` or `body-lg`. Labels, tabs and button text are `label`. Headlines track tight; mono kickers track wide.

**Space and shape.** Everything sits on a 4px grid (`space-1` to `space-24`). Controls are `radius-md` (8px), cards `radius-lg` (12px), modals and flyouts `radius-xl` (16px), pricing and hero panels `radius-2xl`. Marketing CTAs, badges, avatars and switches are `radius-pill`. Product UI never uses pills for buttons.

**Borders and shadows.** Cards and panels are defined by a 1px `line` hairline, not by shadow. Pictures and artwork sit in a frame that clips them to its corners, and the hairline is drawn over the picture, so artwork never runs over the edge; on hover the picture moves inside the frame, the frame stays still. Form control edges use `line-control` (3:1 contrast). Shadows are soft and low: `shadow-xs` on controls, `shadow-sm` on hovered cards, `shadow-md` on menus and popovers, `shadow-lg` on modals, flyouts, toasts and the command palette. `glow-accent` is a 4px halo reserved for the focused or hovered primary CTA and the featured pricing card. In dark theme, rely on `line` and `surface-raised` instead of blur.

**The web motif.** The one decorative device is concentric rings and thin spokes in `line`, masked to fade from a point near the top right (`st-web`). Use it behind heroes and the cover only, never behind forms or tables, and hide it from assistive tech. No gradients, no illustrations, no colored left borders on cards.

**Layout.** Product UI is a 232px sidebar (60px collapsed), a 56px top bar and a scrolling content column with 24px padding. Marketing pages use a 56px nav, a hero with 88px top padding, then sections on alternating `canvas` and `canvas-subtle` with 56px vertical padding.

**Motion.** Hover and press changes take 120ms; menus, tooltips and popovers 140 to 200ms; flyouts 260ms; all on `cubic-bezier(.2,.7,.2,1)`. Items enter by 4 to 8px of translation plus a fade, never a scale-up from nothing. Respect `prefers-reduced-motion`: durations collapse to near zero.

**Focus.** Every interactive element shows a solid focus ring: a 2px gap in `canvas`, then a 2px `focus` ring. It is visible on every surface and on `accent` fills. Never remove it.

## Iconography

Icons are inline SVG on a 24px grid, drawn with a 1.75 stroke, round caps and joins, `currentColor`, no fills. Render them at 16px (inline with text), 20px (cards, nav) or 24px (empty states) with `<i data-icon="name"></i>`; the bundle swaps in the SVG. The set in `Strand.icons` covers search, plus, check, x, chevrons, arrows, bell, user, sliders, moon, sun, copy, download, trash, filter, calendar, shield, graph, home, file, command, info, alert, check-circle, alert-circle, eye, layers, lock, globe, key, more, sidebar, logout, list and chart. Icon-only buttons always have an `aria-label`. Never use emoji as icons.

## Using the system

Load `tokens.css`, then `components/bundle.css`, then `components/bundle.js`. Add `class="st-stage"` to the page body for default text and background, and set `data-theme="light"` or `"dark"` on `<html>`. Components are plain HTML with `st-` classes and `data-st-*` hooks; the script wires behavior by event delegation and exposes `window.Strand` (`toast`, `open`, `close`, `setTheme`, `line`, `bar`, `radar`, `progress`, `validate`, `init`). Call `Strand.init()` after inserting new markup. Behaviors and keyboard rules are in the Interaction section.

## Interaction

How the components behave and talk to each other. Every behavior works from the keyboard.

### Keyboard

- **Cmd/Ctrl + K** opens the command palette; Up/Down move, Enter runs, Escape closes.
- **Tabs:** Left/Right move and activate, Home/End jump. **Menu:** Up/Down move, Enter chooses, Escape closes and returns focus to the trigger.
- **Select and combobox:** Up/Down, Home/End, Enter or Space choose, Escape closes, typing filters.
- **Calendar:** arrow keys move by day and week, PageUp/PageDown change month, Enter selects.
- **Dialogs:** focus is trapped, Escape closes, focus returns to the opener.
- **Mega menu:** Enter toggles, Escape closes and returns focus to the trigger.

### Events

Components emit bubbling events you can listen for on the document or the host element:

- `st:change` `{value, label?}`: select, calendar, tabs, segmented control.
- `st:select` `{value | rows}`: menu item chosen, table selection changed.
- `st:row` `{row}`: a table row was clicked (not its checkbox or buttons).
- `st:valid`: a `form[data-st-validate]` passed validation.
- `st:command` `{action}`: any command-palette action ran.
- `st:theme` `{theme}`, `st:axis` `{axis, value, series}`, `st:copy` `{text}`.

### Patterns that combine components

- **Row to flyout to toast:** clicking a table row opens a flyout with that row's detail; its primary action updates the row, closes the flyout and raises a success toast.
- **Select, then confirm:** bulk-selecting rows reveals a bulk bar; its destructive button opens a confirm modal; confirming removes the rows and raises a toast.
- **Form to toast:** validate on submit, focus the first error, re-check as the user types, and confirm success with a toast, not a page change.
- **Command to view:** command-palette actions prefixed `view:` are for the page to handle; `theme:` and `toast:` and `open:` are built in.
- **Popover inside a modal:** put the popover element inside the dialog. A modal makes the rest of the page inert, including popovers outside it.

### States

Every control defines default, hover, focus-visible, active (1px press), disabled (50% opacity, no pointer events), and where relevant loading (`aria-busy`), invalid (`aria-invalid`), selected (`aria-selected`, `aria-pressed`, `aria-current`) and checked. State is exposed in ARIA attributes first; styles follow the attributes.

## Layout consistency

Every component follows the rules in `LAYOUT.md` (no spill, no overlap, badges beside icons, grouped state, reserved space). `tests/layout-check.py` enforces them across pages and widths. Components added for this: `IconBadge`, `ListGroup`; the donut centre label is covered in `DataViz` with narrow-container cases.

## Page patterns

- **Heroes.** A hero that stands alone on the page is centred, including one with a single search field. Left-align it only when it shares the row with other content (a contact card, an article outline, a cart) or starts a form flow.
- **Form actions** start-align under the last field, primary first (`st-form-actions`). Only an auth card stretches them to full width.
- **Header actions.** The create action in a page header (New, Upload, Invite) is the primary button. A search box that narrows a list on the page is labelled Filter; Search is for finding across the site.
- **Icon tiles** use the tinted accent (`--accent-soft` with `--accent-ink`). Solid hues only when the colour itself labels a category that recurs elsewhere.
- **Cards that are one link** make the whole card the link and show it on hover and focus; the title is not permanently underlined.
- **Interruption cards** (`st-interrupt`) use the inverse surface: a pause, not an error, so not the accent or danger colour.

## Design lineage

Strand is an original system. It borrows ideas, not assets or code, from five places. None of these brands' logos, wordmarks or proprietary components appear here.

| Source | What Strand takes |
| --- | --- |
| Laravel's site and docs | A near-black and white base with one confident red; very large, tightly tracked headlines; uppercase mono kickers; hairline-bordered code blocks with a copy button. |
| Flux (Livewire UI kit, pro tier) | The breadth of the component set (command palette, calendar, combobox, table, flyout, toast, accordion, tabs, switch, slider), zinc-style neutrals, 8px controls and low shadows. Built from its public look and component list, not from its code. |
| Figma | Pill-shaped marketing CTAs, small bright pops of categorical color, segmented controls, and named collaborator cursors. |
| Adobe (Spectrum and the web apps) | Fluidity: separate layout and component spacing, press and hover micro-motion that is used sparingly, motion that respects reduced-motion, responsive app frames (top bar, collapsible rail, content, properties panel), tool rails and property sliders, and a mega menu of colored product tiles with a double-ring focus treatment. Taken from Spectrum's public guidance; no Adobe assets or code. |
| The Spidergraph project (visual cues only) | The concentric-ring web motif, uppercase mono kickers, radar chart for readiness scores, and compact layer chips. This is a source of visual ideas; Strand is not a redesign of that project. |

Where they disagree, the rule is: Laravel decides marketing tone, Flux decides product density, and accessibility decides color.


## Fluid, site-agnostic use

Strand is not tied to one kind of site. Pick the pieces you need:

- **Marketing and brand sites:** `Hero`, `Content` (prose, FAQ, quote, article cards), `Commerce`, `Cards` pricing, footer, `Motion` reveals.
- **Blogs and docs:** `Content` with `st-prose`, `st-toc`, `st-byline`.
- **Shops:** `Commerce` product cards, swatches, quantity and cart lines.
- **Social and community:** `Feed`, `Chat`, notifications via `st-list-item`.
- **Apps, dashboards and admin:** `Shell`, `Admin`, `Table`, `Forms`, `Overlays`, `DataViz`.
- **Creative tools:** `Workspace`.

Rules that keep it fluid: lay out with `st-container`, `st-auto`, `st-with-aside` and `st-cq` rather than device breakpoints; size type with the `--fs-*` clamp tokens; keep gutters on `--gutter` and section spacing on `--section`; use `--dur-*` and `--ease-*` for every transition; make every interactive control reachable by keyboard; and test at 375, 820 and 1280px in both themes.

## v3: agnostic by design

Strand now covers the component families that most kinds of site need, not one genre: Kanban, FullCalendar, Messenger, Mail, Forum, Gantt, Files, DataViz, AdminKit (tabbed dashboards, widget toggles), Player (chapters, speed, quality, captions, theater, PiP, keyboard), AuthKit (OTP, strength meter, reveal), Gallery (lightbox) and Hotkeys (cheat sheet on `?`, sequences like `g h`, Ctrl/Cmd+K).

**Modular loading.** Load `dist/strand.core.min.*` (about 23 KB gzipped, JS and CSS together) plus only the modules a page uses. `dist/strand.all.min.*` is everything (about 44 KB gzipped). `node dist/strand-build.mjs --list` shows modules; `node dist/strand-build.mjs --out mine mail kanban` writes a custom bundle. `dist/modules.json` is the manifest.

**Hotkeys.** Single-key shortcuts never fire while typing and can be switched off (WCAG 2.1.4). OS-level combos such as Win+S cannot be captured by a web page; `/`, `?`, `g` sequences and Ctrl/Cmd+K are the web conventions.

**Honest limits.** The editor, player, mail and calendar are reference-grade, not full products. Tested in Chromium only; no screen-reader audit, RTL or framework wrappers yet.


## Motion and badges
- `strand.motion` module: bell ring until clicked, count bump, row removal, stagger, shake on invalid, press feedback. See `components/Motion/README.md` and `MOTION.md`.
- Count badges centre the digit ink (cap-height trimmed), not the line box. Verified within 0.4 px on Chromium, Firefox and WebKit.
- `@keyframes st-pop` (menu/dialog fade-in) was previously overridden by the like-button bounce; the bounce is now `st-bump`.


## Theme presets and mixing
Settings > Appearance offers 8 curated presets plus free mixing (accent, secondary accent, surface tint, radius), all contrast-checked. See `components/Theme/README.md`.

## Privacy tools and hardened browsers

Some visitors run Tor Browser, Firefox with "resist fingerprinting", Brave shields, iOS Lockdown Mode, script blockers or strict cookie settings. Strand is built so those visitors get a working site, not a lockout.

**What changes for them**

| Protection | Effect on Strand | What Strand does |
|---|---|---|
| Fonts blocked (Tor "Safest", Lockdown Mode, `use_document_fonts=0`) | Instrument and JetBrains Mono do not load | Falls back to metric-matched system fonts (`Instrument Sans Fallback` and the others), so text keeps its size and nothing jumps |
| Fingerprinting resistance | No `prefers-reduced-motion` or colour-scheme signal; canvas reads blanked or randomised | Site-level **Reduce motion** switch (`[data-st-motion-toggle]`, `Strand.reduceMotion(true)`); "theme from image" detects altered canvas data and asks for a colour instead |
| Storage blocked | Settings (theme, shortcuts, motion) are not remembered | Every storage call is wrapped; settings still apply for the visit |
| JavaScript off (Tor "Safest", NoScript) | `<i data-icon>` placeholders and JS-built widgets do not render | Write icons as inline SVG (the demo does this at build time); give script-built widgets a `<noscript>` notice or a plain fallback and `data-st-js` on the host (see Feedback). Text, links and forms keep working |
| WebGL, WebAssembly, JIT off (Lockdown Mode) | None: Strand uses none of them | - |

**Rules for sites built with Strand**

1. Detect capabilities, not tools. Check whether the feature you need works (for example, read back a canvas pixel you drew) rather than guessing the browser or extension.
2. Degrade one feature, never the page. If something is missing, explain that feature and offer another way; keep the rest of the site usable. Strand's "can't load" notice does this for widgets (see `docs/components/Feedback/README.md`).
3. Do not block visitors for their privacy settings: no ad-blocker walls, bait elements, fingerprinting scripts, third-party "detector" services or IP blocklists for Tor. Legal gates (age or region rules a site must follow) are the exception, and they say plainly why.
4. Make no third-party requests. Fonts, icons and scripts are self-hosted, so blockers have nothing to break.

Error pages (`templates/errors/`) follow the same rule as the "can't load" notice: say what happened, why, and what the visitor can do, in plain words and without technical details. They need no JavaScript and no inline styles, so they work in every browser setting.

Strand also follows the display preferences people set for comfort or need: Windows contrast themes (`forced-colors`), more contrast, reduced transparency, reduced motion and print. The rules are in `src/core/prefs.css` and `tests/modes-check.py` checks them.

`tests/hardened-check.py` runs the demo in Firefox with fingerprinting resistance, page fonts blocked and storage blocked, and fails if, with JavaScript off, an icon is blank or an empty box has no notice.
