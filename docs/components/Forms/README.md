Form building blocks beyond single inputs. `st-fieldset` is an auto-fit grid (use `st-field--full` to span). `st-steps` shows progress with `done` and `aria-current="step"`. `st-tags` is a token input (Enter or comma adds, Backspace removes). `st-drop` is a keyboard-operable dropzone with a `st-files` list after it; it emits `st:files`. `st-setting` rows pair a label with a switch. `st-empty` is the standard empty state: icon tile, one-line title, one sentence, one action. Validation uses `data-st-validate`.

## Error summary

Add `<div class="st-error-summary" hidden></div>` at the top of a `data-st-validate` form (or point to one elsewhere with `data-st-error-summary="#id"`). When a submit fails, it lists every problem as a link to its field, takes focus so screen readers announce it, and each link moves focus to its field. It updates as fields are fixed and hides when none are left. The title defaults to "There is a problem"; set `data-title` to change it.

## Pattern and hint

Core validation checks `pattern` and uses the field's `data-error` as the message. Hints stay connected: the error is added to the field's `aria-describedby` next to the hint, and removed again once fixed.

## Ranges and custom errors

Core validation also reports `min` and `max` (with `data-error` as the message, or "Enter a later ..." / "Enter an earlier ...") and any message set with `setCustomValidity()`, such as the file size check in [Pickers](../Pickers/README.md).
