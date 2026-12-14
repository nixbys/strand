# Consent

Cookie consent and click-to-load embeds. Load `strand.consent` after core. Nothing optional runs, and no other site is contacted, until the visitor says yes.

## Banner and choices dialog

```html
<div class="st-consent" data-st-consent="site-consent" role="region" aria-label="Cookie choices" hidden>
  <p>We can remember your settings and show maps from OpenStreetMap. You can change this at any time under Cookie settings.</p>
  <div class="st-consent-actions">
    <button class="st-btn" data-st-consent-choice="reject">Reject all</button>
    <button class="st-btn" data-st-consent-choice="accept">Accept all</button>
    <button class="st-btn st-btn--ghost" data-st-consent-open="#cookie-choices">Choose</button>
  </div>
</div>

<dialog class="st-modal" id="cookie-choices" aria-labelledby="cc-title">
  <div class="st-modal-head"><h2 id="cc-title">Cookie settings</h2></div>
  <div class="st-modal-body">
    <label class="st-consent-cat"><input type="checkbox" checked disabled><span><b>Essential</b><span>Keeps the site working. Always on.</span></span></label>
    <label class="st-consent-cat"><input type="checkbox" data-st-consent-cat="maps"><span><b>Maps</b><span>OpenStreetMap sees your IP address when a map loads.</span></span></label>
  </div>
  <div class="st-modal-foot"><button class="st-btn" data-st-close>Cancel</button><button class="st-btn st-btn--primary" data-st-consent-choice="save">Save choices</button></div>
</dialog>

<!-- a link that reopens the choices, for example in the footer -->
<button type="button" data-st-consent-open="#cookie-choices">Cookie settings</button>
```

- **Reject is as easy as Accept.** Both are plain buttons of the same size on the first layer, as the EDPB and the UK ICO expect.
- **Nothing is ticked in advance.** Categories start unticked; the dialog shows the stored choice when reopened.
- The choice is stored in `localStorage` under the `data-st-consent` name as `{"cats":{"maps":true},"at":"<ISO time>"}`, so you can show when consent was given. The banner stays hidden once a choice is stored.
- Keep the wording plain: say what each category does and who it sends data to.

## Scripts that wait for consent

```html
<script type="text/plain" data-st-consent-run="analytics" src="/js/stats.js"></script>
```

The browser does not run `type="text/plain"`. Once the visitor allows `analytics`, Strand swaps in a real script with the same attributes.

## Click-to-load embed

```html
<div class="st-embed" data-st-embed data-st-consent-cat="maps" data-src="https://www.openstreetmap.org/export/embed.html?bbox=..." data-title="Map of our office" style="--ratio:4/3">
  <div class="st-embed-cover">
    <p><b>Map of our office</b></p>
    <p class="st-help">Loading the map connects to OpenStreetMap, which will see your IP address.</p>
    <button type="button" class="st-btn st-btn--sm" data-st-embed-load>Load map</button>
    <label class="st-choice"><input type="checkbox" data-st-embed-always><span>Always load maps</span></label>
  </div>
</div>
```

The iframe is created only on **Load map**, or straight away if the visitor has allowed its category. It gets `referrerpolicy="no-referrer"` and `loading="lazy"`; add `data-sandbox` and `data-allow` to set those attributes. Ticking **Always load maps** stores consent for that category.

## JavaScript

| | |
|---|---|
| `Strand.consent.allowed('maps')` | `true` once the visitor allowed the category |
| `Strand.consent.choice()` | the stored categories, or `null` before a choice |
| `Strand.consent.set('accept' \| 'reject' \| 'save')` | record a choice, as the buttons do |
| `st:consent` on `document` | after every choice, with `detail.cats` |
| `st:load` on the embed | when its iframe is created |

## A settings form on a cookies page

Put the same `data-st-consent-cat` checkboxes in a form with `data-st-consent-scope`, and a `data-st-consent-choice="save"` button. The choice is read from the form the button is in, so the page and the dialog can both exist. Show a success message on `st:consent`.
