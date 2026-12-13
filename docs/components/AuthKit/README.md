Account building blocks usable on any product.

- Password reveal: any button with `data-st-reveal="#input"` toggles the field type and label. To put the button inside the field, wrap both in `st-input-wrap`, input first: `<span class="st-input-wrap"><input id="pw" class="st-input" type="password"><button type="button" class="st-btn st-btn--icon st-btn--ghost" data-st-reveal="#pw" aria-pressed="false" aria-label="Show password"><i data-icon="eye"></i></button></span>`. The field keeps its full width and the text stops short of the button. Strength meter: `data-st-strength="#meter"` on the input drives a four-segment `st-strength` and its label.
- `st-otp[data-len]` builds a one-time-code field: auto-advance, backspace, arrows, paste distribution, `autocomplete="one-time-code"`. Emits `st:otp` when complete.
- `st-auth` is a split layout (brand panel and form) that collapses to one column under 860px. `st-divider-text` separates alternative methods.
- Use real server-side validation and rate limits in production; these are front-end behaviours only.
