# HILLAXX AI — Consolidated Phases 0–4 (GitHub Review Package)

**Package date:** 2026-12-09  
**Application source baseline:** consolidated Phase 0–4 brain policy + Phase 2 cumulative Worker + existing frontend  
**Release status:** GITHUB REVIEW / INTEGRATION CANDIDATE — NOT PRODUCTION-DEPLOYABLE YET

## What is included

- Phase 0: baseline audit and preservation constraints.
- Phase 1: conversation-intelligence Worker implementation and original tests/report.
- Phase 2: problem-solving Worker implementation and original tests/report. Phase 2 is the latest cumulative source package available and contains the Phase 1 conversation brief/intent logic.
- Phase 3: the professional conversational behaviour already present in the cumulative Worker prompt (adaptive answer length, context, corrections, natural tone, language matching, uncertainty and pricing controls), plus a separate static acceptance test. There was no independently versioned Phase 3 source ZIP, so this package does not pretend a separate Phase 3 code release existed.
- Phase 4: action-automation architecture, permission register, API proposal, threat model and test plan. The Worker brain now includes the Level A/B/C permission policy and strict action/confirmation boundaries. **Design/policy only; no live action engine or action API is implemented.**
- Integrated brain: `_worker.js` now carries explicit Phase 1–4 operating instructions, Phase 3 adaptive response quality, and Phase 4 permission safeguards. Build ID: `2026-12-09.9-phases0-4-integrated-brain`; brain version: `2026-12-09-phases0-4-integrated-r1`.

## Important release boundary

This is a review-ready GitHub source overlay, not a complete copy of the entire HILLAXX website repository. It contains the three assistant-related source files (`_worker.js`, `hillaxx-ai.js`, `index.html`) and phase evidence. It does not include all unrelated site assets, `_routes.json`, Wrangler/Cloudflare configuration, Supabase migrations, secrets or environment settings. Do not replace the entire existing repository with this ZIP.

The Phase 4 design must not be represented as working automation. Level B actions (external communications, support/enquiry submissions, appointment requests/changes and customer-record updates) still require explicit confirmation for each individual action. Phase 4 runtime implementation, durable pending-action/audit storage, identity/authorization design decisions, provider adapters and security testing remain release blockers. Level C operations remain human/operator-controlled.

## Local verification

Requires Node.js. From this package root run:

```bash
node --check _worker.js
node --check hillaxx-ai.js
node tests/TEST-PHASE1.js
node tests/TEST-PHASE2.mjs
node tests/TEST-PHASE3-STATIC.mjs
node tests/TEST-PHASE4-DESIGN.mjs
node tests/TEST-BRAIN-INTEGRATION.mjs
```

These are local helper, static and design-integrity checks. They do not prove live Cloudflare Workers AI, Supabase, email, browser, real customer or production behaviour.

## GitHub review instructions

1. Back up the existing repository and create a review branch.
2. Extract this ZIP outside the repository first and inspect the diff.
3. Copy only the three assistant source files into the matching existing repository paths. Keep all other website assets and the existing `_routes.json` unchanged unless a separately reviewed requirement proves otherwise.
4. Commit to the review branch; do not merge or deploy until all release blockers are closed and the owner explicitly approves deployment.
5. Never commit `.env` files, Supabase service-role keys, Resend tokens, `DIGEST_TOKEN`, or other secrets. Keep existing secret names/configuration unchanged.
6. Run the local tests and a staging integration suite.

## Preserved boundaries

- Existing same-origin/API validation, rate limiting and enquiry consent workflow remain in the Phase 2 baseline.
- Existing Workers AI + deterministic knowledge fallback architecture is retained; no paid AI provider was added.
- Approved knowledge and strict price-display policy are retained.
- No SQL, Supabase schema/RLS, Cloudflare settings, secrets, live data or production deployment was changed.

## Phase-by-phase verification status

| Phase | Included | Verification in this package | Runtime status |
|---|---|---|---|
| 0 — Baseline | Audit | Audit and preservation review | Audit only; live infrastructure not inspected |
| 1 — Conversation intelligence | Worker source + test | 13 helper tests, syntax checks | Local only |
| 2 — Problem solving | Worker source + test | 19 helper/static checks, syntax checks | Local only |
| 3 — Professional conversation | Existing Worker prompt + acceptance test | Static prompt assertions | Not live-model quality validated |
| 4 — Action automation | Brain policy + architecture and security design | 7 design checks + 12 integrated-brain checks | Policy/design only; execution engine not implemented |

**Final decision:** This ZIP can be uploaded to a GitHub review branch for source review. The Worker brain contains the combined Phase 1–4 reasoning and authority policies. It is not a finished production deployment package until Phase 3 live model/browser tests and Phase 4 runtime implementation/security tests are completed and approved.
