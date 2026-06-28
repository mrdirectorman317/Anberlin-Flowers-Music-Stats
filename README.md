# ArtistPulse

A self-contained dashboard for tracking an artist's growth across TikTok, Instagram, and YouTube. Paste a link, ArtistPulse figures out the platform and content type, and every refresh (manual or automatic, once a real API is wired up) becomes a permanent snapshot that powers growth charts, velocity, engagement rate, and a rules-based "Smart Insights" panel.

It's a static site — no backend, no database server, no secret keys shipped to the browser. Everything lives in your browser's IndexedDB (via [Dexie](https://dexie.org/)) and the whole app deploys to GitHub Pages as plain HTML/JS/CSS.

## Quick start (local)

```bash
npm install
npm run dev
```

Open the printed local URL. The app seeds itself with a believable demo artist and ~90 days of simulated TikTok/Instagram/YouTube data on first load, so there's nothing to configure to see it working.

## Production build

```bash
npm run build   # type-checks then builds to dist/
npm run preview # serve the production build locally
```

## Deploying to GitHub Pages

A workflow at `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages automatically on every push to `main`.

One-time setup in the GitHub repo:

1. Go to **Settings → Pages** and set **Source** to "GitHub Actions".
2. Push to `main` (or run the workflow manually from the **Actions** tab).
3. The deployed URL appears in the workflow run summary and in **Settings → Pages**.

The app uses a hash router (`/#/links`, `/#/campaigns`, …) and a relative Vite `base: './'`, so it works correctly from a GitHub Pages project URL (`https://<user>.github.io/<repo>/`) with no server-side rewrite rules needed.

## How "demo mode" works

Every number you see out of the box is simulated and tagged `source: "mock"` in storage. The UI is honest about this everywhere:

- Link cards and the link detail page show **"(demo data)"** next to the last-checked time.
- The Settings page explains the dataset is a sample and how to replace it.
- Nothing is ever labeled "live" unless it was just fetched from a real platform connection.

This lets the whole UI — charts, insights, campaigns, reports — be fully exercised with zero API keys.

## Adding the real artist's links

Once you have the artist's actual social URLs, there are two ways to get them into the app:

### Option A — hardcode them as the shipped dataset (recommended for a "just open the link and see it" experience)

Replace the contents of `src/data/seedData.ts` with the real artist's profile, a campaign (optional), and a `linkDefs` array of her real TikTok/Instagram/YouTube URLs. Since this dataset ships in the build, anyone who opens the deployed GitHub Pages URL sees it immediately — no setup, no per-browser data entry.

Keep using the **manual stat entry** form on each link's detail page to log real view/like/comment/share numbers over time (this is what "Manual tracking only" status means — see below). Each manual entry becomes a permanent snapshot, so the growth charts and velocity numbers become real once a few entries exist.

### Option B — add/import links at runtime

Use the **Add link** button (pastes a URL, auto-detects platform) or **Settings → Import JSON** to load an exported bundle. This data lives in that browser's IndexedDB only — it won't appear for someone else opening the same GitHub Pages URL on a different device. Use **Settings → Backup now** to export a JSON snapshot you can hand off or re-import elsewhere.

For the "text him a link and he sees everything" use case described in the build brief, **Option A is what makes that work**, since GitHub Pages serves the same static files to everyone — there's no shared server-side database in this MVP.

## Connecting real platform APIs (optional, later)

Each platform has real-world limits on what's fetchable without the content owner's authorization:

| Platform | What's fetchable without auth | What needs an authorized account |
|---|---|---|
| YouTube | Public video stats via Data API (with an API key) | Channel-level analytics |
| TikTok | Nothing reliable for arbitrary public videos | Stats for videos owned by an authorized business/creator account |
| Instagram | Nothing for arbitrary public posts | Graph API insights, but only for content on an authorized professional/media account |

Because of this, and because **API keys must never ship to the browser**, real adapters (`src/adapters/youtube`, `src/adapters/tiktok`, `src/adapters/instagram`) are wired to call a proxy URL you control, configured via environment variables:

```
VITE_YOUTUBE_API_PROXY_URL=https://your-proxy.example.com/youtube
VITE_TIKTOK_API_PROXY_URL=https://your-proxy.example.com/tiktok
VITE_INSTAGRAM_API_PROXY_URL=https://your-proxy.example.com/instagram
```

Until a proxy is configured, links on these platforms throw an honest `needs_auth` state and fall back to manual entry — they never fabricate numbers. To wire one up later:

1. Build a small serverless function (Cloudflare Worker, Vercel function, GitHub Actions cron + a tiny API, or Supabase Edge Function) that holds the real API key server-side and proxies requests.
2. Set the corresponding `VITE_*_PROXY_URL` repo variable under **Settings → Secrets and variables → Actions → Variables** so the deploy workflow bakes it into the build.
3. Redeploy.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Dexie.js (IndexedDB) for local persistence, `dexie-react-hooks` for reactive queries
- Zustand for lightweight UI state (selected artist, date range, search)
- React Router (hash mode) for GitHub Pages-safe routing
- Recharts for charts
- date-fns for date math

## Project structure

```
src/
  adapters/      platform integrations (mock + real-API stubs behind one interface)
  components/    UI components, forms/, charts/, layout/
  data/          seed/demo dataset
  lib/           url parsing, metrics formulas, insights engine, aggregation, storage
  pages/         one file per route
  store/         Zustand UI state
  types/         shared data model
```

## Build phases

This repo currently implements **Phase 1–2** of the original build plan: a fully working static demo app with manual stat entry, import/export, and campaigns. Phase 3 (real API proxy + auth) and Phase 4 (AI-assisted insights, PDF export, more platforms) are intentionally not built yet — the architecture (adapter interface, env-gated proxy URLs, honest status states) is already in place to support them without a rewrite.
