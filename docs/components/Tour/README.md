# Tour

A short guided tour of a screen. Load `strand.tour` after core. A tour starts only when the visitor asks: never open one on page load.

```html
<button class="st-btn" data-st-tour-start>Take the tour</button>

<div role="tablist" data-st-tour="1" data-st-tour-title="Views" data-st-tour-text="Switch between overview and reports.">...</div>
<div class="st-kpi" data-st-tour="2" data-st-tour-title="Key numbers" data-st-tour-text="The last 7 days, compared with the week before.">...</div>
```

Steps run in the order of their `data-st-tour` numbers. Or pass steps in code:

```js
Strand.tour([
  { el: '#views', title: 'Views', text: 'Switch between overview and reports.' },
  { el: document.querySelector('.st-kpi'), title: 'Key numbers', text: '...' }
]);
```

- The step box is a dialog with **Skip tour**, **Back** and **Next** (**Done** on the last step). Focus moves to Next; Escape ends the tour; focus then returns to where it was.
- The current element is outlined and scrolled into view (without smooth scrolling under reduced motion). Steps whose element is missing are skipped.
- Keep it to three to five steps. Anything a visitor must know belongs on the page itself.
- Events on `document`: `st:tour` at each step (`detail.step`, `detail.total`) and `st:tourend` (`detail.completed`). Use `st:tourend` to remember that the tour was seen. `Strand.tour.end()` closes it.
