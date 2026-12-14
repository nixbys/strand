# Compatibility policy

Strand follows [semantic versioning](https://semver.org/). This page says what counts as its public interface and how changes to it are handled.

## Public interface

- Class names starting with `st-` and attributes starting with `data-st-`
- The `Strand` JavaScript object: functions, options and events
- Token names in `tokens.css` and `tokens.json`
- File names in `dist/` and module names in `tools/modules.json`
- The page structure each component's README documents

Anything else can change in any release: `src/` file layout, build scripts, the demo in `orbit/`, and how a component looks within its documented role.

## How changes are made

- **Patch (0.2.x, 1.0.x):** fixes only. Nothing in the public interface changes.
- **Minor (0.3.0, 1.1.0):** new features. Nothing is removed. A renamed class, attribute, token or function keeps working under its old name, and the changelog says which name to use from now on.
- **Major (1.0.0, 2.0.0):** old names kept for compatibility are removed. Each removal is listed in the changelog and, from 1.0, in `UPGRADING.md` with the change to make.

Before 1.0, the same rules apply: old names keep working until 1.0.

## Kept for compatibility now

| Old | Use instead | Since | Removed in |
|---|---|---|---|
| `data-st-reveal="#input"` on a button (password reveal) | `data-st-password="#input"` | next release | 1.0.0 |

## Browsers

Supported browsers are listed in `package.json` (`browserslist`) and the README. Dropping a browser counts as a major change.
