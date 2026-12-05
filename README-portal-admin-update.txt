HILLAXX DIGITAL SOLUTIONS — PORTAL ADMIN UPDATE

Contents
- portal-admin.html: updated administrator page with a seven-stage project journey and structured client progress updates.

Installation
1. Back up your current portal-admin.html.
2. Replace the existing portal-admin.html with the file in this ZIP.
3. Keep your existing portal.css and portal-config.js in their current locations.
4. Do not upload a Supabase service-role key to the browser. Keep the existing publishable/anon key configuration.

Compatibility and data safety
- Uses the existing portal_publish_update RPC with the same four parameters: p_project_id, p_title, p_body and p_progress.
- Stage, completed work, current work, next milestone and client action are included in the update title/body, so no new database columns or tables are required for this admin-side improvement.
- Existing sign-in, administrator role check, client approval, project creation, portfolio manager, storage operations and realtime refresh code are retained.
- No database migration or production data changes are included.

Important limitation
This ZIP updates the administrator page only. The client portal must display the existing update title/body to show these stage details to clients. If the client page hides or reformats update bodies, it will need a separate compatible update.
