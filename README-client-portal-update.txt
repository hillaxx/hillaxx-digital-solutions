HILLAXX DIGITAL SOLUTIONS — CLIENT PORTAL UPDATE

Included file: client-portal.html

What was corrected:
- Client project updates now display the project stage, update summary, completed work, current work, next milestone, and any action required from the client as separate readable sections.
- Existing/older updates that do not use the new stage format remain readable.
- Password fields have clear, visible Show/Hide controls for sign-in, registration, and password confirmation. The control updates its accessible label and pressed state.

Installation:
1. Back up your current client-portal.html.
2. Replace it with the client-portal.html in this ZIP.
3. Keep portal.css and portal-config.js in their existing locations beside the page.
4. Deploy the updated file to the same location/path as the existing client portal.

Compatibility and safety:
- This is a client-portal.html-only update. It does not include or require database migrations.
- Existing Supabase authentication, account approval checks, client-only project filtering, project/milestone/update queries, password reset, sign-out, and realtime subscriptions are retained.
- No Supabase records, policies, credentials, or project data were changed.
- The page reads the stage details published by the updated portal-admin.html through the existing portal_publish_update workflow.
