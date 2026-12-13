Account building blocks usable on any product.

- Password reveal: any button with `data-st-reveal="#input"` toggles the field type and label. Strength meter: `data-st-strength="#meter"` on the input drives a four-segment `st-strength` and its label.
- `st-otp[data-len]` builds a one-time-code field: auto-advance, backspace, arrows, paste distribution, `autocomplete="one-time-code"`. Emits `st:otp` when complete.
- `st-auth` is a split layout (brand panel and form) that collapses to one column under 860px. `st-divider-text` separates alternative methods.
- Use real server-side validation and rate limits in production; these are front-end behaviours only.
