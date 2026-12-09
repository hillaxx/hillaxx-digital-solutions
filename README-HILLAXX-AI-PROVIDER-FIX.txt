HILLAXX AI — PROVIDER RECOVERY + UNRESTRICTED CONVERSATION
Build: 2026-12-09.3

WHY THE CHATBOT WAS SHOWING “AI ASSISTANT IS TEMPORARILY UNAVAILABLE”
The Worker had invalid Anthropic model identifiers in its fallback chain:
- claude-haiku-5-5
- claude-haiku-4-5
- claude-sonnet-5-5
These were not valid current API model IDs. If the Cloudflare Workers AI binding was
unavailable or failed and the Worker fell back to Anthropic, the fallback requests
could not succeed. The visitor-facing widget then displayed its generic unavailable
message. This is consistent with the screenshot; the actual live provider error must
still be confirmed using the built-in health check after deployment.

WHAT CHANGED
- Replaced the invalid Anthropic model IDs with documented current IDs:
  claude-haiku-4-5-20251001, then claude-sonnet-5.
- Kept the valid Cloudflare Llama 3.3 70B primary model and updated the 8B fallback
  to @cf/meta/llama-3.1-8b-instruct-fast.
- Kept provider fallback: Workers AI first when bound, Anthropic when configured.
- Removed the hard 60-user-message conversation cutoff.
- Preserved request rate limits, same-origin checks, message size validation,
  anti-spam controls, enquiry consent checks and existing Supabase integration.
- Corrected browser fallback history so it sends user and assistant roles, not only
  user messages.
- Added build ID 2026-12-09.3 to API response header and chat JSON.
- Preserved existing routes and website integration; updated widget cache version.

DEPLOYMENT
1. Back up the existing GitHub repository.
2. Extract this ZIP.
3. Replace ONLY these four files in the existing repository root:
   _worker.js
   hillaxx-ai.js
   index.html
   _routes.json
4. Do not delete other website files.
5. Commit and push to the existing GitHub repository connected to Cloudflare Pages.
6. Wait for Cloudflare Pages to report a successful deployment.
7. Open the website in a private/incognito tab or clear the browser cache.

POST-DEPLOYMENT HEALTH CHECK
Open this URL in a browser:
https://hillaxx-digital-solution.pages.dev/api/status?check=ai
Expected result includes {"ai":"WORKING", ...}.
If it returns {"ai":"FAILING","reason":"..."}, share that exact JSON response.
The diagnostic does not expose API keys or secrets and is rate-limited.

BUILD VERIFICATION
A successful chat response should include:
- HTTP response header: x-hillaxx-ai-build: 2026-12-09.3
- JSON field: build: "2026-12-09.3"

CAPACITY CLARIFICATION
There is no fixed total message count that ends a conversation. Rate limits still apply:
- 30 chat requests per IP per 10 minutes
- 1,000 chat requests website-wide per hour
- 5 enquiries per IP per hour
- 2,000 characters per visitor message
The model context uses the latest 24 messages; the saved rolling transcript retains
up to 100 messages. This does not terminate the conversation, but older history is
not kept indefinitely in the rolling transcript. Provider, Cloudflare and Supabase
quotas and usage costs still apply.

PRESERVATION
No Supabase schema, customer records, RLS policies, database URLs, service-role keys,
API keys, or other secrets were changed or included in this package.
