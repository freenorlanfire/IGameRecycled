# iGameRecycled arcade

A standalone, mobile-friendly browser arcade with original games, neon/black-chrome branding, individual game instructions, and search-friendly pages.

## Run locally

Requires PHP 8+. From the repository directory:

```sh
php -S 127.0.0.1:8000
```

Visit `http://127.0.0.1:8000/`. The public domain is deliberately not hard-coded.

## Configure production SEO and trailer

Set `IR_SITE_URL` to the canonical public HTTPS origin before publishing (for example `https://games.example.com`, without a path). This enables canonical URLs, absolute social images, structured site URLs, and the generated `sitemap.php`. Submit the sitemap URL in Google Search Console after deployment.

The supplied trailer is stored in `video/ir-proximamente-1-3.mp4`; additional MP4/WebM trailers can live in `video/`. The current trailer is used automatically on the homepage. To select a different local file or a public HTTPS media URL, set `IR_HOME_VIDEO_URL` to its path or URL. The player uses a poster and native controls, and does not autoplay.

## Project map

- `index.php`: branded homepage and trailer player.
- `games.php`, `categories.php`: searchable and filterable catalog.
- `games/`: original game routes; `arcade-template.php` provides the shared page shell.
- `partials/config.php`: catalog data, URL helpers, and deployment settings.
- `partials/game-card.php`: shared catalog card and responsive cover artwork.
- `js/arcade-minigames.js`: ten original canvas games and their input/state logic.
- `css/`: shared visual system, game pages, and responsive layouts.
- `marketing/game-selection-research.md`: selection rationale, source links, and measurement plan.
- `marketing/cinematic-trailer-brief.md`: trailer shot list and production brief.
- `robots.txt`, `sitemap.php`: crawler access and a domain-configurable sitemap.

## New-game selection

Ten new games expand the original eight-game catalog with arcade, endless runner, number puzzle, memory, reaction, mines logic, word, color-match, stacking, and mirror puzzle mechanics. Each has an original SVG cover, a standalone game page, responsive keyboard/touch controls, rules, and nearby-game links.

## Advertising note

The existing AdSense publisher tag and `ads.txt` seller entry are kept as configured. Game additions or traffic estimates do not guarantee AdSense approval; review Google's originality and user-experience requirements before applying again. Ad blocks remain clearly labeled and do not obscure gameplay.
