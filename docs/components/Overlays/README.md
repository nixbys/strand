# Overlays

Modal, flyout, tooltip and popover.

**The consumer provides** `dialog.st-modal` or `dialog.st-flyout` with an `aria-labelledby` heading, a header, body and footer, and openers with `data-st-open="#id"`. Anything with `data-st-close` closes its dialog. Dialogs use the native top layer: focus is trapped, Escape closes, and focus returns to the opener.

- Modal: one decision, one question. The destructive button is last and `danger`; Cancel comes before it.
- Flyout: detail for a row or item; it slides from the right and does not block the page behind it from being read.
- Tooltip (`data-tip`): a few words, never essential information, never on disabled controls.
- Popover (`popovertarget`): small interactive content anchored to its trigger. Do not put forms with more than two fields in one.
