HILLAXX AI — PHASE 5 DEPLOYMENT OVERLAY
Opening message update

Files:
- _worker.js       Cloudflare Pages Functions Worker entry point
- hillaxx-ai.js    Browser chat widget

IMPORTANT:
This is a two-file deployment overlay, not a complete copy of the HILLAXX website.
Keep all other existing website files and configuration unchanged.

Deployment:
1. Back up the current deployed _worker.js and hillaxx-ai.js.
2. Replace the existing _worker.js with the one in this ZIP at the same path.
3. Replace the existing hillaxx-ai.js with the one in this ZIP at the same path.
4. Commit and deploy the existing Cloudflare Pages project using its normal build settings.
5. Open the site in a private/incognito browser tab or clear the site's cache.
6. Confirm the chat opens with this exact message:

Hi! I’m HILLAXX AI. You can ask me questions, explore ideas, learn something, get help with a task or discuss a business or technology challenge. What would you like to work on?

7. Check /api/status and /api/status?check=ai after deployment.

Do not change Supabase SQL, secrets, bindings, routes, or other project settings as part of this file replacement.
This package has not been deployed to the live site.
