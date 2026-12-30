# MethStreams — Astro site (GitHub Pages)

Static sports site built with **Astro** and deployed to **GitHub Pages**. The homepage, league pages, category hub, stream/match pages, sidebar articles, footer and CSS are the original MethStreams design (unchanged); the only thing that changed is how matches and stream links are added:

- Matches come automatically from the **ReedStreams API** — no more manually created match pages.
- Every build generates dynamic match pages, league card lists, data files and `sitemap.xml`.
- Between the 15-minute rebuilds, league pages refresh from the live API in the browser (45 s poll), new/rescheduled matches open in `/watch/?id=<event-id>`, and unbuilt `/stream/.../` links recover through `404.html` — the same mechanism as the StreamEast V2 site.
- Stream servers are resolved on demand from ReedStreams `/api/stream/{source}/{id}` when a match page / fallback player opens or a link is clicked.

The production domain is configured in **`site.settings.yml`** (`domain: methstreamslive.mom`).

---

## Quick start

Requirements: **Node.js 22.23.4+** (GitHub Actions uses Node 24) and npm.

```bash
npm install
npm run dev       # local dev server
npm run build     # static build to dist/ + postbuild audit
npm run preview   # preview the built dist/
npm run check     # Astro + TypeScript diagnostics
npm test          # unit tests (Vitest)
```

`dev`, `build`, `check` and `test` automatically run `npm run settings:sync` first (through npm `pre*` hooks).

Useful maintenance commands:

```bash
npm run settings:sync     # validate site.settings.yml + regenerate CNAME, robots.txt, src/generated/site.json
npm run settings:check    # validate only and fail if generated files are stale
npm run snapshot:update   # fetch a fresh ReedStreams feed into src/data/last-good.json
METHSTREAMS_OFFLINE=1 npm run build   # build from the committed snapshot without any network request
```

`npm run build` fails if a required output is missing, the sitemap is not canonical/valid, the removed `zold` page or any ad / Histats / pop-under / Cloudflare rocket-loader code appears in the output, or a built match page is missing from the sitemap / built manifest.

---

## ReedStreams API (match data + stream links only)

| Purpose | Endpoint |
|---|---|
| Schedule feed | `https://reedstreams.pk/api/matches/all` — fallback `https://reedstreams.st/api/matches/all` |
| Stream server resolution | `{origin}/api/stream/{source}/{id}` (e.g. `/api/stream/reed1/<event-id>-1`) |

- Feed records: `id`, `title`, `category`, `league_id`, `league_name`, `tag`, `date`, `ends_at`, `popular`, `sources[]` (`id`, `name`, `source`, `embedUrl`, `streamNo`).
- The API also returns scores/teams/venue/odds/poster/league_logo — **these are ignored**. Only match data and stream links are used; all logos are local files in `public/assets/external/`.
- The stream endpoint returns `{ streams[], mainStreams[], extraStreams[] }`; each stream has `embedUrl`, `quality`, `hd`, `displayLabel`/`sourceName`/`language`, `referrerPolicy`. The player lists them as `Link-1 HD`, `Link-2 HD`, … (deduped, sorted) and falls back to the feed's `embedUrl` if the resolver is unreachable.

### League classification (`src/lib/classify.ts`)

Every event is mapped to exactly one league page:

| ReedStreams `league_id` / category | MethStreams page |
|---|---|
| `nfl` | `/league/nflstreams/` |
| `nba` | `/league/nbastreams/` |
| `mlb` | `/league/mlbstreams/` |
| `wnba` | `/league/wnbastreams11/` (`/league/wnbastreams/` redirects here) |
| `nhl` | `/league/nhlstreams/` and `/league/nhlstreams66/` |
| `mma` / `ufc` | `/league/mmastreams1/` (`/league/mmastreams/` redirects here) |
| `boxing` | `/league/boxingstreams/` |
| `ncaa-football` / college football | `/league/cfbstreams/` |
| `college-basketball` / NCAAB | `/league/ncaab/` |
| `wwe` / `aew` / TNA | `/league/wwestreams/`, `/league/aew/`, `/league/tna/` (+ `/category/wwe-aew/` hub) |
| football / soccer leagues (Premier League, LaLiga, Serie A, Ligue 1, MLS, UEFA…) | `/league/soccerstreams/` |
| `f1` / motorsport | `/league/f1streams/` |
| **anything else** (darts, tennis, golf, NBL, multi-sport…) | **ignored** — no page, no listing, no sitemap entry |

