Hillaxx Digital Solutions website (Cloudflare Pages)

Static website (HTML, CSS, JavaScript) with a Supabase backend. Hosted on Cloudflare Pages.


Folders


site/ : the website that gets published (site/index.html is the home page)

supabase/enquiries-setup.sql : proposed enquiries table. Review it, then run it yourself in the Supabase SQL editor. Nothing runs automatically.


Option A: deploy from GitHub (recommended)


Create a private GitHub repository and upload the contents of this folder (not the ZIP file).

Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > choose the repository.

Framework preset: None. Build command: leave empty. Build output directory: site.

Save and Deploy. Each later commit to the main branch deploys automatically.


Option B: direct upload (no GitHub)

Cloudflare dashboard > Workers & Pages > Create > Pages > Upload assets. Upload the site folder, or the separate HILLAXX_DIGITAL_SOLUTIONS_COMPLETE_DEPLOYMENT.zip (its contents are already the site root).


After your first deploy: required settings


Supabase redirect URLs (important): Supabase dashboard > Authentication > URL Configuration. Set Site URL to your live address and add it (and your custom domain, if any) under Redirect URLs. Without this, email verification and password-reset links can fail or point to the old address.

Turn OFF Rocket Loader (Cloudflare > Speed > Optimization). It can break the site's inline scripts.

Auto Minify: leave off. The files are already small and it can alter inline scripts.

Email Address Obfuscation may rewrite your visible email address; if the email link misbehaves, turn it off.

Custom domain: Pages project > Custom domains. HTTPS is automatic.

Tell the developer your final live URL so the canonical links, sitemap, social-sharing tags and structured data can be updated to it.


Cloudflare notes


site/_headers is supported by Cloudflare Pages (cache rules, security headers, noindex for portal and admin pages). The Content-Security-Policy is report-only.

Cloudflare serves pages without .html (/privacy-premium). Links ending in .html redirect automatically. Canonical links and the sitemap use the clean form.

Roll back: Pages project > Deployments > choose an earlier deployment > Rollback to this deployment.


Secrets

Never commit a Supabase service_role key or any password. site/portal-config.js holds only the public (publishable) key. Real protection comes from your database Row Level Security policies, which should be reviewed.

