HILLAXX DIGITAL SOLUTIONS — CLIENT APPROVAL ALERT FIX
=====================================================

Package contents
----------------
- client-portal.html
- portal-admin.html

What changed
------------
1. The client registration form now detects Supabase's common duplicate-account
   response (an empty identities array) and directs the person to Sign In /
   Forgot Password instead of implying a new registration was created.
2. If Supabase returns an authenticated session after signup, the client portal
   immediately checks the actual profile status using the existing approval
   logic.
3. The admin Client Registrations section now displays a live pending-approval
   summary for verified pending clients.
4. While the admin dashboard is open, a new pending client profile INSERT
   triggers an immediate in-dashboard alert and refreshes the client list.
5. The admin dashboard reports realtime subscription failures so they are not
   silently mistaken for successful live alerts.

Deployment
----------
Back up the currently deployed versions first. Then replace ONLY these two
files in the root of the existing GitHub repository:
  - client-portal.html
  - portal-admin.html

Keep all other existing files, including portal-config.js, portal.css,
index.html, review files, Supabase settings, SQL functions, triggers, RLS
policies, storage settings, and existing database records unchanged.

Important limitation
--------------------
The new alert is an in-dashboard realtime alert and works while the admin
dashboard is open and connected. A browser page cannot reliably notify an
administrator when the dashboard is closed. Email/SMS/push notifications
require a secure server-side Supabase Edge Function or equivalent plus a
configured delivery provider. This package deliberately does not invent
credentials, alter database permissions, or add an unverified server secret.

Verification checklist
----------------------
1. Deploy the two files.
2. Sign in at the existing admin portal.
3. Keep the Client Approvals tab open.
4. Register a genuinely new test email address from Client Portal.
5. Verify the email if confirmation is enabled.
6. Confirm the new client appears as PENDING and the admin receives the
   in-dashboard alert.
7. Approve the verified client and confirm project assignment remains usable.

If a test signup does not create a row in auth.users, the issue is upstream
of the portal profile trigger (for example, signup request/configuration or
email-provider failure). The HTML files cannot force Supabase Auth to create
an account when Auth rejects or suppresses the signup.
