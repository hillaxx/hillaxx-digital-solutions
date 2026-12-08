# HILLAXX AI — Sales Experience & Android Launcher Upgrade

## Included files
- `_worker.js` — AI sales-consultant instructions, safer conversation-history handling, bounded rate-limit fallback, and corrected conversation-summary eligibility.
- `hillaxx-ai.js` — concise goal-led chat experience, contextual follow-up buttons, improved launcher for Android/mobile, and conversation close notification.
- `_routes.json` — retained unchanged.

## Floating button / Android improvements
1. The mobile launcher now displays a navy-and-gold pill labelled **Talk to HILLAXX AI**, rather than shrinking to a generic “Ask AI” label.
2. It stays near the bottom-right corner with spacing for Android safe-area insets and a width limit for narrow screens.
3. A subtle gold glow gently draws attention without a distracting bounce.
4. After a short delay, first-time visitors in a browser session see one welcome prompt: “Need a website or business system? Tell me what you want to achieve — I’ll help you choose.” Tapping it opens the assistant. It appears once per session and respects reduced-motion preferences.
5. The chat panel remains positioned above the launcher area on mobile, preserving the existing mobile keyboard layout behaviour.
6. Desktop retains the full launcher label and existing chat panel behaviour.

## Conversation and backend improvements
1. The assistant is instructed to keep most replies to 1–3 short sentences (usually 20–55 words).
2. It asks one useful question at a time, remembers answers in the conversation, avoids repeating questions, and recommends based on the visitor's actual needs.
3. It focuses on business outcomes first: attracting customers, selling online, bookings and managing operations.
4. It handles price concerns, budget objections and next steps without pressure or invented discounts, promises or prices.
5. The chat opens with simple, goal-oriented choices and offers contextual next-step buttons after each answer.
6. The assistant remains transparent that it is AI; the enquiry review, explicit consent and visitor-controlled submission remain in place.
7. If Supabase conversation-history retrieval fails, the API returns a temporary error rather than risking an overwrite of saved conversation history.
8. If the durable rate-limit RPC fails, a bounded in-memory fallback provides best-effort burst limiting.
9. Eligible one-message conversations are not marked as notified before eligibility is checked.
10. Closing the chat calls the existing close endpoint so the configured conversation-summary workflow can run.

## Deployment
1. Back up the currently deployed files.
2. Replace the corresponding files in the existing Cloudflare Pages project with the files in this ZIP. Keep `_routes.json` at the same project location as before.
3. Do not reset, recreate or migrate the Supabase project. This upgrade makes no database schema changes.
4. Deploy through the existing project workflow.
5. Test the live site using the checklist below before announcing the upgrade.

## Post-deployment test checklist
- Open the website on Android at narrow and wide screen sizes; confirm the pill says “Talk to HILLAXX AI”, fits without clipping, and does not cover important controls.
- Wait several seconds in a fresh browser session; confirm the welcome prompt appears once, then tap it to open chat.
- Tap the launcher directly; confirm the chat opens and the welcome prompt disappears.
- Open chat with the Android keyboard; confirm the message field remains visible and the panel resizes correctly.
- Check desktop layout and keyboard accessibility.
- Test reduced-motion preference; confirm launcher glow and tip entrance animation are suppressed.
- Tap each starter choice and confirm a reply arrives.
- Ask about a published service and price; verify the answer matches approved package information.
- Reply with short answers such as “yes”, “cheaper”, and “WhatsApp”; verify the assistant follows context without repeating questions.
- Ask for a quotation; confirm the assistant collects missing details and presents a review card.
- Confirm no enquiry is submitted until the visitor ticks consent and taps Send enquiry.
- Confirm a successful submission displays a reference number.
- Close a conversation and check the configured owner notification workflow.
- Test temporary AI/network failure; confirm visitors can still use the enquiry form or WhatsApp.

## Important limitations
- This is a code-level upgrade, not a live production test. AI-provider behaviour, Supabase permissions, email delivery, mobile rendering and Cloudflare deployment must be verified in the deployed environment.
- The assistant still cannot read real Client Portal project records or display verified project progress. That requires a separate authenticated, permission-checked integration.
- The rate-limit fallback is isolate-local and best-effort. The configured Supabase RPC remains the durable limiter.
- Voice input/read-aloud, full visual package comparison, guided planner UI, and server-side idempotency for enquiry submission are not included in this release.