---

## How the data and pages work

**Build time**

1. `src/lib/data.server.ts` fetches the live feed (15 s timeout per origin).
2. If both origins fail it falls back to the committed `src/data/last-good.json` and logs a warning instead of breaking the deployment.
3. `src/lib/normalize.ts` cleans records, drops unusable/unmapped events, dedupes sources and sorts.
4. Every mapped match gets a static page at `/stream/<event-id-slug>/` (`src/pages/stream/[slug].astro`, `getStaticPaths()`).
5. League pages (`src/pages/league/[slug].astro`) render the date-grouped `.card` list with the exact original markup (`src/lib/render.ts` is shared with the browser script).
6. `/data/matches.json`, `/data/built-matches.json` and `sitemap.xml` are generated from the same build data.

**Browser time (no waiting for the 15-minute build)**

- League pages poll the live feed every **45 seconds** while the tab is visible (`src/scripts/schedule.ts`), re-render the cards and update links:
  - match page exists in `/data/built-matches.json` → link to `/stream/<slug>/`
  - new / rescheduled match → link to `/watch/?id=<event-id>`
- `/watch/?id=<event-id>` (`src/pages/watch/index.astro` + `src/scripts/watch.ts`, noindex): finds the match in the live feed (then the build snapshot), redirects to `/stream/<slug>/` if a later build has created it, otherwise renders the same stream-page markup client-side (title, event-info, chatango chat, player, share buttons, SEO box) and resolves servers.
- `404.html`: if someone opens an unbuilt `/stream/.../` URL, the script checks the live feed + snapshot and forwards to `/watch/?id=<event-id>`.
- The player (`src/scripts/player.ts`) keeps the original UI/behaviour: `#linkSelector` links + `#videoPlayer` iframe, first link auto-loads, 1 s spinner — but the server list comes from the API instead of a manually pasted `allStreams` array.

**Sitemap** (`src/pages/sitemap.xml.ts`): home, the 15 canonical league pages, `/category/wwe-aew/` and every `/stream/<slug>/` match page from the current build. Aliases (`/league/mmastreams/`, `/league/wnbastreams/`, `/line/`), `/watch/`, `/data/`, `404.html` are excluded. `robots.txt` disallows `/watch/` and `/data/` and references the sitemap.

---

## Routes

| Route | Source |
|---|---|
| `/` | Home page (original design + article/FAQ, unchanged) |
| `/league/nflstreams/`, `nbastreams/`, `wnbastreams11/`, `nhlstreams/`, `nhlstreams66/`, `mlbstreams/`, `mmastreams1/`, `boxingstreams/`, `cfbstreams/`, `f1streams/`, `ncaab/`, `wwestreams/`, `tna/`, `aew/`, `soccerstreams/` | Original design/articles + API match cards |
| `/category/wwe-aew/` | WWE/AEW hub page (unchanged) |
| `/league/mmastreams/` → `/league/mmastreams1/`, `/league/wnbastreams/` → `/league/wnbastreams11/`, `/line/` → `/` | Static meta-refresh redirects (noindex) |
| `/stream/<event-id>/` | Dynamic match pages from ReedStreams (mapped leagues only) |
| `/watch/?id=<event-id>` | Live fallback player (noindex) |
| `/404.html` | Not-found page + unbuilt-match recovery |
| `/data/matches.json`, `/data/built-matches.json`, `/sitemap.xml`, `/robots.txt` | Generated at build |

## What changed vs. the original mirrored site

