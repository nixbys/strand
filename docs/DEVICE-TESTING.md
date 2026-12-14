# Testing on real devices

CI runs every check in emulated browsers. Emulation misses what only real hardware does: the notch and home indicator, toolbars that shrink while you scroll, the on-screen keyboard covering a field, typing with an input method, and how a screen reader actually speaks the page. This walk-through covers those, about 30 minutes per device.

Last walk-through: December 2026, before 1.0, on all three platforms below, with no findings ([#1](https://github.com/nixbys/strand/issues/1)). Repeat it before each major release, and after any change to the app shell, forms or overlays.

Use the live demo, https://nixbys.github.io/strand/, on:

| Platform | Browser | Screen reader |
|---|---|---|
| iPhone or iPad | Safari | VoiceOver (Settings > Accessibility > VoiceOver) |
| Android phone | Chrome | TalkBack (Settings > Accessibility > TalkBack) |
| Mac or Windows | Safari on a Mac, any browser on Windows | VoiceOver on a Mac (Cmd+F5), NVDA on Windows |

Note anything that looks wrong, the page, and the device. One issue per problem, with a screenshot if you can.

## 1. Without a screen reader (phones)

Website: `index.html`, `pricing.html`, `article.html`, `signup.html`
- Scroll down and back up. The header stays put and nothing slides under the browser's address bar or covers the header.
- Rotate to landscape and back. Nothing is cut off at the sides (the notch) or bottom (the home indicator).
- On `signup.html`, tap each field. The keyboard must not cover the field you are typing in. The keyboard type should fit the field (email keyboard for email).
- On `login.html`, tap the password field with your password manager on. Its icon or suggestion bar must not cover the show-password button, and both must still work.
- Pinch to zoom to about 200%. Text reflows or the page scrolls; nothing overlaps.

Social app: `feed.html`, `chat.html`, `watch.html`
- The bottom navigation sits above the home indicator, and its icons are not clipped.
- In `chat.html`, type a message. The message box stays visible above the keyboard. Try an emoji, and if you can, a language with an input method (Japanese, Chinese, Korean): pressing Enter to choose a character must not send the message.
- Open a post's menu (the three dots), then scroll. The menu follows its button or closes; it never floats over the top bar.
- On `watch.html`, play the video, go full screen, rotate, and leave full screen.

Admin: `admin.html`, `admin-calendar.html`, `admin-tasks.html`, `admin-inbox.html`
- Open and close the side menu. The page behind does not scroll while it is open.
- On `admin-tasks.html`, drag a card to another column with your finger. Scrolling the page must still work when you are not dragging.

System settings (change, reload, then change back)
- Larger text (iOS: Display & Text Size; Android: Font size). Nothing overlaps or is cut off.
- Dark mode. The demo follows it on first visit.
- Reduce motion (iOS: Motion; Android: Remove animations). Sliding and fading stop.

## 2. With a screen reader (all three)

Do this on `index.html`, `feed.html` and `admin.html`, then the specific checks.
- Move through the page by headings, then by landmarks (header, navigation, main). Every page has one main heading and the order makes sense.
- Swipe (or Tab on a computer) through every control. Each one says what it is and what it does ("Like, button", not "button"). Icons alone are never announced as nothing.
- Open a menu or dialog. It is announced, focus moves into it, and closing it puts focus back on the button you used.
- On `feed.html`, post something. The "Posted" message is read out without you moving to it.
- On `admin-calendar.html`, move between days with the arrow keys (computer) or swipe (phone). Each day reads its date and its events.
- On `signup.html`, submit the form empty. Each error is read out and tied to its field.

## Afterwards

File each problem as a separate issue, then tick the device in issue #1.
