# Upgrading

Strand follows [semantic versioning](https://semver.org/) from 1.0. Classes, attributes, tokens and functions are removed or renamed only in a major version. A renamed name keeps working under its old name until the next major version, and the [compatibility policy](docs/COMPATIBILITY.md) lists each one with the version that removes it. Every change is in the [changelog](CHANGELOG.md).

## From 0.2 to 1.0

1.0 adds to 0.2 and renames four things. Two renames keep working under the old name until 2.0; the other two changed what a class means, so update those now.

### Update now

| Before | After | Why |
|---|---|---|
| Step-by-step navigation `.st-steps` from the nav module | `.st-stepnav` | `.st-steps` is the core progress indicator, and the two clashed |
| `.st-kbd` sized by the hotkeys module everywhere | Hotkeys sizing only inside `.st-keys` and the shortcuts sheet | One style per class ([#16](https://github.com/nixbys/strand/issues/16)); a lone `.st-kbd` now takes the core keycap size |

### Works until 2.0

| Before | After | Why |
|---|---|---|
| `data-st-reveal="#input"` on a password button | `data-st-password="#input"` | `data-st-reveal` also means "fade in on scroll" |
| `.st-price` as the gallery's grid of plans | `.st-price-grid` | `.st-price` is the core pricing card; the old grid name works only when it wraps cards |

### Behaviour that changed

- A form field's hint stays in `aria-describedby` when an error is shown; before, the error replaced it. Tests that read `aria-describedby` now see both ids.
- The theme remembers light, dark or system under the `st-scheme` key. With the consent module, nothing is stored until the visitor agrees to preferences. The `st:theme` event also carries `mode`.

### How to check a site

1. Search your templates for every name in the "Before" columns.
2. Load your pages with the browser console open: Strand writes nothing there in normal use, so any message is worth reading.
3. If you add your own modules, run `node tools/check-classes.mjs` so none of them takes over a Strand class.
