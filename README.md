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

## Drama Studio (Phase 4)
Drama Studio supports session-only series bibles, characters, relationships, timelines,
seasons, episodes, acts, scenes, and dialogue. Data currently lives in browser memory
and is lost when the page is reloaded; D1 and R2 are not connected.

Continuity checks use explicit IDs and timeline markers. They do not interpret free
text, modify story data, or guarantee that narrative contradictions will be found.
The versioned narrative context builder prepares data for a future text provider but
does not call an AI provider or generate content.

## Deploy to Cloudflare Pages
1. Push this repository to GitHub.
2. In Cloudflare Dashboard, create a Pages project and connect this GitHub repository.
3. Framework preset: None.
4. Build command: leave empty.
5. Build output directory: `public`.
6. Deploy. Pages Functions in `functions/` are deployed with the site.

For a CLI deployment, run `npm run deploy` (`npx wrangler pages deploy public`).
Do not use the Workers command `wrangler deploy` for this Pages project. If
Cloudflare asks for a Worker entry point such as `src/index.ts`, verify that the
project is configured as Cloudflare Pages and that no Worker deploy command is
configured as its build/deploy command.

## Next engineering milestone
Connect Cloudflare D1 and R2 for durable project/media storage, then integrate text,
image, and video providers through independent server-side adapters.
