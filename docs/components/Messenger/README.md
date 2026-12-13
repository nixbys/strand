`Strand.messenger(host, {me, hue, channels})`. Each channel `{id, name, kind: "dm"|undefined, topic, unread, members: [[name, hue]], msgs: [{who, hue, t, day, text, rx}]}`.

- Three panes: conversations, thread, details. Under 1100px the details pane hides; under 760px it becomes list then chat with a back button.
- Sending appends a message, DMs and channels with `autoreply: 1` answer after a typing indicator, switching clears the unread badge, and reactions toggle per user.
- Events: `st:send`, `st:message`, `st:channel`. `host.stUnread()` returns the total unread count.
- Wire `st:send` to your backend; the component keeps no state beyond the data you pass.
