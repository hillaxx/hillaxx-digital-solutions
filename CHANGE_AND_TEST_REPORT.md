# Premium upgrade report, 16 Dec 2026

## Changed (layered on the existing site)
- hx-lux.css: layered cards, hover lift, founder glass panel, hero background and type, focus outlines, filter highlight.
- Figures strip (5 solution types, 8 process steps, 3 selected projects) with count-up.
- hx-fade.js: 600ms one-time reveals, image blur-in; page cross-fade where supported.
- Earlier: case studies, swipe viewer, image compression in portal admin.
- Forms' HTML unchanged. No database, authentication or security policy changes.

## Passed (headless Chromium, no network, images missing or replaced by placeholders)
- 14 pages at 390px and 1366px: no script errors or sideways scroll
- Portfolio filters; enquiry form opens and blocks an empty submission
- Reduced motion and JavaScript-off: home heading and figures visible
- JavaScript syntax

## Not verified
- Real images, sending an enquiry, portal sign-in, Supabase data, uploads and compression
- Speed score, screen reader, real phones, live hosting

## Chatbot added
- Newer home page used as the base. _worker.js and hillaxx-ai.js included unchanged.
- Widget on public pages (not portal or admin pages).
- PASS: syntax; widget opens at phone width and shows a MOCK reply; static page served by worker; cross-site chat request refused (403).
- NOT VERIFIED: real AI replies, languages, enquiry storage, email, rate limits, Cloudflare bindings.
