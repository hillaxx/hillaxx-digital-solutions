HILLAXX DIGITAL SOLUTIONS — PORTAL STATUS SYNCHRONIZATION UPDATE

Files:
- portal-admin.html
- client-portal.html

What changed:
1. When an administrator publishes a project-stage update, the page now also updates portal_projects.status and portal_projects.progress to the selected stage and progress, using the existing authenticated Supabase client.
2. Selecting Completed forces progress to 100% and saves status as Completed.
3. The administrator project list shows Completed for any project already at 100%, even if an older status value was left as Planning.
4. The client dashboard also displays Completed for any project with 100% progress, preventing the misleading Planning label on older inconsistent records.

No database tables, columns, accounts, authentication rules, or RLS policies are changed. Existing portal.css and portal-config.js must remain alongside these HTML files. Replace both existing HTML files together after making a backup.

Note: The status synchronization update is performed using the signed-in administrator's existing Supabase permissions. If the database currently blocks administrators from updating portal_projects.status/progress, the update page will report that synchronization error; the existing project-update RPC remains unchanged.