- **Removed the 2,368 old static/manual match pages** (`/stream/...` is now generated from the API only) and the old placeholder **`/league/zold/` page** (it was an unlinked orphan for the manual admin's placeholder league; unmapped API events are now ignored).
- **F1 and Soccer pages rebuilt** as normal league pages (same template/meta/article style as CFB/NHL) — previously they were soft-404 pages.
- **No ad / tracking-injection code**: no Histats, no pop-under/aclib blob, no Cloudflare rocket-loader or Cloudflare Insights beacon. Google Analytics (`gtag.js`) stays on the home/league pages as on the original site and can be disabled by emptying `google_analytics_id` in `site.settings.yml`.
- **CrackStreams footer/link-list items point to our own home page** (`/`), not `crackstreams.fi`; the duplicate CrackStreams item in the home footer was reduced to one.
- Sidebar articles, titles, meta descriptions, keywords, footer, nav, colours and CSS are unchanged, except the footer copyright year is now rendered dynamically from the build date (`© 2026` today) on every home, league, category, match, `/watch/` and 404 page — the postbuild audit fails if any page shows a stale year.
- No season-range text (e.g. "2024-2025") exists anywhere in the articles or pages; a source scan found none.

---

## Brand logo and favicons

The brand mark is `brand/my-choice.png` (1254×1254 design: blue/cyan "M" circle on black). `scripts/make-brand-assets.py` (Python + Pillow) crops the circle to a centered square, saves `brand/methstreams-logo-master.png` and regenerates every web asset:

| Output | Size | Used for |
|---|---|---|
| `public/img/logo.png` | 256×256 | Header brand mark next to "MethStreams" |
| `public/img/meth.png` | 512×512 | Home `og:image` + Organization JSON-LD logo |
| `public/img/icon.png` | 192×192 | Legacy icon path |
| `public/favicon.ico` | 16, 32, 48, 64 | Browser tab / bookmark favicon |
| `public/favicon-16x16.png`, `public/favicon-32x32.png` | 16, 32 | Modern browser favicons |
| `public/apple-touch-icon.png` | 180×180 | iOS home screen |
| `public/android-chrome-192x192.png`, `public/android-chrome-512x512.png` | 192, 512 | PWA manifest icons (`public/site.webmanifest`) |

All pages include the favicon set + manifest through `src/components/Favicons.astro`. After changing the design:

```bash
python scripts/make-brand-assets.py
npm run build
```

## Site settings (`site.settings.yml`)

```yaml
domain: methstreamslive.mom       # hostname only, drives origin/canonical/CNAME/robots/sitemap
google_analytics_id: "G-FPSFZ45B41"   # set to "" to disable GA on home/league pages
```

`npm run settings:sync` regenerates `src/generated/site.json`, `public/CNAME` and `public/robots.txt` (all gitignored). Do not put secrets in this file.

---

## GitHub Pages deployment

1. Create a GitHub repository from the contents of this `Astro Site` folder (repo root = this folder, `main` branch).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Configure DNS for `methstreamslive.mom`:
   - Apex `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Optional `www` CNAME → `<username>.github.io`
   - In **Settings → Pages** enter `methstreamslive.mom` as custom domain and enable **Enforce HTTPS**.
4. `.github/workflows/deploy.yml` runs on every push to `main` and on `workflow_dispatch`: `npm ci` → `settings:sync` → `check` → `test` → `build` (Astro + postbuild audit) → upload artifact → deploy Pages.

### 15-minute rebuilds with an external cron

The workflow deliberately has **no native GitHub `schedule:` trigger** (GitHub delays/disables scheduled workflows). Instead, an external cron service calls the `workflow_dispatch` API every 15 minutes:

1. Create a fine-grained GitHub token (repository access: only this repo; permission **Actions: Read and write**) — or a classic token with `workflow` scope.
2. On [cron-job.org](https://cron-job.org) (or any cron service) create a job, every 15 minutes:

   - URL: `https://api.github.com/repos/OWNER/REPO/actions/workflows/deploy.yml/dispatches`
   - Method: `POST`
   - Headers:
     - `Authorization: Bearer <TOKEN>`
     - `Accept: application/vnd.github+json`
     - `Content-Type: application/json`
   - Body: `{"ref":"main"}`

3. Each successful run fetches the latest ReedStreams feed, rebuilds the static match pages + sitemap and deploys. Open league pages still refresh every 45 seconds in the browser independently of builds, and `/watch/?id=` + `404.html` recovery cover late additions between builds.

`concurrency: group: pages, cancel-in-progress: false` ensures a new scheduled build never interrupts a running deploy.

---

## Updating the fallback snapshot

`src/data/last-good.json` is the committed snapshot used only when the live feed is unreachable during a build. Refresh it when you want a newer fallback:

```bash
npm run snapshot:update
npm test
```

Commit the updated `src/data/last-good.json`.

---

## Project structure

```text
site.settings.yml              Domain + optional GA id (single source of truth)
astro.config.mjs               Static output, trailingSlash always, site from settings
scripts/
  lib/settings.mjs             YAML loader/validation + generated artifacts
  prepare-settings.mjs         settings:sync / settings:check
  update-snapshot.mjs          Refreshes src/data/last-good.json
  make-brand-assets.py         Rebuilds logo + favicons from brand/my-choice.png
  postbuild.mjs                Sitemap, redirect, output and no-ad-code audits
brand/
  my-choice.png                Source logo design (1254×1254)
  methstreams-logo-master.png  Cropped 1120×1120 square master
public/
  CNAME, robots.txt            Generated (gitignored)
  assets/css/                  index.css, watch.css (identical to the original site)
  assets/external/             Local league card logos (NFL, NBA, … F1, Soccer)
  img/logo.png, img/meth.png, img/icon.png   New brand logo (header, OG/JSON-LD, legacy icon)
  favicon.ico, favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png,
  android-chrome-192x192.png, android-chrome-512x512.png, site.webmanifest   Favicons + PWA manifest
src/
  components/                  Header, LeagueFooter, LeagueSchedule
  data/last-good.json          ReedStreams feed snapshot (fallback + tests)
  generated/site.json          Generated from site.settings.yml (gitignored)
  lib/
    site.ts                    Site identity + ReedStreams endpoints
    format.ts                  ET date/time + escaping helpers
    slug.ts                    /stream/<event-id-slug>/ helpers
    classify.ts                ReedStreams → MethStreams league mapping
    normalize.ts               Feed normalization (unmapped events ignored)
    leagues.ts                 League titles/meta/articles/logos (original content + F1/Soccer)
    data.server.ts             Build-time feed fetch + snapshot fallback
    client-data.ts             Browser feed/manifest/snapshot helpers
    render.ts                  Shared card renderer (original .card markup)
  scripts/
    schedule.ts                League pages: 45 s live refresh
    player.ts                  Stream page player + /api/stream resolution
    watch.ts                   /watch/?id= fallback page
  pages/
    index.astro                Home
    league/[slug].astro        League pages + alias redirects
    category/wwe-aew/index.astro
    line/index.astro           /line/ → / redirect
    stream/[slug].astro        Dynamic match pages
    watch/index.astro          Live fallback player (noindex)
    404.astro                  404 + unbuilt-match recovery
    data/matches.json.ts       Normalized build snapshot
    data/built-matches.json.ts Manifest of built /stream/.../ pages
    sitemap.xml.ts             Generated sitemap
tests/site.test.ts             Vitest suite (classification, normalization, slugs, cards, config)
.github/workflows/deploy.yml   Settings + check + test + build + Pages deploy (push / workflow_dispatch)
```

## Notes

- `src/data/last-good.json`, league logos and CSS are committed so builds and tests work even when ReedStreams is unavailable.
- Streams are embedded from third-party sources; the site only lists match data and stream links provided by ReedStreams.
- The old `methstreams.fi` mirror folder in the parent directory is kept only as the visual reference for this rebuild and is not part of the deployed site.
