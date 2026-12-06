# mahfuz portfolio (free: GitHub + Netlify)

Files: index.html (site), admin.html (dashboard at /admin.html), netlify/functions/api.mjs (backend), netlify.toml, package.json.

## Deploy
1. Create a GitHub repo and upload everything in this folder (keep the folder structure).
2. Netlify > Add new site > Import from Git > pick the repo. No build command needed. Publish directory: `.`
3. Site configuration > Environment variables > add `ADMIN_PASSWORD` (your own strong password). Then Deploys > Trigger deploy.
4. Open `https://YOUR-SITE.netlify.app/admin.html`, sign in, paste your social profile links under Settings.

Comments, ratings, views and settings are stored in Netlify Blobs (free tier). Drag-and-drop deploys will not run the backend; use Git import.
