# fuatabii.github.io

Public web pages for Fuat Furkan Kahraman's mobile games. Only static pages live here; the game code is elsewhere.

- `grappleboss/` — Grapple Boss: privacy policy (`gizlilik.html`, data deletion at `#delete`), terms (`kosullar.html`),
  support (`destek.html`). Source of truth: `site/` in the game's repository; copy changes from there.
- `bandloop/` — Band Loop!: privacy policy (`gizlilik.html`, data deletion at `#delete`), terms (`kosullar.html`),
  support (`destek.html`). Source of truth: `site/` in the lastik repository.
- `app-ads.txt` (root) — AdMob authorised sellers (publisher pub-1159589638891526).
- `index.html` — Amanos Games home (links to all four games). `crowdingo/` only redirects to playcrowdingo.com; edit the texts there.
- `robots.txt`, `sitemap.xml`, `llms.txt` — search and AI assistants. Check everything with `node --test test/site.test.mjs`.
