# Pixora AI — Foundation v1

Premium multilingual AI creative studio foundation (French, English, Arabic).

## What is included
- Responsive dark studio dashboard.
- FR / EN / AR interface with RTL support.
- Image and video creation workspaces (UI foundation).
- Local image upload preview.
- Honest API status: generation is disabled until a real provider is connected.
- Cloudflare Pages Functions API placeholders (`/api/status`, `/api/generate`).
- No Python dependency.

## Requirements
- Windows 10/11
- Node.js 20.11+ (Node.js 22 LTS recommended)
- Git
- GitHub account

## Run locally
```powershell
npm install
npm run dev
```
Open http://localhost:8788

## Important
The current release is a software foundation, not an operating AI inference service.
The API returns `503 PROVIDER_NOT_CONFIGURED` until a supported inference provider is integrated.
Never put provider API keys in `public/` or browser JavaScript.

## Deploy to Cloudflare Pages
1. Push this repository to GitHub.
2. In Cloudflare Dashboard, create a Pages project and connect this GitHub repository.
3. Framework preset: None.
4. Build command: leave empty.
5. Build output directory: `public`.
6. Deploy. Pages Functions in `functions/` are deployed with the site.

## Next engineering milestone
Integrate one image provider and one video provider through server-side adapters, then add Supabase Auth, database-backed credits, job queue, moderation, payment provider and admin tools.
