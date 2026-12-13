# Choice

Checkbox, radio, switch and slider.

**The consumer provides** a label wrapping each control (`label.st-choice` or `label.st-switch`), a `<fieldset><legend>` around radio groups, and `role="switch"` on switches.

- Use a checkbox for "pick any", a radio for "pick one", a switch for settings that apply immediately. Never use a switch inside a form that needs a Save button.
- A parent checkbox shows `indeterminate` when only some children are checked.
- The switch fills `accent` when on; checkbox and radio fill `inverse`.
- Sliders show their value in a mono readout beside the label.
