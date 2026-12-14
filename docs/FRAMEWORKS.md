# Using Strand with a framework

Strand is plain CSS and JavaScript with no runtime dependencies, so it works the same way in Laravel, React, Vue, Angular or a static site. You need three things on every page:

1. `tokens.css`: the design tokens (colours, type, spacing). Dark mode is `data-theme="dark"` on `<html>`. To apply the visitor's light, dark or system choice before first paint, put the blocking snippet from `templates/starter.html` in your layout's `<head>` (Blade, React, Vue and Angular layouts alike), before the stylesheets.
2. `dist/strand.core.min.css` and `dist/strand.core.min.js`: core components.
3. Only the modules a page uses, for example `dist/strand.kanban.min.css` and `.js` (list them with `node tools/strand-build.mjs --list`).

Fonts load from `fonts/`, next to `dist/`. Keep that layout when you copy files, or the CSS falls back to system fonts.

## The one rule for frameworks

Clicks and keyboard handling are delegated from `document`, so they work for markup added at any time. Some components also need a setup pass (icons from `<i data-icon>`, comboboxes, calendars, sortable tables, the command palette and module widgets). Strand runs it once when the page loads. **After your framework renders new markup, call `Strand.init(element)` for that element.**

Widgets that draw their own content (calendar, messenger, kanban, charts) should live in an element your framework renders once and then leaves alone, so the two do not fight over the same DOM.

## Installing

