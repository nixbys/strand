Account building blocks usable on any product.

- Phones: below 860 px the side panel hides; put an `st-auth-brand` link at the top of `st-auth-card` to keep the brand visible there.
- Password reveal: any button with `data-st-password="#input"` toggles the field type and label. To put the button inside the field, wrap both in `st-input-wrap`, input first: `<span class="st-input-wrap"><input id="pw" class="st-input" type="password"><button type="button" class="st-btn st-btn--icon st-btn--ghost" data-st-password="#pw" aria-pressed="false" aria-label="Show password"><i data-icon="eye"></i></button></span>`. The field keeps its full width and the text stops short of the button. The older `data-st-reveal="#input"` still works until 1.0. Strength meter: `data-st-strength="#meter"` on the input drives a four-segment `st-strength` and its label.
- `st-otp[data-len]` builds a one-time-code field: auto-advance, backspace, arrows, paste distribution, `autocomplete="one-time-code"`. Emits `st:otp` when complete.
- `st-auth` is a split layout (brand panel and form) that collapses to one column under 860px. `st-divider-text` separates alternative methods.
- Use real server-side validation and rate limits in production; these are front-end behaviours only.

## Lock screen

```html
<main class="st-lock"><div class="st-lock-card">
  <span class="st-avatar st-avatar--lg">AO</span>
  <h1 class="st-h3">Your session is locked</h1>
  <form data-st-validate novalidate>...password and Unlock...</form>
  <a href="/login">Not you? Sign in as someone else</a>
</div></main>
```

For a session paused after inactivity: the person is known, so ask only for the password. Always offer a way to sign in as someone else.
