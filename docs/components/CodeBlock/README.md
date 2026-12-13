# CodeBlock

A framed, copyable code sample with a mono filename or label.

**The consumer provides** the code in a `pre` with an id, and a copy button whose `data-st-copy` points at that id. Wrap syntax in `.t-k` (keyword), `.t-f` (function), `.t-s` (string), `.t-n` (number), `.t-c` (comment); every one meets 4.5:1 on `surface-sunken` in both themes.

- On copy the button reads "Copied" with a check for 1.6 seconds, then restores.
- Show commands as plain text lines with no prompt character, so they paste cleanly.
- Use `code.st-inline` for inline code; keep it under four words.
