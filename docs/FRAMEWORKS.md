# Using Strand with a framework

Strand is plain CSS and JavaScript with no runtime dependencies, so it works the same way in Laravel, React, Vue, Angular or a static site. You need three things on every page:

1. `tokens.css`: the design tokens (colours, type, spacing). Dark mode is `data-theme="dark"` on `<html>`.
2. `dist/strand.core.min.css` and `dist/strand.core.min.js`: core components.
3. Only the modules a page uses, for example `dist/strand.kanban.min.css` and `.js` (list them with `node tools/strand-build.mjs --list`).

Fonts load from `fonts/`, next to `dist/`. Keep that layout when you copy files, or the CSS falls back to system fonts.

## The one rule for frameworks

Clicks and keyboard handling are delegated from `document`, so they work for markup added at any time. Some components also need a setup pass (icons from `<i data-icon>`, comboboxes, calendars, sortable tables, the command palette and module widgets). Strand runs it once when the page loads. **After your framework renders new markup, call `Strand.init(element)` for that element.**

Widgets that draw their own content (calendar, messenger, kanban, charts) should live in an element your framework renders once and then leaves alone, so the two do not fight over the same DOM.

## Installing

- **Copy a release**: download a [release](https://github.com/nixbys/strand/releases) and copy `tokens.css`, `dist/` and `fonts/` into your public folder.
- **From GitHub with npm** (no registry package yet, see [#9](https://github.com/nixbys/strand/issues/9)): `npm install github:nixbys/strand#v0.2.0`. Bundlers such as Vite then resolve `@nixbys/strand/...` imports and copy the fonts.
- A CDN such as jsDelivr also serves tagged releases, but every visitor then sends a request to a third party. Self-hosting avoids that.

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

With Livewire, re-run the setup after each update: `Livewire.hook('morph.updated', ({ el }) => Strand.init(el))`.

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

Not yet tested with a real Angular project; please report what you find.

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
