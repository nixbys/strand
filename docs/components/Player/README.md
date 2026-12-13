Media player for video and audio. Add `data-st-player` to a wrapper holding a native `<video>` or `<audio>` (with optional `<track kind="captions">`); controls are generated. Give a video `poster="..."` (a small WebP frame is a few KB) and `preload="metadata"`: the poster shows at once, before any video data loads, and phones that download nothing until play show it instead of a black box.

- Scrubber with buffered range, hover time tooltip, chapter segments (`data-chapters='[[seconds,"Title"],...]'`), pointer drag and keyboard seeking. Time, volume with hover slider, mute.
- Settings menu: subtitles, playback speed, quality (emits `st:quality`; wire to your streaming source), theater (toggles `data-theater` on the nearest `[data-st-theater-host]`), full screen, mini player (picture-in-picture).
- Keyboard when focused: Space/K, J/L (10s), arrows (5s, volume), M, F, C, T, I, 0-9, `<` `>` speed. Double-click sides skip 10s, centre toggles full screen. Controls auto-hide while playing and respect reduced motion.
- Events: `st:play`, `st:pause`, `st:ended`, `st:speed`, `st:theater`, `st:quality`. Instance API on `el.stPlayer`.
- Limits: it controls a native media element. Adaptive streaming (HLS/DASH), DRM and ads need a media library behind it.
- Pair with `st-watch` (player plus rail), `st-vcard` and `st-vgrid` for recommendations and video grids.
