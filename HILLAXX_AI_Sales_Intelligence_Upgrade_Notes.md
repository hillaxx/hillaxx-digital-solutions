# HILLAXX AI — Sales Intelligence Upgrade

## Included files
- `_worker.js` — sales-consultant instructions, buying-signal handling, natural lead qualification guidance, safer follow-up permission instructions, improved internal lead summary, and conversation-aware fallback replies.
- `hillaxx-ai.js` — relevant service-page presentation cards and service-page click tracking; updated welcome message; removed the expanded About/Privacy/contact disclosure panel while retaining enquiry and WhatsApp actions.
- `_routes.json` — retained unchanged.

## Four capability areas added
1. **Sales intelligence:** buying-signal recognition, needs-based recommendations, objection handling, simple value explanations and clear next steps.
2. **Lead qualification and follow-up discipline:** internal summaries now request lead temperature, observed buying signals and explicit follow-up permission. The assistant is instructed not to treat an internal chat summary as marketing consent. The existing enquiry review and contact-consent checkbox remain required.
3. **Sales presentation:** the chat can show a compact link card to the relevant published service page (websites, online stores, booking, business systems, Android apps or maintenance) and tracks clicks through the site's existing `window.track` hook if present.
4. **Relationship intelligence:** language matching including Swahili, patient and budget-aware guidance, no false human identity, and conversation-aware fallback discovery when the AI provider is unavailable.

## Preserved
- Existing Cloudflare Worker endpoints and `_routes.json` routing.
- Existing Supabase tables, records and data structures; no migrations or resets.
- Existing AI provider integration and approved service catalogue/prices.
- Existing enquiry preparation, review, explicit consent and submission workflow.
- Existing WhatsApp action and separate privacy notice link in the enquiry consent UI.
- Existing HILLAXX brand styling and mobile layout foundations.

## Important limitations
- This upgrade does not add automatic outbound marketing or reminder messages to visitors. A visitor's chat is not consent to marketing; the team should contact them about a project only after enquiry consent or an explicit contact request.
- Lead qualification is included in the internal AI conversation summary sent to the team. A separate CRM pipeline, admin lead dashboard, database-backed follow-up scheduler and conversion reporting system are not added because the current database schema and admin workflow were not provided/approved for changes.
- Service cards link to published service pages; they do not claim that concept portfolio items are live client systems.
- No database migration is included.

## Checks
- Node syntax check passed for `_worker.js` and `hillaxx-ai.js`.
- Static checks passed for removal of the About/Privacy disclosure panel, preservation of enquiry consent/privacy notice/WhatsApp actions, service card insertion and lead-summary instructions.
- `_routes.json` parsed successfully and ZIP integrity verified.

## Deployment
This is a source ZIP, not a live deployment. Back up the currently deployed project, replace the three corresponding files in the existing Cloudflare Pages/Worker project, and deploy through the existing workflow. Test a fresh chat on Android and desktop. Verify AI provider replies, fallback replies, Supabase persistence, owner email summaries and enquiry submission in the live environment.
