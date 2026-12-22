# saemi

Personal productivity system that unifies phone, desktop, and browser activity into one timeline, then feeds daily goals, unproductive-time budgets, and review loops.

Live: [samuelbaumgartner.ch/personal/dashboard](https://www.samuelbaumgartner.ch/personal/dashboard)

Built to solve the context-switching problem across devices. Now runs 100% of my own task tracking, time allocation, and language-learning goals.

## What it is

- **Web app** — Next.js (App Router) + Prisma + PostgreSQL. Timeline, daily goals, unproductive-time limits, edit/override UI.
- **Browser extension** — Chrome/Chromium. Blanks YouTube / Instagram tabs once the daily Instagram + YouTube allowance (phone + laptop) is used up.
- **Android app** — Kotlin. Goals and Uni-deadline home-screen widgets, deadline reminders, syncs phone usage via `UsageStatsManager`, blocks YouTube / Instagram (apps and in browsers) through an AccessibilityService once over the limit.
- **Desktop focus daemon** ([TimeChecker](https://github.com/samuel-baumgartner)) — polls `cosmic-ext-window-helper` on Pop!_OS COSMIC to attribute keyboard-focus time to the right app.
- **Google Fit uploader** — writes daily totals back to Google Fit for a single source of truth on a watch.

## What's interesting

- **Cross-device session merging.** Phone usage-stats intervals, desktop focus seconds, and browser tab time collapse into a single per-minute timeline server-side. User edits on the web are locked (`userOverridden`) and suppress duplicate phone re-syncs, using Jaccard overlap on wall-clock intervals instead of exact timestamp matching.
- **Browser-aware phone tracking** — the AccessibilityService reads the address bar of Chrome, Firefox, Samsung Internet etc. and logs site transitions, so `PhoneUsageTracker` can split browser time into youtube.com / instagram.com vs everything else.
- **Over-limit blocker** — rather than wrapping individual apps, a single AccessibilityService launches a blocker activity when an unproductive foreground app crosses today's budget.
- **Works offline-first on the phone** — widget buffers sessions locally and retries sync.

## Stack

Next.js 15 · React 19 · TypeScript · Prisma · PostgreSQL · NextAuth (Google) · Tailwind · Kotlin / AndroidX (widget + accessibility service) · Chrome Extension MV3 · Python (desktop daemon).

## Repo layout

```
prisma/                  DB schema + migrations
src/app/                 Next.js App Router (pages + API routes)
src/lib/                 goal/limit logic, session merging, overrides
browser-extension/       Chrome MV3 extension
android-goals-widget/    Android widget + accessibility service (Kotlin)
scripts/                 maintenance / reclassification jobs
```

## Status

Personal project, actively used daily. Not packaged for others to self-host — the code is here as a reference for how the pieces fit together.

## Public portfolio SEO

The public portfolio and `/projects/[slug]` pages include canonical URLs, unique search metadata, Open Graph/Twitter previews, and JSON-LD. Project summaries live in `src/data/projectSummaries.ts`; the homepage, case studies, preview images, and sitemap share that catalog. Private dashboard, sync, and widget pages use `noindex` metadata and response headers. Indexing directives do not change the existing authentication behavior.

After starting a production build with `pnpm build` and `pnpm start`, run `pnpm test:seo` (or `python3 tests/seo-smoke.py http://127.0.0.1:3001`) to check the actual HTML, sitemap, crawler directives, and preview PNGs. The check requires Python 3 and no extra packages.

The canonical production origin is configured in `src/lib/seo.ts`. Once deployed, submit `https://www.samuelbaumgartner.ch/sitemap.xml` in Google Search Console to request discovery and monitor indexing.

The homepage plays a rendered build of the robot as you scroll (`src/components/RobotStage.tsx`). To redo it after a CAD change, render the frames with Blender and compress them:

```sh
blender -b --factory-startup -P scripts/robot-render/scene.py -- --glb all_bodies.glb --out /tmp/build --shot build --res 1200
node scripts/robot-render/encode.mjs /tmp/build - -
```

The other shots are `wave` (contact section) and `turn` (project card). `--export-glb robot.glb` writes the model for the 3D viewer; pack it with `gltfpack -c -si 0.35 -se 0.002`. Copy and part labels are in `src/data/robotStages.ts`.

Projects open on their dedicated pages, with images, videos, and 3D demos embedded in the page. Run `pnpm exec playwright install chromium`, `pnpm build`, and `pnpm test:browser` to check desktop and mobile navigation, gallery controls, 3D rotation, replay, zoom/reset, and plate tilt/recentering. Tests compare rendered canvas images to verify that interaction changes the scene and reset restores it. Set `PLAYWRIGHT_BASE_URL` to test an already-running server. Software rendering verifies behavior and appearance, not GPU performance.

## Author

[Samuel Baumgartner](https://www.samuelbaumgartner.ch) — BSc Electrical Engineering, ETH Zürich.
