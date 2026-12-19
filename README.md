# mostafa-news-engine

The build pipeline for https://mostafa-news.pages.dev — an Arabic/English news site.

- `gen.js` — fetches 33 feeds, clusters the same story across outlets, keeps only clusters confirmed by 2+ independent sources, classifies, translates AR↔EN, extracts the article text.
- `classify.js`, `quality.js` — scoring classifier (whole-word matching) and a quality pass that drops roundups and mismatched excerpts.
- `precheck.js` — prints any story whose excerpt looks thin, cut off, or unrelated, before publishing.
- `render.js` — homepage, world page, story pages, posts.txt.
- `pages.js` — privacy/terms/about/contact, the daily editorial (`/today`), archive, category pages, sitemap.xml, robots.txt, ads.txt.
- `ogimg.py` — 1200×630 story cards + 480×252 thumbnails (Pillow, Noto Kufi Arabic).
- `daily.json` — the original daily editorial editions.
- `.github/workflows/hourly.yml` — hourly cron: build, deploy to Cloudflare Pages, commit `archive.json` back.
- `worker/` — Cloudflare Worker with an hourly cron and a `/rebuild?key=...` endpoint that dispatches the build workflow.

No ads, no trackers, no external source links. Cards carry no publisher names.
