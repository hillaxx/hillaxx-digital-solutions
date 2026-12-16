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

## 16 Dec 2026
- Removed the mobile quick-action bar (WhatsApp, Start project, Services) on the homepage only.
- Added a visual refinement layer at the end of hx-lux.css (serif headings, gold primary buttons, tighter corners).
- Checked locally at 390px: index.html and websites.html, no page errors or sideways scroll. Not deployed; live chat, portal and forms not tested.
- Images, icons and client-intake.html are not in this package; add them from the current site.

## 16 Dec 2026 - chatbot knowledge
- Fixed: PDF page counts, checklist contents, delivery process (8 steps).
- Added: IWDA Treasurer disclosure, ILATU admin area, review edit/withdraw.
- Fixed routing so FAQ, terms, resources, profile, homepage and website-map sections reach the model.
- Tested offline with a stand-in model. Live model replies and Supabase brain entries not tested.

## 16 Dec 2026 - premium upgrade
- hx-premium.css/js: card depth and lighting, navigation underlines, button feedback, image reveal, statistic count-up, filter transition, desktop magnetic hero buttons, subtle hero movement. Works with hx-fade.js scroll and hero entrances.
- Website address changed to hillaxx-digital-solution.pages.dev in HTML pages and both PDFs. ILATU and IWDA project links unchanged.
- Admin pages, database, Supabase settings and upload code not edited. No SQL.

### Tested locally (Chromium, external services blocked)
- 12 non-admin pages at 360px, 1366px, reduced motion and JavaScript off: no page errors, sideways scroll or hidden headings/paragraphs.
- Homepage portfolio filter and image viewer.

### Needs live checking
- Android Chrome on a real phone, Safari, Firefox; speed; contact form; WhatsApp; chatbot replies; client portal; admin login; project upload and editing; images.

### Rollback
- Cloudflare > Deployments > previous deployment > Rollback.
