HILLAXX DIGITAL SOLUTIONS — AUTOMATIC CLIENT APPROVAL PACKAGE

WHAT THIS PACKAGE CHANGES
1. New client profiles are created with status = approved.
2. The client portal no longer blocks access because email_verified is false.
3. The registration form displays a clear success message and signs the client into the Client Hub when Supabase returns a session.
4. The admin dashboard displays a live new-registration alert and retains the existing client/project administration features.
5. The admin can manually approve older pending accounts even when their email_verified field is false.
6. An authenticated Supabase Edge Function sends an email to the HILLAXX administrator through Resend.

WHAT IT DOES NOT CHANGE
- No service-role key is used in browser code or in the Edge Function.
- No existing RLS policy is dropped or weakened.
- No project, milestone, update, portfolio or client record is deleted.
- Existing authentication users and passwords are not recreated.
- The existing portal_auth_user_created trigger is retained.
- Email verification remains accurately recorded in portal_profiles.email_verified; it is simply not required for Option A access.

FILES
- client-portal.html — immediate client access and success message.
- portal-admin.html — live registration alert and manual approval of legacy pending users.
- automatic_client_approval.sql — updates pending client profiles and changes the signup trigger function to create approved profiles.
- supabase/functions/hillaxx-registration-notify/index.ts — secure admin email notification function.

DEPLOYMENT — FOLLOW IN THIS ORDER

1. BACK UP FIRST
Download/copy the current client-portal.html, portal-admin.html and current database schema/migration history. Keep the backup outside the deployment folder.

2. APPLY THE SQL MIGRATION
Open Supabase SQL Editor for the existing HILLAXX project (project ref vzaltymgmkqhrtiyicjz). Review automatic_client_approval.sql and run it once.
The migration changes only client profiles whose current status is pending, setting them to approved. It does not change suspended or already-approved accounts. It then replaces the existing portal_handle_new_user() function while preserving the existing trigger.

3. DISABLE EMAIL CONFIRMATION FOR OPTION A
In Supabase Dashboard → Authentication → Sign In / Providers → Email (wording may vary), turn OFF the Confirm email / Email confirmations requirement and save.
This is necessary because Supabase must return an authenticated session immediately after signup. Do not change the Site URL unnecessarily. Confirm the existing Redirect URL allowlist includes the exact client portal callback URL, for example https://hillaxx-digital-solution.pages.dev/client-portal.html (and any actual custom-domain equivalent). Preserve all existing allowlist entries; do not delete them.

4. DEPLOY THE EDGE FUNCTION
Using the Supabase CLI linked to the existing HILLAXX project, deploy the function folder:
  supabase functions deploy hillaxx-registration-notify

The deployed function must require a valid user JWT (JWT verification enabled; this is the default). Do not disable JWT verification.

5. CONFIGURE FUNCTION SECRETS
In Supabase Dashboard → Edge Functions → Secrets, add:
  RESEND_API_KEY = your Resend API key
  HILLAXX_ADMIN_EMAIL = hillaryk171@gmail.com
  HILLAXX_FROM_EMAIL = a sender address verified in your Resend account, e.g. HILLAXX <notifications@your-verified-domain>

Use your own verified sending domain. Resend's test sender may only deliver to permitted test recipients. Never put the Resend key in HTML, GitHub, portal-config.js, or chat. Never use a Supabase service-role key for this feature.

6. DEPLOY THE TWO HTML FILES
Replace only client-portal.html and portal-admin.html in the root of the existing GitHub repository. The client portal now includes a complete password-reset screen: clients request a reset link, open it, enter and confirm a new password, and then sign in with the new password. Existing account IDs, projects and assignments are retained. Keep index.html, portal-config.js, portal.css, reviews, portfolio files, SQL history and all other assets unchanged. Allow Cloudflare Pages to finish deploying.

7. TEST WITH A BRAND-NEW EMAIL ADDRESS
- Keep the admin dashboard open in another browser/device, signed in as the existing administrator.
- Register using a genuinely new email address.
- The client should see the successful-registration message and enter the Client Hub immediately.
- The admin dashboard should show a live new-registration alert.
- The admin should receive an email from the verified sender address.
- Assign a project to the new client and confirm it appears in the client workspace.
- Confirm an existing suspended client remains suspended.

IMPORTANT NOTES
- The dashboard alert is real-time while the admin page is open and connected. If the admin is offline, the new registration will still appear in the client registrations list when the admin next opens the dashboard; the email is the offline notification channel.
- The email is sent immediately after signup by the authenticated browser invoking the Edge Function. If the client closes the page before the function call completes, the dashboard registration remains recorded, but the email call may not complete. Check Edge Function logs and Resend logs during testing.
- Existing unverified Auth users may still be subject to Supabase's prior confirmation state. If an older account cannot sign in after changing the setting, inspect that user's Auth record in the Supabase dashboard. Do not manually edit auth.users using SQL.
- Option A deliberately permits unverified email addresses. A person may register using an address they do not own. Consider this trade-off before using the portal for sensitive client documents.
- The files are prepared but not deployed. Live delivery must be tested after the steps above.
