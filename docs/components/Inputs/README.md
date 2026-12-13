# Inputs

Text input, password, text area and the field wrapper (label, help, error).

**The consumer provides** a visible `<label for>` for every control, `autocomplete` where it applies, and `required` / `minlength` / `type="email"` for validation. Put `data-st-validate novalidate` on the form: errors appear under the field with an icon and message, focus moves to the first invalid field, and fields re-check as the user types.

- Control edges use `line-control` (3:1); decorative hairlines never replace it.
- Placeholder text is `ink-subtle` and is a hint, never the label.
- Errors say what to do ("Enter a valid email address."), never just "Invalid".
- Leading icons are `ink-subtle` and decorative; the label carries the meaning.
