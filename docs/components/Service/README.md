# Service

Patterns for forms and transactions that people must get right: applying, reporting, booking, paying. They follow the GOV.UK Design System and the U.S. Web Design System, which tested them with a wide range of people. Load `strand.service` after core.

## Summary list

Answers to check before sending, each with a way to change it.

```html
<dl class="st-summary">
  <div><dt>Name</dt><dd>Ada Okafor</dd><dd class="st-summary-action"><a href="#name">Change<span class="st-sr"> name</span></a></dd></div>
  <div><dt>Reported by</dt><dd>You</dd></div>
</dl>
```

A row without an action spans the full width. Each "Change" link has hidden text naming the answer it changes, so a screen reader list of links still makes sense. On narrow screens each row stacks.

## Date input

Day, month and year as three fields. People remember dates as numbers, and three fields avoid confusion between date formats.

```html
<fieldset class="st-date" aria-describedby="dob-hint">
  <legend class="st-label">Date of birth</legend>
  <div class="st-help" id="dob-hint">For example, 27 3 2007</div>
  <div class="st-date-parts">
    <div class="st-field"><label class="st-label" for="dob-d">Day</label><input id="dob-d" class="st-input" inputmode="numeric" autocomplete="bday-day"></div>
    <div class="st-field"><label class="st-label" for="dob-m">Month</label><input id="dob-m" class="st-input" inputmode="numeric" autocomplete="bday-month"></div>
    <div class="st-field st-date-year"><label class="st-label" for="dob-y">Year</label><input id="dob-y" class="st-input" inputmode="numeric" autocomplete="bday-year"></div>
  </div>
</fieldset>
```

Use `inputmode="numeric"`, not `type="number"`: number fields change value on scroll and drop leading zeros. For a date picked from a calendar (bookings, deadlines), use the date picker instead.

## Back link, inset text, warning text

```html
<a class="st-back" href="previous.html"><i data-icon="chevron-left"></i>Back</a>
<p class="st-inset">A quote, an example or extra detail set apart from the main text.</p>
<div class="st-warning"><span class="st-warning-icon" aria-hidden="true">!</span><strong><span class="st-sr">Warning: </span>You can be fined up to 5,000 if you do not register.</strong></div>
```

Put the back link at the top of a step, before the main content. Keep warning text for things with real consequences; if everything is a warning, nothing is.

## Notification banner

```html
<div class="st-banner" role="region" aria-labelledby="nb-title">
  <h2 class="st-banner-title" id="nb-title">Important</h2>
  <div class="st-banner-body"><p class="st-banner-heading">Applications close on 1 March.</p></div>
</div>
<div class="st-banner st-banner--success" role="alert" tabindex="-1">...</div>
```

Use the plain banner for news about the service and the success banner to confirm an action, focusing it so it is announced. One banner per page, at the top of the main content.

## Phase banner

```html
<div class="st-phase"><span class="st-badge st-badge--info">Beta</span><span>This is a new service. <a href="feedback.html">Tell us what you think</a>.</span></div>
```

## Task list

The parts of a long form and where each one stands.

```html
<ul class="st-tasklist">
  <li><span><a href="#details">Your details</a><span class="st-help">Name and contact</span></span><span class="st-badge st-badge--success">Completed</span></li>
  <li><span><a href="#check">Check your answers</a></span><span class="st-badge">Cannot start yet</span></li>
</ul>
```

Status is always words, never colour alone.

## Exit this page

For services used by people who could be at risk if someone sees the page: domestic abuse, harassment, sexual health.

```html
<div class="st-exit"><a class="st-btn st-btn--danger" href="https://www.wikipedia.org/" data-st-exit>Exit this page</a><span class="st-sr" aria-live="polite" data-st-exit-status></span></div>
```

Clicking the button, or pressing Shift three times within five seconds, hides the page at once and replaces it in the browser history with the link's address, so Back does not return to it. Holding Shift to type a capital letter does not count. Set `href` to an everyday site. `Strand.exitPage()` does the same from a script. The bar sticks to the top of the screen, below a sticky `st-sitehead`, or at `--st-exit-top`.

This does not clear browser history or cookies, and a person can still find the page later. Tell people how to browse safely on a page they can reach before the sensitive one.

## Error summary (core)

See Forms: the summary lives in core because form validation does.

## Site alert

```html
<div class="st-site-alert" data-st-alert-id="maint-1220" role="region" aria-label="Site alert">
  <div class="st-container">
    <p><b>Planned maintenance.</b>The site will be read-only on Saturday from 02:00 to 03:00 UTC.</p>
    <button type="button" class="st-btn st-btn--ghost st-btn--icon st-btn--sm" data-st-alert-close aria-label="Dismiss alert"><i data-icon="x"></i></button>
  </div>
</div>
```

A message for the whole site, at the very top of the page or of `main`. `--emergency` is for urgent, safety-related messages. With `data-st-alert-id`, a dismissed alert stays closed for the rest of the visit (session storage, so nothing outlives the tab); change the id for a new message. Focus moves to `main` after dismissing.

## Process list

```html
<ol class="st-process">
  <li><span class="st-process-heading">We read your report</span><p>Usually within a day.</p></li>
  <li><span class="st-process-heading">We look into it</span><p>...</p></li>
</ol>
```

What happens next, in order. Use a heading element instead of the span if each step needs to appear in the page outline.

## Icon list

```html
<ul class="st-icon-list">
  <li><i data-icon="shield"></i><span>The person you report is never told who reported them.</span></li>
</ul>
```

Short points led by an icon. The text must stand on its own: icons are hidden from screen readers. `--success` and `--danger` colour the icons for do and do-not lists.

## Collection

```html
<ul class="st-collection">
  <li>
    <div class="st-collection-img"><img src="..." alt=""></div>
    <div>
      <h3 class="st-collection-heading"><a href="...">Privacy and terms</a></h3>
      <p>What we collect, why, and how long we keep it.</p>
      <ul class="st-collection-meta"><li>Policy</li><li><time datetime="2026-12-01">1 December 2026</time></li></ul>
    </div>
  </li>
</ul>
```

A list of articles, news or events. The image is optional and hides on small screens.
