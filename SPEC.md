# DealCheck — Black Friday deal finder: build spec

You are implementing the site in `app/` of this repository (`~/workspace/makefun-bf-deals/repo`).
Read this whole file before writing code. `app/data.js` already exists and is final: **do not edit
data.js**. Everything else in `app/` is yours to write.

## What the site is

"DealCheck" — a static Black Friday / Cyber Monday deal finder for shoppers. It lists 40 real deals
that were found and checked on 2026-11-27, each with an honest verdict on whether it is really a deal.
It runs from static files with **no network request**: no fetch, no external fonts, images, scripts or
stylesheets. The only outbound things are ordinary `<a href>` links to stores.

## Hard constraints

- Plain ES modules + one CSS file, no build step, no framework, no libraries. System font stack only.
- Every file the page loads lives in `app/`. No absolute URLs in code except the store links that come
  from the data (rendered as `<a href>` only).
- Hash routing, like the starter this repo came from:
  - `#/` — the deal board
  - `#/deal/<id>` — one deal's page
  - The board also reads initial filter state from the hash query, e.g. `#/?cat=Kitchen&min=50`,
    `#/?store=Amazon`, `#/?q=lego`, `#/?sort=percent` (used to set up screenshot scenes; the controls
    must reflect the state the hash asked for).
- Keep the `window.__shotReady` convention: set it `false` at the start of a render and `true` when the
  page is on screen.
- All data values are escaped before going into HTML (the starter's `views.js` had an `escape` helper;
  keep that discipline).
- No text anywhere in the app addressed to a reviewer or judge; the site speaks only to shoppers.
  No mention of make.fun inside `app/`.

## Files (one clear job each)

- `app/index.html` — shell: header with the site name and a one-line promise, `<main id="app">`,
  footer. Loads `style.css` and `main.js` (module).
- `app/data.js` — EXISTS, do not edit. Exports `deals`: array of
  `{ id, title, store, category, price, was, url, checked, source, verdict, verdictNote, group? }`.
  `verdict` is one of `record-low | strong | fair | thin | inflated`. `group` (optional) ties the same
  product at different stores together.
- `app/format.js` — money (`$1,299`, `$79.99`: no decimals when whole), percent-off, saved-amount and
  check-time formatting ("Nov 27, 2026, 11:30 AM UTC").
- `app/verdicts.js` — the verdict scale: label, rank and explanation for each verdict key
  (Record low / Strong price / Fair price / Thin discount / Inflated anchor), plus a deal-score
  function used by the "Best first" sort: verdict rank first, then percent off.
- `app/filters.js` — pure filter/sort logic: `applyFilters(deals, state)` where state is
  `{ q, cat, store, min (minimum percent off, 0 = any), sort }`, sort one of
  `best | percent | saved | price`. Also `categoriesOf(deals)` and `storesOf(deals)`.
- `app/views.js` — HTML builders: `boardView(state, shownDeals, allDeals)`, `cardHtml(deal)`,
  `dealView(deal, siblings)` (siblings = other deals sharing its `group`), `missingView()`.
- `app/main.js` — router + wiring: parses the hash (route + query), renders, binds the controls,
  re-renders the grid on any control change without a page reload.
- `app/style.css` — all styling, including the phone layout.

## The board (`#/`)

- A compact header band: site name "DealCheck", tagline "Real Black Friday deals, checked one by one —
  with an honest verdict on every price.", and a stats line computed from the data: number of deals,
  number of stores, number of record lows, "Prices checked Nov 27, 2026 (UTC)".
- Controls row (all working, all reflected in the visible result):
  - search box (matches title, store, category)
  - category chips: All + one per category in the data, with counts
  - store dropdown: All stores + one per store
  - discount dropdown: Any discount / 30% or more / 50% or more / Record lows only
  - sort dropdown: Best first / Biggest % off / Biggest $ saved / Lowest price
  - a result count line: "Showing X of 40 deals"
- Deal cards in a responsive grid. Each card shows, at a glance:
  - verdict badge (label from the scale, color-coded: record-low and strong are clearly positive,
    fair neutral, thin muted, inflated a warning color)
  - product title (link to its deal page)
  - store and category
  - sale price large, usual price struck through, "NN% off" and "Save $X"
  - the verdict note (one line or two, small)
  - "Checked Nov 27, 2026, 11:30 AM UTC" and the source, small and muted
  - a button-style link "View at <store>" to the deal's `url` (opens the store; `rel="noopener"`)
- Empty result state: a clear "No deals match — clear the filters" message with a reset button.
- Default sort is "Best first", so record lows and strong prices lead the board.

## A deal page (`#/deal/<id>`)

- Back link to the board.
- Title, store, category; big price block (sale price, usual price, % off, $ saved).
- The verdict, prominent: badge + the full verdict note.
- "Checked" time and "Read in" source, plainly shown.
- Button link "View at <store>" to the store URL.
- If the deal has a `group` with siblings: a "Same product, other stores" comparison block listing
  each store's price for that product, cheapest first, the cheapest marked "Cheapest", each row
  linking to that sibling's deal page. (AirPods Pro 3 and the MacBook Air M5 have siblings; the two
  65-inch TVs and the two KitchenAid mixers share groups too — for TVs/mixers phrase the heading
  "Also compare" since they are comparable models rather than the identical product. Use the heading
  "Same product, other stores" only when the titles are identical; otherwise "Worth comparing".)
  Implementation hint: titles identical → same product; else comparable.
- Unknown id → the not-found view.

## Footer

- How the board was made, in shopper language: every price was read on Nov 27, 2026 in the source
  named on the deal; prices move fast on Black Friday weekend, so re-check at the store; the verdict
  is the checker's honest call, and a big % off a price nobody pays is called out as an inflated anchor.

## Look

- Original identity: a "price-check desk" feel — clean off-white background, near-black ink, one
  strong accent (deep green) plus the verdict colors. Serif display for the site name is fine
  (system serif), sans for data. Dense but readable cards; tabular numbers for prices.
- No gradients, no stock imagery, no emoji icons. Verdict badges are small colored labels with text.
- Phone layout (≤640px): controls stack, chips scroll horizontally, cards go single-column,
  price block stays legible, header stats wrap. The board must look designed at 390×844, not shrunk.

## Done means

- `node serve.ts` from the repo root serves it at http://localhost:8080 and every route works.
- Search, chips, both dropdowns and sort all visibly change the grid; the hash-query initial state
  works (`#/?cat=Kitchen&min=50` opens with Kitchen + 50%+ applied).
- Deal pages render for every id in data.js, including both comparison blocks.
- No console errors. No network loads beyond the app's own files.
