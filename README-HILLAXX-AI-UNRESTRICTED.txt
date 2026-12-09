HILLAXX AI — UNRESTRICTED CONVERSATION CAPACITY
Build: 2026-12-09.2

PURPOSE
Remove the fixed per-conversation message-count cutoff while retaining the existing
security, anti-abuse, AI-provider and enquiry safeguards.

WHAT CHANGED
- Removed the Worker hard stop at 60 visitor messages per conversation.
- Removed the frontend's special conversation-limit error message.
- The active chat can continue beyond 60 messages without forcing a new session.
- Browser recovery cache now retains the latest 100 message bubbles (bounded to avoid
  exhausting sessionStorage); the active in-page conversation continues normally.
- Supabase conversation JSON retains the latest 100 message records, preserving the
  existing schema and preventing an indefinitely growing JSONB row.
- AI prompt context continues to use the latest 24 stored messages. This is a model
  context window, not a conversation message-count ceiling.
- Browser fallback context now sends both visitor and assistant messages with their
  correct roles, rather than sending only visitor messages.
- Added build marker 2026-12-09.2 to API response headers and chat JSON for deployment
  verification.
- Homepage chatbot script cache version updated to 20261209-2.

SECURITY AND COST CONTROLS RETAINED
- 30 chat requests per IP per 10 minutes.
- 1,000 chat requests website-wide per hour.
- 5 enquiry submissions per IP per hour.
- 2,000-character individual visitor message limit.
- Existing same-origin validation, request-body size limits, spam/rate limiter,
  consent validation, honeypot, duplicate enquiry checks, secrets handling,
  AI-provider fallback and Supabase integration are retained.
- No database schema, Supabase records, RLS policies, keys or secrets were changed.

IMPORTANT CAPACITY CLARIFICATION
There is no fixed number of visitor messages that ends a conversation. However, this
is not unlimited infrastructure or unlimited AI usage. The existing request rate limits,
message-size limit, 24-message AI context window and 100-message rolling transcript/cache
are retained for security, model context and storage performance. Older transcript entries
fall out of the rolling 100-message saved history; customers can still continue chatting.
AI provider quotas, Cloudflare quotas and Supabase capacity remain applicable.

DEPLOYMENT
1. Back up the existing GitHub repository.
2. Extract this ZIP.
3. Replace ONLY these four files in the existing repository root:
   _worker.js, hillaxx-ai.js, index.html, _routes.json
4. Do not delete or replace any other website files.
5. Commit and push to the existing GitHub repository connected to Cloudflare Pages.
6. Wait for a successful Cloudflare Pages deployment.
7. Open the website in a private/incognito browser window or clear site cache.

PRODUCTION VERIFICATION
Send a chat message and inspect the POST /api/chat response:
- Response header: x-hillaxx-ai-build: 2026-12-09.2
- JSON field: build: "2026-12-09.2"
Then send more than 60 messages in the same chat session. The chatbot should not return
conversation_limit or force a restart. Rate limits still apply if messages are sent too fast.

FILES
- _worker.js: Cloudflare Worker changes.
- hillaxx-ai.js: widget history/fallback changes.
- index.html: versioned widget script URL.
- _routes.json: retained existing API routing.
- TEST-REPORT.txt: local verification results and production checks still required.
- SHA256-MANIFEST.txt: integrity hashes for package files.
