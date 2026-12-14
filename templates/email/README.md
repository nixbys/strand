# Email templates

Transactional emails: confirm an email address, reset a password, a receipt, and a notification. Each has an HTML file and a plain-text file; send both (multipart/alternative).

Fill the `{{placeholders}}` with your template engine. `{{#items}}...{{/items}}` repeats for each line of a receipt (Mustache syntax; adapt it to yours).

| Placeholder | Used for |
|---|---|
| `brand`, `address` | your name and postal address (the footer) |
| `lang`, `dir` | the reader's language and text direction (`ltr` or `rtl`) |
| `accent`, `on_accent`, `accent_ink` | button colour, its text colour, link colour (from your tokens; check contrast) |
| `name` | the reader's name |
| `action_url`, `action_label` | the main link and its button text |
| `expires` | how long a link works, such as "1 hour" |
| `reference`, `date`, `item`, `price`, `total` | receipt details |
| `title`, `summary`, `settings_url` | notification details |

Built for email clients rather than browsers: table layout, inline styles, a dark mode, no web fonts, no images needed, and the link written out under every button. There are no tracking pixels and no rewritten links. Keep it that way: transactional email should not track the reader.
