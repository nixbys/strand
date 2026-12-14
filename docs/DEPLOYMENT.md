# Deployment

Strand is static files. Any web server or static host works. This page covers the headers, caching and hosting choices that keep a site fast and private.

## Headers

Send these on every HTML response:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
Strict-Transport-Security: max-age=63072000; includeSubDomains
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
X-Content-Type-Options: nosniff
Cross-Origin-Opener-Policy: same-origin
```

- The policy works with Strand as shipped: no inline styles or scripts from Strand ([details](FRAMEWORKS.md)). If your pages have inline scripts, give them hashes rather than `'unsafe-inline'`.
- Add the hosts you really embed to `frame-src` (for example `https://www.openstreetmap.org` for a map) and nothing else.
- Add `preload` to HSTS only once every subdomain serves HTTPS; it is hard to undo.

## Caching

- Files whose names carry a version or hash (`strand.core.min.css?v=…`, or a versioned folder): `Cache-Control: public, max-age=31536000, immutable`.
- HTML: `Cache-Control: no-cache`, so people get new pages while assets stay cached.
- Serve text with Brotli or gzip. Strand's size budgets are gzip sizes.

## Hosting

| Host | How |
|---|---|
| GitHub Pages | Push the built folder; set headers with a `<meta http-equiv>` CSP only, as Pages cannot send custom headers. |
| Netlify, Cloudflare Pages | Put the headers above in `_headers`. |
| nginx | `add_header` lines in the `server` block, plus `gzip_static on;` or Brotli. |
| Caddy | A `header` block; HTTPS is automatic. |

Self-host fonts and Strand itself. Loading them from a third-party CDN tells that CDN about every visit.

## Before going live

- Run the [checks](README.md#rules-and-checks) against your pages, not only the demo.
- Fill in the [error pages](../templates/errors/) and serve them for 404, 500 and the rest.
- Write an accessibility statement and a cookies page; the demo has examples of both.
