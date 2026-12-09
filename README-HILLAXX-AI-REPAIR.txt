HILLAXX AI — REPAIRED DEPLOYMENT PACKAGE
Build: 2026-12-09.1

CONTENTS
- _worker.js       Cloudflare Pages Worker: corrected chat history, repeat-response filtering, build identifier.
- hillaxx-ai.js    Chat widget: sends role-preserving recent conversation context.
- index.html       Existing homepage with an explicit, versioned chatbot script include.
- _routes.json     Existing API route configuration (unchanged).
- TEST-REPORT.txt  Local verification results and remaining live checks.

DEPLOYMENT
1. Back up the current GitHub repository/production files first.
2. In the repository root, replace ONLY these four files with the matching files in this package:
   _worker.js, hillaxx-ai.js, index.html, _routes.json
3. Do not delete or replace other site files. Keep conversion.js, portal-config.js,
   service pages, PDFs, CSS, images, SQL, Supabase configuration and all other assets.
4. Commit and push to the existing GitHub repository connected to Cloudflare Pages.
5. Wait for the Cloudflare Pages deployment to finish successfully.
6. Open the site in a private/incognito browser window, or clear the site's cached data,
   then test the chatbot. The index references hillaxx-ai.js?v=20261209-1 to refresh the widget.

WHAT WAS FIXED
- Browser fallback conversation context now includes both visitor and assistant messages
  with their correct roles. Previously the frontend sent only visitor messages and the
  Worker converted every fallback item into a user message.
- Repeated-response filtering now considers short sentences, including short greetings.
- Stale small-talk openers can be removed even when they are the only sentence.
- Quick replies now pass through the same repetition/polishing checks as AI-generated replies.
- The Worker adds x-hillaxx-ai-build: 2026-12-09.1 to responses and includes the build
  value in /api/chat JSON responses so the active deployed version can be verified.
- The homepage explicitly loads the versioned chatbot widget. The widget's global one-time
  guard prevents duplicate initialization if another existing script also loads it.

PRESERVATION
No Supabase schema, records, RLS policies, credentials, API secrets, enquiry workflow,
pricing knowledge base, service pages, or other website assets were intentionally changed.
No secret key is included in this package. Keep Cloudflare environment variables configured
as they are today; never paste service-role keys into frontend files or GitHub.

LIVE VERIFICATION
After deployment, test:
1. "How are you?"
2. "I need your help"
3. "I need to know more about this website"
4. "What services do you offer?"
5. A follow-up referring to something said in step 4.

For the first three messages, expected replies should progress from greeting, to help discovery,
to a company introduction—not repeat the same "I'm doing well" greeting. In the browser's
Network panel, inspect POST /api/chat and confirm response header:
  x-hillaxx-ai-build: 2026-12-09.1
The JSON response also includes build: "2026-12-09.1".

LIMITATION
The separate /conversion.js file was referenced by index.html but was not among the supplied
files. It was left untouched. The homepage now directly loads hillaxx-ai.js as well, and the
widget's one-time guard protects against duplicate initialization. If the live site still
serves an older Worker after this package is deployed, inspect the Cloudflare Pages deployment
commit and confirm the request is reaching this site's _worker.js.
