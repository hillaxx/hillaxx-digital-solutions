# HILLAXX AI — Conversational Intelligence & Cleaner Chat Panel

## Included
- `_worker.js` — strengthened sales-consultant instructions and conversation-aware fallback discovery.
- `hillaxx-ai.js` — removes the expanded About/Privacy/contact disclosure panel and its info button; makes the Android chat panel more compact.
- `_routes.json` — retained unchanged.

## Conversation improvements
- The assistant is instructed to respond directly to the visitor's latest answer before asking its next question.
- It should remember details already supplied and ask only for the next missing detail.
- It should not repeat the same generic business-type question after a visitor has answered.
- Fallback replies now use recent conversation history. For example, “Kiosk” leads to “Kiosk — got it. What products or services do you offer?” rather than a generic repeated response.
- Goal-specific follow-ups ask about customer discovery, WhatsApp orders, stock, sales records or online selling as appropriate.
- Ordinary discovery replies no longer append WhatsApp and email details. Contact details remain available when a visitor asks for them or a real connection failure occurs.
- Thank-you replies no longer turn into unsolicited contact pitches.

## Chat panel / disclosure change
- Removed the About & privacy information button and the full text block requested by the owner.
- Retained the compact enquiry and WhatsApp actions in the chat footer.
- The site’s separate privacy notice page and existing enquiry consent/review flow have not been deleted or changed.
- Reduced the mobile chat panel height to approximately 68% of the viewport (maximum 560px), so more of the portfolio remains visible while the chat is open.
- Android keyboard-aware layout logic remains in place.

## Preserved
- Cloudflare Worker routing and `/api/*` endpoints.
- Supabase conversation and enquiry data structures; no database migration or reset.
- Approved service catalogue and prices.
- AI provider integration, rate limiting, conversation summaries and notifications.
- Enquiry review and explicit consent before submission.
- Existing HILLAXX branding, WhatsApp contact and email actions.

## Checks performed
- JavaScript syntax checks for `_worker.js` and `hillaxx-ai.js`.
- Static checks confirming the requested disclosure text and info-button references are absent from the widget source.
- ZIP integrity check.

## Deployment and testing
This is a source-code upgrade, not a live deployment. Back up the currently deployed files, replace the three corresponding files in the existing Cloudflare project, and deploy using the existing workflow. Test a fresh conversation on Android and desktop. Existing conversations may still display their previously saved messages; start a new chat using the refresh icon to test the new conversation behaviour.

The AI model’s live response quality, Cloudflare runtime, Supabase persistence, email delivery and mobile rendering still require post-deployment testing.
