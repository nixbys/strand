# Carousel

A row of slides. Load `strand.carousel` after core. Swiping and scrolling work without JavaScript (CSS scroll snap); the script adds the buttons, the slide count and arrow keys.

```html
<div class="st-carousel" aria-roledescription="carousel" aria-labelledby="stories-title" data-autoplay="8000">
  <div class="st-carousel-track" aria-label="Member stories">
    <figure class="st-carousel-slide">...</figure>
    <figure class="st-carousel-slide">...</figure>
  </div>
  <div class="st-carousel-controls">
    <button type="button" class="st-btn st-btn--icon" data-st-prev aria-label="Previous story"><i data-icon="chevron-left"></i></button>
    <span class="st-carousel-status">1 of 2</span>
    <button type="button" class="st-btn st-btn--icon" data-st-next aria-label="Next story"><i data-icon="chevron-right"></i></button>
    <button type="button" class="st-btn st-btn--sm" data-st-carousel-play aria-pressed="false">Pause</button>
  </div>
</div>
```

- Each slide becomes a group labelled "2 of 4". The status announces the slide when it changes by hand, and stays quiet while autoplay runs.
- Arrow keys move between slides when the track has focus (mirrored in right-to-left text). Next after the last slide goes back to the first.
- `--slide` sets the slide width (default `100%`, so one at a time); `--gap` the space between.
- **Autoplay** (`data-autoplay` in milliseconds) is off unless set. It pauses on hover and focus, never runs with reduced motion, and needs the pause button (WCAG 2.2.2). Prefer no autoplay: most visitors never see slide two either way, so put what matters first.
- `st:change` fires with `detail.index`; `Strand.carousel(el)` sets up a carousel added later.
