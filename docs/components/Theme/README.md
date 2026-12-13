Accent colour picker. Add `data-st-theme-panel` to any element and the panel is built inside it, or call `Strand.theme.mount(el)`. The page you are previewing re-themes live.

- Input: hex (3/6/8 digit), `rgb()`, `hsl()`, bare `r g b`, or a CSS colour name. Native colour wheel, 12 presets, and an on-screen eyedropper where the browser has `EyeDropper`.
- Image picker: upload, drop, paste (Ctrl+V) or URL. A magnifier shows the pixel under the pointer; arrow keys move the crosshair (Shift = 10px), Enter picks. About 10 colours are extracted by median cut. Images are processed in the browser only. A URL whose host blocks pixel access (CORS) falls back to "upload the file".
- Generated: 11-step shade/tint scale, six harmonies (complementary, analogous, split, triadic, tetradic, monochrome), HEX/RGB/HSL/HSV/CMYK readouts (click to copy).
- Contrast safe: for any seed colour the module picks black or white button text, and nudges the fill only if 4.5:1 cannot be met. Link-text colour is darkened (light mode) or lightened (dark mode) to 4.5:1 against the page. A table reports the ratios in both modes. Tested over 360 seeds x 2 modes.
- Tokens written: `--accent`, `--accent-hover`, `--accent-soft`, `--accent-ink`, `--on-accent`, `--glow-accent`, plus the `--radius-*` scale from one radius value. Applied through a `<style id="st-theme-style">` appended last, so it overrides the default tokens without editing them.
- Persistence and sharing: saved in `localStorage` (`st-theme`); `Copy share link` produces a `#st-theme=` URL; CSS/JSON export and import. Imports are validated, so only a colour and a number are ever accepted.
- API: `Strand.theme.get() / set({accent, radius}) / reset() / parse(str) / formats(hex) / scale(hex) / harmonies(hex) / contrast(a,b) / derive(hex) / extract(img,n) / export('css'|'json') / import(text) / mount(el)`. Fires `st:accent` on `document` (not `st:theme`, which is the light/dark event).
- Opt-in: ships as the `theme` module (about 7 KB min). Include it on every page where a saved theme should apply.


## Preset themes, secondary accent and surface tint (v2)

- **8 curated presets** (Ember, Ocean, Forest, Violet, Slate, Sand, Rose, Mono). Each sets accent, secondary accent, surface tint and radius, and runs through the same contrast-safe derivation as a custom theme. Mood names only, no brand palettes.
- **Mix your own:** main accent, optional secondary accent (`--accent-2`, `--grad-accent`) and a surface tint (colour + 0-100% strength) that gently tints canvas, surfaces, lines and text. Text is re-checked so body copy stays at 4.5:1 or better at any strength.
- **API:** `Strand.theme.set/get/reset/export/import`, `Strand.theme.themes`, `Strand.theme.applyTheme('ocean')`, `Strand.theme.surprise()`, `Strand.theme.derive({accent, accent2, tint:{color, amount}})`.
- **Where it lives in an app:** Settings > Appearance (personal, per browser), reachable from the account menu and a public-page footer link. Not a header switcher. A site-wide default brand theme belongs in the admin workspace settings (planned).
