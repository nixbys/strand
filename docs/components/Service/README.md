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

## Start page, interruption card and confirmation

```html
<a class="st-btn st-btn--primary st-btn--lg st-btn--start" href="/question" draggable="false">Start now<i data-icon="arrow-right"></i></a>

<div class="st-interrupt">
  <h1 class="st-h1">Your copy includes messages from other people</h1>
  <p>Keep your copy private.</p>
  <div class="st-cluster"><a class="st-btn st-btn--lg" href="/check">Continue</a><a href="/question">Change your answer</a></div>
</div>

<div class="st-confirmation">
  <h1 class="st-h1">Request received</h1>
  <p>Your reference<span class="st-confirmation-ref">ABC-4821-0937</span></p>
</div>
```

The GOV.UK service pattern, page by page:

1. **Start page:** what the service does, what people need, how long it takes, and one **Start now** button. Step-by-step navigation ([Nav](../Nav/README.md)) can sit beside it.
2. **Question pages:** one question each, with the question as the page heading (put the `h1` in the `legend`).
3. **Interruption card:** only for something people must know before going on. Use it rarely, or people stop reading it.
4. **Check your answers:** a [summary list](#summary-list) with a Change link for each answer.
5. **Confirmation:** the reference, what happens next (a [process list](#process-list)) and a link for feedback.

The interruption card uses the accent colour and its text colour, so it has enough contrast in every theme.

## Required choices

```html
<fieldset data-st-required data-error="Select what you want a copy of" aria-describedby="what-hint">
  <legend><h1 class="st-h1">What do you want a copy of?</h1></legend>
  <div class="st-help" id="what-hint">Select all that apply.</div>
  <div class="st-choices">...checkboxes or radios...</div>
</fieldset>
```

Core validation needs at least one checked box or radio in a `fieldset[data-st-required]`, shows the error under the hint, lists it in the error summary and marks the group.

## Multi-step form

```html
<form data-st-validate data-st-wizard novalidate>
  <ol class="st-steps" aria-label="Progress"><li>About</li><li>Privacy</li><li>Invite</li></ol>
  <p class="st-sr" aria-live="polite" data-st-wizard-status></p>
  <div class="st-error-summary" hidden></div>
  <section data-st-step>...</section>
  <section data-st-step hidden>...</section>
  <div class="st-form-actions">
    <button type="button" class="st-btn" data-st-wizard-back hidden>Back</button>
    <button type="button" class="st-btn st-btn--primary" data-st-wizard-next>Continue</button>
    <button class="st-btn st-btn--primary" data-st-wizard-done hidden>Create</button>
  </div>
</form>
```

Continue checks only the fields of the current step, then moves on and puts focus on the next step's heading. The progress list marks done and current steps, and the status says "Step 2 of 3". The last button submits the whole form as usual (`st:valid`). Each step listens to `st:step`. For long or branching services, use separate question pages instead.

<!-- reference:start -->
## Reference

Everything this page uses, generated by `node tools/reference.mjs --write` (Notes are kept when it runs again).

| Name | Kind | Values | Notes |
|---|---|---|---|
| `st-back` | class |  |  |
| `st-badge` | class |  |  |
| `st-banner` | class |  |  |
| `st-banner-body` | class |  |  |
| `st-banner-heading` | class |  |  |
| `st-banner-title` | class |  |  |
| `st-btn` | class |  |  |
| `st-choices` | class |  |  |
| `st-cluster` | class |  |  |
| `st-collection` | class |  |  |
| `st-collection-heading` | class |  |  |
| `st-collection-img` | class |  |  |
| `st-collection-meta` | class |  |  |
| `st-confirmation` | class |  |  |
| `st-confirmation-ref` | class |  |  |
| `st-container` | class |  |  |
| `st-date` | class |  |  |
| `st-date-parts` | class |  |  |
| `st-date-year` | class |  |  |
| `st-error-summary` | class |  |  |
| `st-exit` | class |  |  |
| `st-field` | class |  |  |
| `st-form-actions` | class |  |  |
| `st-h1` | class |  |  |
| `st-help` | class |  |  |
| `st-icon-list` | class |  |  |
| `st-input` | class |  |  |
| `st-inset` | class |  |  |
| `st-interrupt` | class |  |  |
| `st-label` | class |  |  |
| `st-phase` | class |  |  |
| `st-process` | class |  |  |
| `st-process-heading` | class |  |  |
| `st-site-alert` | class |  |  |
| `st-sitehead` | class |  |  |
| `st-sr` | class |  |  |
| `st-steps` | class |  |  |
| `st-summary` | class |  |  |
| `st-summary-action` | class |  |  |
| `st-tasklist` | class |  |  |
| `st-warning` | class |  |  |
| `st-warning-icon` | class |  |  |
| `st-badge--info` | modifier |  |  |
| `st-badge--success` | modifier |  |  |
| `st-banner--success` | modifier |  |  |
| `st-btn--danger` | modifier |  |  |
| `st-btn--ghost` | modifier |  |  |
| `st-btn--icon` | modifier |  |  |
| `st-btn--lg` | modifier |  |  |
| `st-btn--primary` | modifier |  |  |
| `st-btn--sm` | modifier |  |  |
| `st-btn--start` | modifier |  |  |
| `data-st-alert-close` | attribute |  |  |
| `data-st-alert-id` | attribute | `maint-1220` |  |
| `data-st-exit` | attribute |  |  |
| `data-st-exit-status` | attribute |  |  |
| `data-st-required` | attribute |  |  |
| `data-st-step` | attribute |  |  |
| `data-st-validate` | attribute |  |  |
| `data-st-wizard` | attribute |  |  |
| `data-st-wizard-back` | attribute |  |  |
| `data-st-wizard-done` | attribute |  |  |
| `data-st-wizard-next` | attribute |  |  |
| `data-st-wizard-status` | attribute |  |  |
| `st:step` | event |  |  |
| `st:valid` | event |  |  |
| `Strand.exitPage` | JS |  |  |
<!-- reference:end -->
