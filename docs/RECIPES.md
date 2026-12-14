# Recipes

Short how-tos for common jobs. Each one uses only what ships in `dist/`.

## Load only what a page needs

```html
<link rel="stylesheet" href="strand.core.min.css">
<link rel="stylesheet" href="strand.pickers.min.css">
...
<script src="strand.core.min.js"></script>
<script src="strand.pickers.min.js"></script>
```

Core first, then modules in the order of `dist/modules.json`. A page that uses nothing from a module does not need it. `strand.all.*` has everything, for prototypes.

## Put your brand on it

Change the tokens, not the components. Copy `tokens.css`, set `--accent`, `--on-accent` (text on the accent colour) and `--accent-ink` (accent-coloured text on the page), and check each pair reaches 4.5:1. Or open the theme builder (`strand.theme`), pick a colour and export the tokens. Radius, density and fonts are tokens too.

## A form that explains its errors

```html
<form data-st-validate novalidate>
  <div class="st-error-summary" hidden></div>
  <div class="st-field"><label class="st-label" for="email">Email</label>
    <input id="email" class="st-input" type="email" required autocomplete="email"></div>
  <button class="st-btn st-btn--primary">Send</button>
</form>
<script>form.addEventListener('st:valid', send);</script>
```

Strand checks `required`, `type="email"`, `minlength`, `pattern`, `min` and `max`, and `fieldset[data-st-required]` for choices; lists every problem in the summary; and keeps each hint connected. Use `data-error` for your own wording. See [Forms](components/Forms/README.md).

## A service in several pages

Follow the start page, question pages, check your answers and confirmation pattern in [Service](components/Service/README.md#start-page-interruption-card-and-confirmation). Keep answers on the server, or in `sessionStorage` for a prototype, never in `localStorage`.

## Analytics only after consent

```html
<script type="text/plain" data-st-consent-run="analytics" src="/stats.js"></script>
```

With the [consent banner](components/Consent/README.md), the script runs only once the visitor allows `analytics`. Prefer self-hosted, cookieless analytics, and leave the category out entirely if you do not need it.

## An embed that loads nothing until asked

Wrap maps, videos and social posts in a [click-to-load embed](components/Consent/README.md#click-to-load-embed). The other site sees nothing until the visitor clicks.

## Pick an app layout

Add `data-shell="rail"`, `"top"`, `"boxed"` or `"end"` to `.st-app` (with `strand.shell`). Store a person's choice only if they allowed preferences.

## Use Strand from another site (CDN)

Serve the files with `integrity` and `crossorigin`. The hashes are in `dist/integrity.json`:

```html
<link rel="stylesheet" href="https://cdn.example/strand/1.0.0/strand.core.min.css"
      integrity="sha384-..." crossorigin="anonymous">
```

Hosting the files on your own domain is simpler and leaks nothing to a third party; see [Deployment](DEPLOYMENT.md).