- **Copy a release**: download the zip from a [release](https://github.com/nixbys/strand/releases) and copy `tokens.css`, `dist/` and `fonts/` into your public folder. To check the download first, run `sha256sum -c SHA256SUMS` beside it, and `gh attestation verify strand-X.Y.Z.zip --repo nixbys/strand` to confirm it was built by this repository's CI.
- **From GitHub with npm** (no registry package yet, see [#9](https://github.com/nixbys/strand/issues/9)): `npm install github:nixbys/strand#v1.0.0`. Bundlers such as Vite then resolve `@nixbys/strand/...` imports and copy the fonts.
- A CDN such as jsDelivr also serves tagged releases, but every visitor then sends a request to a third party. Self-hosting avoids that.

## Sass and SCSS

Like Bootstrap, Strand ships its settings as Sass variables (`scss/`), so you can set your brand when you compile. Sass writes them out as the same CSS custom properties the components read, so dark mode and `Strand.theme` still change them in the browser.

Every token in `tokens.css` has a variable with the same name: `--accent` is `$accent`. Dark theme values end in `-dark`: `$accent-dark`. `scss/_tokens.scss` lists them all with what each is for.

```scss
// All of Strand, in your brand
@use "@nixbys/strand" with (
  $accent: #0b6e4f,
  $accent-dark: #3ddc97,
  $radius-lg: 4px
);
```

```scss
// A smaller build: the tokens, core, and only the modules you use
@use "@nixbys/strand/scss/tokens" with ($accent: #0b6e4f);
@use "@nixbys/strand/dist/strand.core";
@use "@nixbys/strand/dist/strand.kanban";
```

Numbers and colours are real Sass values, so you can use them in your own styles:

```scss
@use "sass:color";
@use "@nixbys/strand/scss/tokens" as st;

.promo {
  padding: st.$space-4 * 2;
  border-color: color.adjust(st.$accent, $lightness: -10%);
}
```

In component styles, prefer `var(--accent)` to `st.$accent`: the custom property follows the visitor's theme, and the Sass variable is fixed when you compile.

How to load it:

- **Vite (Laravel, Vue, React, Svelte):** install `sass-embedded` and write the paths as above, with no configuration. Vite finds Strand's Sass entry through `package.json`, and copies and fingerprints the fonts.
- **The Sass command line or JavaScript API:** add `pkg:` to the paths (`@use "pkg:@nixbys/strand"`) and turn on Sass's package importer: `sass --pkg-importer=node`, or `importers: [new NodePackageImporter()]`. This needs Dart Sass 1.71 or newer. Sass does not move fonts: the compiled CSS asks for `../fonts/`, so copy `node_modules/@nixbys/strand/fonts/` to the folder next to your CSS folder.
- Changing colours is up to you to check. Strand's contrast checks cover its own colours; keep text at 4.5:1 on its background, for example `$on-accent` on `$accent`.

Tested in CI with Dart Sass (`tools/check-sass.mjs`): a default build writes exactly the tokens in `tokens.css`, settings change them, the maths above works, and every file in `dist/` loads with no warnings. Vite 8 with `sass-embedded` was tested by hand on 2026-12-14.

## Laravel (Blade and Vite)

`resources/js/app.js`:

```js
import '@nixbys/strand/tokens.css';
import '@nixbys/strand/dist/strand.core.min.css';
import '@nixbys/strand/dist/strand.core.min.js';
```

Layout:

```blade
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme="light">
<head>
  @vite(['resources/js/app.js'])
</head>
```

### With Livewire

Livewire updates parts of the page in place, and `wire:navigate` swaps the whole page without reloading it, so Strand's setup has to run again after both. Add this to `resources/js/app.js`:

```js
document.addEventListener('livewire:init', () => {
  Livewire.hook('morph.updated', ({ el }) => Strand.init(el));
});
document.addEventListener('livewire:navigated', () => Strand.init(document.body));
```

Without the last line, icons and widgets stay blank after any `wire:navigate` link, including the redirect after signing in in the Laravel starter kits.

Tested 2026-12-13 in a Laravel 12 app with Livewire 4, Volt, Flux 2, Tailwind CSS 4 and Vite 6. If the app uses Tailwind, as the starter kits do, also follow the next section.

## With Tailwind CSS 4

Tailwind 4 keeps its styles in cascade layers. Strand's CSS is not in a layer, so imported as above it beats every Tailwind rule:

- 13 design token names exist in both (`--font-sans`, `--font-serif`, `--font-mono`, and sizes of `--radius-*` and `--shadow-*`), so Strand's values replace Tailwind's and change the look of the rest of the app. In the test app, `rounded-xl` cards went from 12 px to 16 px.
- Tailwind utilities cannot override a Strand class: `class="st-btn rounded-none"` keeps its rounded corners.

Import Strand's CSS into layers instead, at the top of the Tailwind entry file (`resources/css/app.css` in Laravel), and import only the JavaScript in your script entry:

```css
@layer strand-tokens, theme, base, strand, components, utilities;
@import '@nixbys/strand/tokens.css' layer(strand-tokens);
@import '@nixbys/strand/dist/strand.core.min.css' layer(strand);
@import 'tailwindcss';
```

The first line sets the order: Tailwind's theme wins over Strand's tokens where the names are the same (Strand components then use Tailwind's sizes for those few tokens), Strand components win over Tailwind's reset, and utilities win over Strand components. Fonts are still copied into the build.

## React

Import the CSS and JS once in your entry file (`main.jsx`), then initialise each subtree after it renders:

```jsx
import { useEffect, useRef } from 'react';

export function StrandArea({ children }) {
  const ref = useRef(null);
  useEffect(() => { window.Strand.init(ref.current); });
  return <div ref={ref}>{children}</div>;
}
```

Use `className` for Strand classes and keep the markup patterns from `docs/components/<Name>/README.md`, including the labels and ARIA attributes.

## Vue

Import in `main.js`, then:

```vue
<script setup>
import { ref, onMounted, onUpdated } from 'vue';
const root = ref(null);
const init = () => window.Strand.init(root.value);
onMounted(init); onUpdated(init);
</script>
<template><div ref="root"><slot /></div></template>
```

## Angular

Tested 2026-12-13 with a new project from the Angular CLI: the icon renders, and the fonts are copied into the build and load.

Add the files to `angular.json` under your project's build options:

```json
"styles": ["node_modules/@nixbys/strand/tokens.css", "node_modules/@nixbys/strand/dist/strand.core.min.css"],
"scripts": ["node_modules/@nixbys/strand/dist/strand.core.min.js"]
```

Then initialise after the view renders:

```ts
constructor(private host: ElementRef<HTMLElement>) {}
ngAfterViewInit() { (window as any).Strand.init(this.host.nativeElement); }
```

## Content Security Policy

Strand works under a strict policy, with no `'unsafe-inline'` for styles or scripts and no `eval`:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

- Strand never writes `style="..."` into HTML. Its templates use `data-st-style="..."`, which it applies through `element.style` (allowed by CSP). You can use the same attribute in your own markup.
- The theme module uses a constructed stylesheet, not an injected `<style>` element.
- Your own inline `<script>` (such as the theme line in `templates/starter.html`) needs a hash or nonce, or move it to a file.
- `tests/csp-check.py` serves every demo page under this policy and fails on any violation.

## Something not working?

Open an [issue](https://github.com/nixbys/strand/issues) with the framework, its version and a small example.
