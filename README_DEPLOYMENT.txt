HILLAXX DIGITAL SOLUTIONS - RESOURCES UPDATE (flat package, no folders)
=====================================================================

FILES IN THIS ZIP (upload all to the repository ROOT)
- index.html                              UPDATED: adds a "Resources" nav link, a "Free planning resources"
                                          link in the hero, and a new "Free resources" section (#resources)
                                          above the contact call-to-action.
- hillaxx-company-profile.pdf             REPLACES the existing file of the same name (International Edition).
- hillaxx-website-planning-checklist.pdf  REPLACES the existing file of the same name.
- client-intake.html                      NEW: online project brief (exports a JSON file / print to PDF; does
                                          NOT send answers automatically).

WHAT WAS NOT CHANGED
Prices, packages, the 50% / 50% payment terms, the existing "Free downloads" block, portfolio, reviews,
Client Portal, Supabase configuration, scripts, CSS files and _headers are untouched. Nothing was removed
from index.html (only 2 existing lines were extended; one new section was inserted).

BEFORE YOU DEPLOY
1. Compare this index.html with the index.html currently in your repository. This package was built from the
   index.html you uploaded in chat. If your repository copy has newer edits, do NOT overwrite it: ask for the
   changes to be re-applied to the newer file.
2. Create a branch or back up the repository first.
3. Do not replace the repository with this ZIP and do not delete existing files. Upload these four files only.
4. Commit, e.g. "Add Free resources section, project brief and updated PDFs", then let the deployment finish.

TEST AFTER DEPLOYING (live site, phone and desktop)
- Nav "Resources" and hero "Free planning resources" jump to the new section.
- Both PDF buttons download and show the new content.
- "Open the project brief" opens /client-intake.html; the form works, "Download completed brief" saves a
  JSON file, and the WhatsApp / email links work.
- If your _headers file has a strict Content-Security-Policy, confirm the form's inline script runs.

SECURITY
No passwords, service-role keys or secret credentials are included in any file.
