# Qr

A QR code drawn as SVG from any text or link, with no other library. Load `strand.qr` after core.

```html
<div class="st-qr" data-st-qr="https://example.com/join" data-label="QR code for the sign-up link"></div>
<p>Or go to <a href="https://example.com/join">example.com/join</a></p>
```

- Always dark on white, whatever the theme, because some scanners cannot read light-on-dark codes. Set the size with `--qr-size` (176px).
- `data-ecl` sets error correction: `L`, `M` (default), `Q` or `H`. Byte mode up to version 10 holds about 210 characters at `M`; longer text shows an error.
- **Always put the same information next to it as text or a link.** Not everyone can scan a code: screen reader users, people on the device that would scan it, people without a camera.
- `Strand.qr.svg(text, level, label)` returns the SVG markup; `Strand.qr.matrix(text, level)` the grid of modules.
