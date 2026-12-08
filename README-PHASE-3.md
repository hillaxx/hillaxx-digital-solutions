# HILLAXX AI — Phase 3 Upgrade Package

## Scope
This package upgrades the supplied Phase 2 deployment artifacts in place, without changing the existing API route contract, Supabase table schema, published knowledge catalogue, enquiry consent/review flow, email provider integration, or chat widget appearance.

## Included
- `_worker.js` — Phase 3 consultative discovery and sales-intelligence instructions added to the existing AI system prompt; request JSON bodies are now bounded while streaming rather than being fully buffered before the size check.
- `hillaxx-ai.js` — retained unchanged to preserve the current responsive Shadow DOM interface and enquiry review/consent experience.
- `_routes.json` — retained unchanged.
- `*.phase2-original` — byte-for-byte backups of all three supplied Phase 2 files for rollback/reference.

## Phase 3 behavior
The assistant is instructed to maintain a conversation-local business brief; diagnose the business workflow before recommending a solution; understand common sectors without assuming features; handle multi-intent and short Kenyan English/Swahili turns; recommend only from the approved catalogue; recognise buying readiness and objections without exposing lead scores; and require explicit enquiry intent plus the existing visitor review/consent action.

## Compatibility and data
- Existing routes remain `/api/chat`, `/api/enquiry`, `/api/close`, `/api/digest`, `/api/status`.
- No database migration or new table is included.
- No new customer profile is persisted. Discovery context remains within the current conversation history to avoid introducing a schema dependency.
- Existing catalogue and prices are preserved exactly as supplied in the Phase 2 Worker.
- No secrets are included or changed.

## Deployment
1. Keep a copy of the current production deployment and its current environment variables.
2. Review the diff between `_worker.js` and `_worker.js.phase2-original`.
3. Deploy the three active files using the same Cloudflare Pages/Functions build and routing setup currently in use. Do not deploy the `.phase2-original` files.
4. Run the smoke tests below against a staging deployment first.
5. Promote to production only after approval.

## Smoke-test checklist
- Open the widget on desktop and Android/mobile; verify launcher, panel, keyboard layout, close and clear controls.
- Test business discovery: e.g. a salon taking bookings through WhatsApp; a shop tracking stock manually; a school managing enquiries and records.
- Test short follow-ups: “both”, “cheaper”, “M-Pesa”, “not sure”. Confirm the assistant uses prior context and asks at most one useful question.
- Test a direct price question; verify prices match the published knowledge and are described as starting guide prices.
- Test an objection about budget; verify no invented discount, instalment, feature or delivery promise.
- Request a quotation; verify the review card appears only after required details are collected, and no enquiry is sent until the visitor checks consent and presses Send.
- Submit with consent; verify a single enquiry record/reference and email behavior using a controlled test environment.
- Test malformed JSON and oversized bodies; expect HTTP 400 and 413 respectively.
- Test same-origin protection and rate limiting.
- Verify `/api/status` and all existing service pages.

## Rollback
Restore `_worker.js.phase2-original`, `hillaxx-ai.js.phase2-original`, and `_routes.json.phase2-original` as the active files and redeploy the prior artifact set. No database rollback is needed because this package makes no schema changes.

## Limitations / not included
The uploaded `_worker.js` is a generated deployment bundle, not the original modular source tree. This package therefore patches the supplied bundle and does not reconstruct missing source modules or build tooling. No live Anthropic, Supabase, Resend, rate-limit RPC, email, or production browser integration test has been run. The existing rate-limit fallback, session-ID model, and enquiry duplicate race require a separate architecture-level review before claiming stronger guarantees; this upgrade does not silently change their production behavior.
