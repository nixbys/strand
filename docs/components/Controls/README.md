# Controls

Smaller controls that many sites need now and then. Load `strand.controls` after core.

## Button group and toolbar

```html
<div class="st-btn-group" role="group" aria-label="Alignment">
  <button class="st-btn" data-st-toggle="one" aria-pressed="true">Left</button>
  <button class="st-btn" data-st-toggle="one" aria-pressed="false">Centre</button>
  <button class="st-btn" data-st-toggle="one" aria-pressed="false">Right</button>
</div>

<div class="st-toolbar" role="toolbar" aria-label="Formatting">
  <button class="st-btn st-btn--icon st-btn--ghost" data-st-toggle aria-pressed="false" aria-label="Bold"><i data-icon="bold"></i></button>
  <span class="st-toolbar-sep"></span>
  ...
</div>
```

`data-st-toggle` makes a button a toggle; `data-st-toggle="one"` makes it one of a set, like radio buttons. Both emit `st:change`. Any `role="toolbar"` is a single tab stop: arrow keys move between its controls (mirrored in right-to-left text), Home and End jump to the ends.

## Prefix and suffix

```html
<label class="st-label" for="price">Price, in dollars</label>
<div class="st-addon"><span class="st-addon-text" aria-hidden="true">$</span><input id="price" class="st-input" inputmode="decimal"><span class="st-addon-text" aria-hidden="true">per item</span></div>
```

Screen readers skip the prefix and suffix (`aria-hidden`), so put the unit in the label or hint as well.

## Number stepper

```html
<label class="st-label" for="guests">Guests</label>
<div class="st-stepper" data-min="1" data-max="12" data-step="1">
  <button aria-label="Decrease">&minus;</button><input id="guests" class="st-input" inputmode="numeric" value="2"><button aria-label="Increase">+</button>
</div>
```

The field can be typed into; values are kept between `data-min` and `data-max` and rounded to the step. Arrow Up and Down change it by one step. The buttons turn off at the limits. Emits `st:change`.

## Tree view

```html
<ul class="st-tree" role="tree" aria-label="Folders">
  <li role="treeitem" aria-expanded="true" aria-selected="false"><span class="st-tree-label">Projects</span>
    <ul role="group"><li role="treeitem" aria-selected="false"><span class="st-tree-label">Launch</span></li></ul>
  </li>
</ul>
```

Arrow Down and Up move through visible items; Right opens a folder or moves into it, Left closes it or moves to its parent (mirrored in right-to-left text); Home and End jump; Enter or Space selects. Emits `st:select` with the item's `data-value` or label.

## Context menu

```html
<div data-st-context="#file-menu" tabindex="0">...</div>
<div class="st-menu" id="file-menu" popover role="menu" aria-label="File actions">
  <button class="st-menu-item" role="menuitem">Rename</button>
</div>
```

Right-click, the Menu key or Shift+F10 opens the menu at the pointer (or at the element, from the keyboard); Escape closes it and focus returns. Shift+right-click keeps the browser's own menu. Items emit `st:select` like any `st-menu`. Always offer the same actions another way too: a context menu is hard to discover and does not exist on most touch screens.

## Countdown

```html
<time class="st-countdown" datetime="2027-03-01T09:00:00Z" data-st-countdown data-done="Sale ended"></time>
```

Shows days, hours, minutes and seconds. Screen readers get the time left as words, updated once a minute rather than every second. At zero it shows `data-done`, sets `data-ended` and emits `st:done`. Change the unit names with `data-labels="Days,Hours,Minutes,Seconds"`. `Strand.countdown(el)` starts one added later. Do not use a countdown to rush people into buying: show it only for a real deadline.

## Ribbon

```html
<div class="st-product">
  <div class="st-art">...</div>
  <span class="st-ribbon">Sale</span>
  ...
</div>
```

A short label that wraps around the edge of a card: it sticks out 6px past the edge, with a darker fold underneath. Put it on the card itself, not inside an image frame that clips (frames such as `.st-art` clip their artwork to the rounded corners). Strand makes the parent `position: relative` for you. Leave at least 6px between the card and the edge of the screen.

## Floating action button

```html
<button class="st-btn st-btn--primary st-fab" aria-label="New post"><i data-icon="plus"></i></button>
```

For the one main action on a screen, mostly on phones. It stays clear of the home indicator and of a bottom bar and is hidden in print. Add a text label for anything less obvious than "new".

## Input mask

```html
<label class="st-label" for="order">Order number (optional)</label>
<div class="st-help" id="order-hint">Starts with ORB, for example ORB-1234-5678</div>
<input id="order" class="st-input" data-st-mask="ORB-9999-9999" pattern="ORB-[0-9]{4}-[0-9]{4}" aria-describedby="order-hint"
       data-error="Enter the order number as it appears on your receipt, like ORB-1234-5678">
```

In the mask, `9` is a digit, `A` a letter (made upper case) and `*` either; anything else is added for you. Typing `12345678` gives `ORB-1234-5678`. Pasting works, deleting is never blocked, and a numbers-only mask brings up the number keyboard.

Use masks only for formats you control, such as your own order numbers. Not for names, phone numbers or addresses: these vary too much between countries. Always show the format in the hint, because the mask alone is not announced. `pattern` and `data-error` give the error message (core validation).

<!-- reference:start -->
## Reference

Everything this page uses, generated by `node tools/reference.mjs --write` (Notes are kept when it runs again).

| Name | Kind | Values | Notes |
|---|---|---|---|
| `st-addon` | class |  |  |
| `st-addon-text` | class |  |  |
| `st-art` | class |  |  |
| `st-btn` | class |  |  |
| `st-btn-group` | class |  |  |
| `st-countdown` | class |  |  |
| `st-fab` | class |  |  |
| `st-help` | class |  |  |
| `st-input` | class |  |  |
| `st-label` | class |  |  |
| `st-menu` | class |  |  |
| `st-menu-item` | class |  |  |
| `st-product` | class |  |  |
| `st-ribbon` | class |  |  |
| `st-stepper` | class |  |  |
| `st-toolbar` | class |  |  |
| `st-toolbar-sep` | class |  |  |
| `st-tree` | class |  |  |
| `st-tree-label` | class |  |  |
| `st-btn--ghost` | modifier |  |  |
| `st-btn--icon` | modifier |  |  |
| `st-btn--primary` | modifier |  |  |
| `data-st-context` | attribute | `#file-menu` |  |
| `data-st-countdown` | attribute |  |  |
| `data-st-mask` | attribute | `ORB-9999-9999` |  |
| `data-st-toggle` | attribute | `one` |  |
| `st:change` | event |  |  |
| `st:done` | event |  |  |
| `st:select` | event |  |  |
| `Strand.countdown` | JS |  |  |
<!-- reference:end -->
