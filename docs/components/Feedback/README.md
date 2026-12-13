# Feedback

Toasts, callouts, progress bars, skeletons and spinners.

**The consumer provides** the message. Trigger a toast with `Strand.toast({tone,title,text,action,onAction})` or `data-st-toast="tone|Title|Text|ActionLabel"` on any element. Toasts stack bottom-right (max four), pause their timer on hover, and announce through a polite live region.

- A toast confirms something the user just did and expires after 4.5 seconds; anything that needs a decision is a Modal or Callout.
- Callouts are inline and persistent. Tone is always shown with an icon and a bold lead-in, never by color alone.
- Progress shows determinate work; use the spinner only when length is unknown and under ten seconds, a skeleton when a layout is loading.

## "Can't load" notice

When a widget cannot load, Strand replaces it with a short notice instead of leaving an empty box. The notice says **what** failed, **why** (only a reason Strand actually detected: a Content Security Policy block, being offline, or "something stopped it" when the cause is unknown) and **what to do**, with a Reload button. It has `role="status"`, so screen readers announce it, and the rest of the page keeps working.

- Built-in widgets (calendar, board, messages, mail, charts) are guarded automatically.
- Guard your own: `Strand.guard(el, 'Map', () => buildMap(el))`.
- Show it directly: `Strand.unavailable(el, 'Map')`.
- Style hook: `.st-unavailable`.

### With JavaScript off

Scripts cannot show a notice when scripts are off (Tor Browser's Safest level, NoScript, some company policies), so put it in the HTML. Mark the empty host with `data-st-js`: when the browser reports that scripting is off, Strand's CSS hides it, so there is no large blank box.

```html
<noscript>
  <div class="st-unavailable" role="status">
    <strong>The calendar can’t load here</strong>
    <p>Why: JavaScript is turned off in this browser, for example by Tor Browser’s Safest level or NoScript.</p>
    <p>Allow scripts for this site to see it. The rest of the page works without them.</p>
  </div>
</noscript>
<div id="cal" data-st-js></div>
```

Where a plain control can do the job, give that instead of a notice. For one-time codes, a single `<input inputmode="numeric" autocomplete="one-time-code">` in `<noscript>` before the `st-otp` host keeps sign-in working. Icons need nothing: write the SVG that `Strand.icon(name)` returns straight into the page (the demo does this at build time) and it shows without scripts.

