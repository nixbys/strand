# Compatibility policy

Strand follows [semantic versioning](https://semver.org/). This page says what counts as its public interface and how changes to it are handled.

## Public interface

- Class names starting with `st-` and attributes starting with `data-st-`
- The `Strand` JavaScript object: functions, options and events
- Token names in `tokens.css` and `tokens.json`, and the matching Sass variables in `scss/`
- File names in `dist/` and module names in `tools/modules.json`
- The page structure each component's README documents

Anything else can change in any release: `src/` file layout, build scripts, the demo in `orbit/`, and how a component looks within its documented role.

## How changes are made

- **Patch (0.2.x, 1.0.x):** fixes only. Nothing in the public interface changes.
- **Minor (0.3.0, 1.1.0):** new features. Nothing is removed. A renamed class, attribute, token or function keeps working under its old name, and the changelog says which name to use from now on.
- **Major (2.0.0, 3.0.0):** old names kept for compatibility are removed. Each removal is listed in the changelog and in `UPGRADING.md` with the change to make.

Names renamed on the way to 1.0 were never announced in a 0.x release, so they keep working through every 1.x release and go in 2.0.

## Kept for compatibility now

| Old | Use instead | Since | Removed in |
|---|---|---|---|
| `data-st-reveal="#input"` on a button (password reveal) | `data-st-password="#input"` | 1.0.0 | 2.0.0 |
| `.st-price` as the gallery's grid of plans (when it wraps cards) | `.st-price-grid` | 1.0.0 | 2.0.0 |

## Browsers

Supported browsers are listed in `package.json` (`browserslist`) and the README. Dropping a browser counts as a major change.
