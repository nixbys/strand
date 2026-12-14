# Pickers

Inputs for times, date ranges, colours, files and signatures. Load `strand.pickers` after core.

## Time picker

```html
<label class="st-label" for="from">From</label>
<div data-st-time data-name="from" data-input-id="from" data-min="07:00" data-max="22:00" data-step="30" data-value="09:00"></div>
```

A searchable list of times, written the visitor's way (2:30 PM or 14:30). Type to filter, use the arrow keys, Enter to pick. The form receives `HH:MM` in a hidden input named by `data-name`. `data-step` is in minutes. It builds on the core [combobox](../Select/README.md).

## Date range

```html
<fieldset class="st-daterange" data-st-range data-unit="nights" data-one="1 night">
  <legend class="st-label">Your stay</legend>
  <div class="st-field"><label class="st-label" for="in">Check in</label><input id="in" class="st-input" type="date" data-st-range-start></div>
  <div class="st-field"><label class="st-label" for="out">Check out</label><input id="out" class="st-input" type="date" data-st-range-end data-error="Check out must be after check in."></div>
  <output data-st-range-out aria-live="polite"></output>
</fieldset>
```

The end date cannot be before the start (its `min` follows the start), and core validation reports it with `data-error`. The output shows the length; add `data-inclusive` to count both ends ("Monday to Friday" is 5 days). Uses the browser's date input, which every current browser supports with a calendar and keyboard entry.

## Colour

```html
<label class="st-label" for="brand">Brand colour</label>
<div class="st-color"><input type="color" value="#3366cc" aria-label="Pick a colour"><input id="brand" class="st-input" value="#3366cc"></div>
```

The browser's colour picker next to a hex field, kept in step both ways, so the value can be typed, pasted and read out. The field is checked as 6 hex digits.

## File input

```html
<label class="st-label" for="shot">Screenshot (optional)</label>
<div class="st-help" id="shot-hint">PNG or JPEG, up to 5 MB</div>
<input id="shot" type="file" class="st-file-input" accept="image/png,image/jpeg" data-st-files="#shot-list" data-max-size="5" aria-describedby="shot-hint">
<ul class="st-file-list" id="shot-list" aria-live="polite"></ul>
```

The native control, with its button styled like the others, so it keeps the browser's keyboard, screen reader and drag-and-drop support. Chosen files are listed with their sizes. A file over `data-max-size` (megabytes) gets an error naming the file. For a drop zone, see `.st-drop` in [Files](../Files/README.md).

## Signature pad

```html
<div class="st-signature" data-st-signature>
  <b id="sig-l">Sign here</b>
  <canvas role="img" aria-labelledby="sig-l" aria-describedby="sig-h"></canvas>
  <div class="st-signature-foot"><span id="sig-h">Draw with a mouse, finger or stylus, or type your full name below.</span>
    <button type="button" class="st-btn st-btn--ghost st-btn--sm" data-st-sig-clear>Clear</button></div>
  <div class="st-field"><label class="st-label" for="sig-t">Or type your full name</label><input id="sig-t" class="st-input" data-st-sig-typed></div>
  <input type="hidden" name="signature"><span class="st-sr" aria-live="polite" data-st-sig-status></span>
</div>
```

Drawing needs a pointer, so a typed name is always offered as an equal alternative (WCAG 2.5.7 and 2.1.1). The hidden input gets a PNG data URL for a drawing, or `typed:` and the name. `data-signed` is set once there is either, and `st:change` reports both. Check the law that applies before treating either as a legal signature.
