# Security

## Reporting a vulnerability

Report it privately: https://github.com/nixbys/strand/security/advisories/new (the "Report a vulnerability" button on the Security tab). Please do not open a public issue.

You can expect a first reply within 7 days and a fix or a plan within 30 days. Once a fix is released, the advisory is published with credit to the reporter unless you ask otherwise.

## Supported versions

The latest release gets security fixes. Strand is plain CSS and JavaScript loaded from your own site, so updating means replacing the files in `dist/`.

## Scope

Strand has no server component. The main risks are XSS where a page inserts untrusted HTML into a component, and theme imports. Imports are checked: colours must parse as colours, numbers are clamped to a range, and options such as density or heading type must be one of a fixed list; anything else is replaced with a default.
