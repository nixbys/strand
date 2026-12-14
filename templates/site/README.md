# Site files

Copy what your site needs to its web root and replace `example.com`, names and dates. Nothing here loads anything from another site.

| File | What it does |
|---|---|
| `robots.txt` | Tells search engines what to crawl and where the sitemap is. |
| `sitemap.xml` | Lists your pages for search engines. |
| `site.webmanifest` | Name, colours and icons used when the site is installed or added to a home screen. |
| `icon.svg` | Favicon that follows light and dark mode. Make PNG versions with `python3 tools/make-icons.py` (192 and 512 px, maskable 512 px, 180 px Apple touch icon). |
| `og-image.svg` | 1200 x 630 social share image. Export it as PNG or JPEG: most social sites do not accept SVG. |
| `feed.xml` | Atom feed for a blog, journal or changelog. Link it from the page head (see `../starter.html`). |
| `.well-known/security.txt` | How to report a security problem (RFC 9116). `Expires` is required; renew it before that date. |
| `.well-known/change-password` | Not a file: a redirect to your change-password page, so password managers can send people straight there. Examples below. |
| `humans.txt` | Who made the site. Optional. |
| `llms.txt` | A plain summary of the site for AI tools and readers. Optional. |
| `_headers` | Security and cache headers for Netlify and Cloudflare Pages. |
| `.nojekyll` | Empty file. On GitHub Pages published from a branch, it stops Jekyll from hiding files and folders that start with `_`. |
| `sw.js` | Service worker: shows `offline.html` when there is no connection. Optional. |
| `structured-data.html` | JSON-LD examples (organisation, article, breadcrumbs, product) to paste into a page head. |

## Redirect for `/.well-known/change-password`

- Netlify or Cloudflare Pages, in `_redirects`: `/.well-known/change-password /account/password 302`
- nginx: `location = /.well-known/change-password { return 302 /account/password; }`
- Apache: `Redirect 302 /.well-known/change-password /account/password`

## Other servers

For Apache, nginx, Node.js, IIS and others, the [HTML5 Boilerplate server configs](https://github.com/h5bp/server-configs) cover caching, compression, MIME types and security headers. With Strand, keep these:

- `Content-Security-Policy` without `'unsafe-inline'`: Strand works under a strict policy (its CI checks it).
- Long-lived caching only for files whose names change when their content changes (`strand.3f9a1c.css`, or `?v=` with the content hash).
- Fonts are in `fonts/` and served from your own site; no font service is needed.

GitHub Pages cannot set headers. There, add a `?v=` content hash to each stylesheet and script link, as the Strand demo does.
