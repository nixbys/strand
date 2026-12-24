Parts for a site built around video, on top of the [Player](../Player/README.md). The `video` module is opt-in and is not in `strand.all`: load `strand.video.min.css` and `strand.video.min.js` after the player files. The demo site uses the playlist panel and Save on its watch page, and the reorderable list on its playlist page.

- Playlist panel: `<section class="st-playlist" data-st-playlist id="pl-basics" data-player="#vid">` with a `<header>` (an `<h2>` and `<small data-st-pl-pos>`) and an `<ol>` of `<li><a href="...">` rows. Mark the current row with `aria-current="page"` on its link. Each link holds a `.st-thumb` (add `<span class="st-dur">3:42</span>` for the length) and a `<div>` with `<b>` title and `<small>` channel.
  - The module adds previous, next, loop and shuffle buttons to the header, writes "3 of 12" into `data-st-pl-pos`, and scrolls the list (not the page) to the current row.
  - Loop and shuffle last for the browser tab, per playlist `id` (sessionStorage, nothing leaves the browser). When the player named by `data-player` ends, the next video starts; `data-autoplay="off"` turns that off.
  - Previous and next follow the row's link. The cancelable `st:playlist` event fires first with `{ index, item, href, reason }` (`reason` is `prev`, `next` or `ended`): call `preventDefault()` to load the video in place, then `el.stPlaylist.select(index)` to mark it current. `el.stPlaylist.index()` gives the current position.
- Reorderable list: `<ol data-st-sortable aria-label="Videos in this playlist">` with `<li data-name="Title">` rows. Each row gets a grip and move up and move down buttons.
  - Pointer: drag the grip (`touch-action: none` on the grip only, so the page still scrolls on a phone).
  - Keyboard: focus the grip, then the up and down arrows move the row; Home and End move it to the start or the end. Focus stays on the grip.
  - The up and down buttons move a row without dragging (WCAG 2.5.7). They are left out of the tab order because the grip already does this from the keyboard.
  - Each move is announced ("Title, position 3 of 6") and fires `st:reorder` with `{ item, from, to }`; save the order there.
  - Inside `.st-plpage` the list sits next to a `.st-plcover` panel (cover `.st-thumb`, `<h1>`, description, actions) that stays in view on wide screens and stacks above the list on narrow ones.
- Save to playlist: a `<dialog class="st-modal st-save" id="save">` opened by any `data-st-open="#save"` button. Put the playlists in `<div class="st-save-list" role="group" aria-label="Playlists">` as `<label class="st-choice"><input type="checkbox"><span>Watch later</span></label>` rows, Watch later first.
  - Ticking or clearing one fires `st:save` with `{ name, saved }` and shows a toast.
  - An optional `<form class="st-save-new">` with one text input (named with `aria-label`) adds a new playlist, already ticked.
- Queue and mini player: a button with `data-st-queue-add data-src data-title data-href data-poster` adds a video to the queue. Put it beside a card, not inside a link: wrap the card and the button in `.st-vq` to place the button on the thumbnail. It fires `st:queue` with `{ item, length }`.
  - On a page with no main player, the module shows a mini player for the video the reader left part-way, or the first queued one. It opens paused at the second the reader stopped: nothing plays with sound until they press play. Play and pause, next in queue, and close (which also clears the queue) are buttons; Escape closes it too. The title links back to the full page, which resumes at that second.
  - On wide screens it is a card in the start corner, clear of the toasts; on phones it is a bar along the bottom, above a bottom bar or + button, and toasts move up above it.
  - The watch page player remembers where the reader stopped (`data-resume="off"` turns this off). Queue and position live in sessionStorage, so they end with the browser tab and never leave the browser.
  - Limit: sound cannot carry on across a full page load. For unbroken playback the site has to change pages without reloading (a single-page app).
- Short vertical videos: `<section class="st-shorts" data-st-shorts aria-roledescription="carousel" aria-label="Shorts">` around a focusable `.st-shorts-track` of `<article class="st-short" aria-label="1 of 6" data-title="...">` items, each with a `<video width height>` (and a captions `<track>`), an optional `.st-short-info` and `.st-short-actions`.
  - Native scrolling and snapping move between shorts: swipe, wheel, or the arrow keys on the focused track. One short fills the track, and a scroll stops at each one.
  - Only the short on screen plays, muted and looped, and only while the feed is in view. When the reader asks for reduced motion nothing starts by itself; a tap or K plays it.
  - The module adds previous and next, sound and captions buttons (beside the video, or across its top on phones) and a play and pause button over each video. On the focused track K or Space plays and pauses, M toggles sound, C captions. Captions start on.
  - After scrolling settles, "Short 2 of 6: Title" is announced.
  - Give the first video `preload="metadata"` and the rest `loading="lazy" preload="none"`, so only the first downloads at load. `--st-shorts-offset` (default 120px) is the space above the feed that the track leaves for the page header.
- Icons: the module adds `skip-back`, `skip-next`, `repeat`, `shuffle` and `grip` to `Strand.icon()`. Media icons are not mirrored in right-to-left text.
- Limits: the module keeps no playlists itself. Store them, and the order and saved state from the events, on your server.

<!-- reference:start -->
## Reference

Everything this page uses, generated by `node tools/reference.mjs --write` (Notes are kept when it runs again).

| Name | Kind | Values | Notes |
|---|---|---|---|
| `st-choice` | class |  |  |
| `st-dur` | class |  |  |
| `st-modal` | class |  |  |
| `st-playlist` | class |  |  |
| `st-plcover` | class |  |  |
| `st-plpage` | class |  |  |
| `st-save` | class |  |  |
| `st-save-list` | class |  |  |
| `st-save-new` | class |  |  |
| `st-short` | class |  |  |
| `st-short-actions` | class |  |  |
| `st-short-info` | class |  |  |
| `st-shorts` | class |  |  |
| `st-shorts-track` | class |  |  |
| `st-thumb` | class |  |  |
| `st-vq` | class |  |  |
| `data-st-open` | attribute | `#save` |  |
| `data-st-pl-pos` | attribute |  |  |
| `data-st-playlist` | attribute |  |  |
| `data-st-queue-add` | attribute |  |  |
| `data-st-shorts` | attribute |  |  |
| `data-st-sortable` | attribute |  |  |
| `st:playlist` | event |  |  |
| `st:queue` | event |  |  |
| `st:reorder` | event |  |  |
| `st:save` | event |  |  |
| `Strand.icon` | JS |  |  |
<!-- reference:end -->
