# Deploy to Cloudflare Pages (the chatbot does not run on Netlify)
Do NOT upload this to Netlify: the chat would not work and _worker.js would be publicly readable.

1. Extract into one folder. Add from your current site: all img-*.webp, logo-89489aac00.webp, favicon.ico, favicon-32.png, apple-touch-icon.png.
2. Cloudflare > Workers & Pages > your project (use a preview deployment first) > upload the folder.
3. Settings > Bindings: Workers AI named AI.
4. Settings > Variables and secrets: keep the values your chatbot already uses. Names found in the code:
   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY, RESEND_API_KEY, MAIL_FROM, OWNER_EMAIL,
   RATE_SALT, DIGEST_TOKEN, AI_TIMEOUT_MS, FLUSH_CHANCE
   Enter secrets only in Cloudflare. Never send them in chat or put them in files. Redeploy after changes.
5. The worker is labelled "phase6-rev3-staging". Confirm that is the build you want before production.
6. If visitors move from netlify.app to hillaxx-digital-solution.pages.dev: add it to Supabase Auth redirect URLs for the portal,
   and update sitemap.xml, robots.txt and canonical links.
7. On the preview: ask the chat a question in English and Kiswahili, send one test enquiry, sign in to the portal, check response headers.
Rollback: Deployments > previous deployment > Rollback.
