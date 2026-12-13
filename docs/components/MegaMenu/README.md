# MegaMenu

A full-width panel of product tiles under a nav trigger.

**The consumer provides** a `button[data-st-mega][aria-controls][aria-expanded]` and a `.st-mega` panel with that id, `hidden` by default. Click or Enter toggles it; Escape or an outside click closes it and returns focus to the trigger.

- Each tile is a colored square (`hue-1..6`, icon in `canvas`) plus a bold name and a one-line description. Keep names to two words.
- Up to six tiles in three columns, plus one feature panel on the right.
- Only the first-level nav uses a mega menu; deeper levels use a normal Menu.
