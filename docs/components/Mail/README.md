`Strand.mail(host, {folders, messages})`. Messages are `{id, folder, from, hue, subject, time, unread, star, body: [paragraphs]}`.

- Opening a message marks it read; star toggles in place; Archive and Delete move to those folders.
- Under 760px it shows folders as a strip, then list, then reading view with a back button.
- Events: `st:read`, `st:compose` (Reply), `st:mail-action`. `host.stAdd(message)` prepends to the inbox.
- Works for any inbox-shaped workflow: support tickets, notifications, approvals, applications.
