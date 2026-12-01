# GitHub Pages → cmcollaborator.com (redirect only)

Publish these files **only after** https://cmcollaborator.com is live (Cloudflare Pages + DNS + Firebase authorized domains).

Cut-over on the GitHub repo (camjr1985/cm-collaborator), branch `main`:
1. Replace the published content with the files of this folder: `index.html`, `404.html` and `sw.js` at the root (`.nojekyll` optional).
2. Every old link keeps working: `/cm-collaborator/<path>?<query>#<hash>` → `https://cmcollaborator.com/<path>?<query>#<hash>`.
3. `sw.js` retires the old service worker (clears the `cmcollab-*` caches and unregisters) on browsers that had the site installed.
4. Keep this redirect for at least 6 months (e-mails and LinkedIn messages already sent use the old address); only then turn GitHub Pages off.
