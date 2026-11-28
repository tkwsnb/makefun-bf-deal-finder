[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/tkwsnb/makefun-bf-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/tkwsnb/makefun-bf-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealCheck — a real Black Friday deal finder

A static deal-finder site for Black Friday and Cyber Monday 2026: 40 real deals that were found and
checked one by one on November 27, 2026, each with its store, a link to the product at that store, the
sale price, the usual price, the discount, when the price was checked, where it was read, and an honest
verdict on whether it is really a deal — a record low, a strong price, a fair price, a thin discount,
or an inflated anchor whose "was" price nobody actually pays.

Built for make.fun's "Build the best real Black Friday deal finder" bounty ($250, top 20 share).

## What it does

- Search, plus filters by category, store and discount (30%+, 50%+, record lows only)
- Sorts: best first (verdict, then discount), biggest % off, biggest $ saved, lowest price
- A page per deal with the full check record and verdict evidence
- Cross-store comparison where the same product (or a comparable model) appears at two stores —
  AirPods Pro 3, the M5 MacBook Air, 65-inch 4K TVs, KitchenAid mixers
- Works on desktop and phone, from static files, with no network request

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Or serve the `app/` folder with any static file server. The site is plain ES modules and CSS —
no build step.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes /output with dossier.json
```

`main.ts` copies `app/` and `screenshots/` and writes the dossier with the vendored make.fun library
(`vendor/makefun-frontend.ts`, left unchanged, as the kit requires).

## Layout

- `app/data.js` — the 40 checked deals (product, store, prices, store link, check time, source, verdict)
- `app/filters.js` — search / filter / sort logic
- `app/verdicts.js` — the five-step verdict scale and the deal score behind "Best first"
- `app/views.js` — the board, cards and deal pages
- `app/format.js` — money, percent and check-time formatting
- `app/main.js` — hash router and control wiring
- `app/style.css` — all styling, including the phone layout
- `screenshots/` — the entry's screenshots; `shots.json` says which views they show

## License

MIT (see `LICENSE`).
