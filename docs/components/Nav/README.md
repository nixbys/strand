# Nav

Navigation inside a section of a site. Load `strand.nav` after core.

## Side navigation

```html
<nav class="st-sidenav" aria-labelledby="pol">
  <span class="st-sidenav-title" id="pol">Policies</span>
  <ul>
    <li><a href="/privacy" aria-current="page">Privacy</a>
      <ul><li><a href="/privacy/cookies">Cookies</a></li></ul>
    </li>
    <li><a href="/terms">Terms</a></li>
  </ul>
</nav>
```

Mark the current page with `aria-current="page"`; it gets a bar on the start edge and bold text, so it does not rely on colour. Nest a `ul` for sub-pages (up to three levels). Put it in a [sidebar layout](../Layout/README.md#layout-primitives-layout-module) so it moves above the content on narrow screens.

## In-page navigation

```html
<nav class="st-toc" data-st-toc="#policy" data-levels="h2,h3" aria-label="On this page"><b>On this page</b></nav>
<article id="policy">...<h2>Data we collect</h2>...</article>
```

Lists the headings in the element named by `data-st-toc` (`main` if empty), nesting `h3` under `h2`. Headings without an `id` get one from their text. Core marks the section in view with `aria-current`. With fewer than two headings, or without JavaScript, the nav stays hidden. Hand-written `.st-toc` lists still work without this module. `Strand.toc(nav)` builds one added later.

## Language selector

```html
<button class="st-btn st-btn--ghost st-btn--sm" popovertarget="lang" aria-label="Language: English"><i data-icon="globe"></i>English</button>
<div popover class="st-menu st-lang" id="lang">
  <a class="st-menu-item" href="/en/" hreflang="en" lang="en" aria-current="true">English</a>
  <a class="st-menu-item" href="/es/" hreflang="es" lang="es">Español</a>
  <a class="st-menu-item" href="/ar/" hreflang="ar" lang="ar">العربية</a>
</div>
```

Name each language in that language, with `lang` so screen readers pronounce it, and `hreflang` on the link. Do not use flags: flags stand for countries, not languages. No script is needed; core places the menu.

## Step-by-step navigation

```html
<ol class="st-stepnav">
  <li><span class="st-stepnav-num" aria-hidden="true">1</span>
    <details><summary>Check you can apply</summary><p>...</p><ul><li><a href="/rules">Read the rules</a></li></ul></details></li>
  <li><span class="st-stepnav-num" aria-hidden="true">2</span>
    <details><summary>Apply</summary>...</details></li>
</ol>
```

For a task with several stages that people come back to, after the GOV.UK pattern. Each stage opens with **Show** and closes with **Hide**; the list numbers are for screen readers, the circles for everyone else.
