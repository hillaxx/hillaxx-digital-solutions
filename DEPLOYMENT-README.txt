HILLAXX AI — PHASE 6 UNIVERSAL INTELLIGENCE
Deployment review overlay | Build 2026-12-10.15 (revision 2)

THIS ZIP (hillaxx-ai-phase6-rev2-deployable.zip) CONTAINS RUNTIME FILES ONLY
_worker.js, hillaxx-ai.js, index.html (one-line change: script reference now hillaxx-ai.js?v=20261210-14), this README and the manifest.
The test tools are in the separate test-kit ZIP so that they are never published on the website.
index.html in this ZIP is the file you supplied with exactly one line changed. If your repository's index.html has changed since,
make the same one-line edit there instead of replacing the file.
DEPLOY TO STAGING FIRST. Do not deploy to production until the live acceptance report has been reviewed and approved.

PACKAGE CONTENTS
- _worker.js              Active Cloudflare Pages Worker / AI orchestration
- hillaxx-ai.js           Browser chat widget
- DEPLOYMENT-README.txt   Deployment and preservation instructions
- PHASE6-TEST-REPORT.txt  Local static and mocked checks; not a live AI evaluation
- test_phase6_live.cjs    50-scenario live acceptance runner (staging first; see TEST-INSTRUCTIONS.txt)
- TEST-INSTRUCTIONS.txt   How to run the live runner safely

WHAT PHASE 6 IMPROVES
- Continuous conversation handling: acknowledgements, returning greetings, follow-ups and corrections.
- Better answer-length selection for short-worded but substantive questions.
- Less repeated company introductions and repeated answer content.
- More cautious founder/company fact handling; no inferred biography or pronouns.
- More complete answers with larger but bounded response budgets and no misleading routine “reply continue” footer.
- Company knowledge sections are included selectively for relevant questions to reduce prompt overhead on unrelated tasks.
- General-purpose tasks remain in scope; HILLAXX sales discovery is used only when relevant.
- Widget service cards and follow-up chips are less likely to interrupt unrelated conversation.

REVISION 2 CORRECTIONS (local code changes only; nothing deployed)
- Habari, Jambo, Hujambo, Mambo, Niaje, Vipi, Poa and Sasa are now treated as greetings, before the acknowledgement rules.
- A returning visitor who says Hi/Hello/Hey/Good morning gets a natural returning greeting instead of an acknowledgement.
- "How are you?" and "Uko aje" now answer naturally and say that HILLAXX AI is an AI assistant.
- hillaxx-ai.js: follow-up chips are also suppressed after the new greetings.
- This revision has its own build ID (2026-12-10.15-phase6-rev2-staging) and brain version (2026-12-10-phases0-6-universal-conversation-r2), so /api/status identifies it. If an earlier widget was ever served from the same origin, change the ?v= value in index.html so browsers fetch the corrected widget.

EXACT OPENING MESSAGE (PRESERVED)
Hi! I’m HILLAXX AI. You can ask me questions, explore ideas, learn something, get help with a task or discuss a business or technology challenge. What would you like to work on?

DEPLOYMENT
1. Back up the current _worker.js and hillaxx-ai.js.
2. Replace the existing _worker.js with this package's _worker.js at the same path.
3. Replace the existing hillaxx-ai.js with this package's hillaxx-ai.js at the same path.
4. In the existing index.html, find the script reference that loads hillaxx-ai.js and update its version query string (cache-buster) to a new value, for example:
   hillaxx-ai.js?v=20261210-14
   Do not replace or rebuild index.html from this overlay; preserve the rest of the website.
5. Commit and deploy through the existing Cloudflare Pages project and existing build settings.
6. Test in a private/incognito browser tab. Confirm the exact opening message above.
7. Check /api/status and /api/status?check=ai. The status endpoint should report build 2026-12-10.15-phase6-rev2-staging and the brain version 2026-12-10-phases0-6-universal-conversation-r2.

PRESERVATION / SAFETY
- No SQL migrations or Supabase schema/RLS changes are included or required for this Phase 6 code update.
- Preserve existing Cloudflare bindings, secrets, routes, Supabase configuration and Resend configuration.
- Preserve the strict pricing gate, enquiry review/consent flow, rate limits, origin checks and server-side secrets.
- Phase 4 remains policy-only. This package does not implement autonomous external communications, bookings, customer-record updates, payments, refunds, destructive actions or deployments.
- This is a focused deployment overlay, not a complete website repository.
- This package has not been deployed. No production system or database was changed while preparing it.
- test_phase6.cjs         Repeatable local deterministic/static test helper
- PHASE6-50-SCENARIO-ACCEPTANCE-MATRIX.txt 50-case staging acceptance plan
