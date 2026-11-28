// HTML builders for DealCheck views. Every data value is escaped before interpolation.

import { categoriesOf, hasActiveFilters, storesOf } from './filters.js';
import {
  formatCheckedDate,
  formatCheckedTime,
  formatMoney,
  formatPercentOff,
  formatSaved,
} from './format.js';
import { getVerdict } from './verdicts.js';

const ESC_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
}

function safeStoreUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (/^https?:\/\//i.test(trimmed)) return escapeHtml(trimmed);
  return '#';
}

function dealHref(id) {
  return `#/deal/${encodeURIComponent(String(id ?? ''))}`;
}

export function headerStatsHtml(allDeals) {
  const dealCount = allDeals.length;
  const storeCount = storesOf(allDeals).length;
  const recordLowCount = allDeals.filter((d) => d.verdict === 'record-low').length;
  const latestChecked = allDeals.reduce(
    (latest, d) => (d.checked && d.checked > latest ? d.checked : latest),
    '',
  );
  const dateLabel = latestChecked ? formatCheckedDate(latestChecked) : 'Nov 27, 2026 (UTC)';

  return [
    `<span><strong>${escapeHtml(dealCount)}</strong> deals</span>`,
    `<span class="stat-sep" aria-hidden="true">/</span>`,
    `<span><strong>${escapeHtml(storeCount)}</strong> stores</span>`,
    `<span class="stat-sep" aria-hidden="true">/</span>`,
    `<span><strong>${escapeHtml(recordLowCount)}</strong> record lows</span>`,
    `<span class="stat-sep" aria-hidden="true">/</span>`,
    `<span>Prices checked ${escapeHtml(dateLabel)}</span>`,
  ].join('');
}

export function cardHtml(deal) {
  const verdict = getVerdict(deal.verdict);
  const priceText = formatMoney(deal.price);
  const wasText = formatMoney(deal.was);
  const pctText = formatPercentOff(deal.price, deal.was);
  const savedText = formatSaved(deal.price, deal.was);
  const checkedText = formatCheckedTime(deal.checked);

  return `<article class="deal-card verdict-card-${escapeHtml(verdict.key)}">
  <div class="card-top">
    <span class="verdict-badge verdict-${escapeHtml(verdict.key)}">${escapeHtml(verdict.label)}</span>
    <span class="card-meta">${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</span>
  </div>
  <h2 class="card-title"><a href="${dealHref(deal.id)}">${escapeHtml(deal.title)}</a></h2>
  <div class="card-price-row">
    <span class="price-now">${escapeHtml(priceText)}</span>
    <s class="price-was">${escapeHtml(wasText)}</s>
    <span class="price-pct">${escapeHtml(pctText)}</span>
    <span class="price-saved">${escapeHtml(savedText)}</span>
  </div>
  <p class="card-note">${escapeHtml(deal.verdictNote)}</p>
  <p class="card-provenance">Checked ${escapeHtml(checkedText)} &middot; ${escapeHtml(deal.source)}</p>
  <div class="card-actions">
    <a class="btn-store" href="${safeStoreUrl(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)}</a>
    <a class="card-details-link" href="${dealHref(deal.id)}">Details</a>
  </div>
</article>`;
}

export function boardResultsHtml(shownDeals) {
  if (shownDeals.length === 0) {
    return `<div class="empty-state" role="status">
  <p class="empty-title">No deals match &mdash; clear the filters</p>
  <p class="empty-copy">Try a broader search term, another store, or a lower minimum discount.</p>
  <button type="button" class="btn-reset" data-action="reset">Clear filters</button>
</div>`;
  }

  return `<div class="deal-grid">${shownDeals.map(cardHtml).join('')}</div>`;
}

export function boardView(state, shownDeals, allDeals) {
  const categories = categoriesOf(allDeals);
  const stores = storesOf(allDeals);
  const active = hasActiveFilters(state);

  const minOptions = [
    { value: '0', label: 'Any discount' },
    { value: '30', label: '30% or more' },
    { value: '50', label: '50% or more' },
    { value: 'record-low', label: 'Record lows only' },
  ];
  const minVal = String(state.min ?? 0);
  if (!minOptions.some((opt) => opt.value === minVal)) {
    minOptions.splice(minOptions.length - 1, 0, {
      value: minVal,
      label: `${minVal}% or more`,
    });
  }

  const sortOptions = [
    { value: 'best', label: 'Best first' },
    { value: 'percent', label: 'Biggest % off' },
    { value: 'saved', label: 'Biggest $ saved' },
    { value: 'price', label: 'Lowest price' },
  ];

  const chipsHtml = [
    `<button type="button" class="chip${state.cat === '' ? ' is-active' : ''}" data-cat="" aria-pressed="${state.cat === '' ? 'true' : 'false'}">All <span class="chip-count">${escapeHtml(allDeals.length)}</span></button>`,
    ...categories.map(({ name, count }) => {
      const isSelected = state.cat.toLowerCase() === name.toLowerCase();
      return `<button type="button" class="chip${isSelected ? ' is-active' : ''}" data-cat="${escapeHtml(name)}" aria-pressed="${isSelected ? 'true' : 'false'}">${escapeHtml(name)} <span class="chip-count">${escapeHtml(count)}</span></button>`;
    }),
  ].join('');

  const storeOptionsHtml = [
    `<option value=""${state.store === '' ? ' selected' : ''}>All stores</option>`,
    ...stores.map(({ name }) => {
      const isSelected = state.store.toLowerCase() === name.toLowerCase();
      return `<option value="${escapeHtml(name)}"${isSelected ? ' selected' : ''}>${escapeHtml(name)}</option>`;
    }),
  ].join('');

  const minOptionsHtml = minOptions
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.value)}"${minVal === opt.value ? ' selected' : ''}>${escapeHtml(opt.label)}</option>`,
    )
    .join('');

  const sortOptionsHtml = sortOptions
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.value)}"${state.sort === opt.value ? ' selected' : ''}>${escapeHtml(opt.label)}</option>`,
    )
    .join('');

  return `<section class="controls" aria-label="Filter and sort deals">
  <div class="controls-row">
    <div class="control-field control-search">
      <label class="sr-only" for="filter-q">Search deals</label>
      <input id="filter-q" type="search" name="q" value="${escapeHtml(state.q)}" placeholder="Search title, store, or category..." autocomplete="off">
    </div>
    <div class="controls-selects">
      <div class="control-field">
        <label class="control-label" for="filter-store">Store</label>
        <select id="filter-store" name="store">${storeOptionsHtml}</select>
      </div>
      <div class="control-field">
        <label class="control-label" for="filter-min">Discount</label>
        <select id="filter-min" name="min">${minOptionsHtml}</select>
      </div>
      <div class="control-field">
        <label class="control-label" for="filter-sort">Sort</label>
        <select id="filter-sort" name="sort">${sortOptionsHtml}</select>
      </div>
    </div>
  </div>
  <div class="chip-bar" role="group" aria-label="Filter by category">${chipsHtml}</div>
  <div class="results-bar">
    <p id="results-count" class="results-count">Showing ${escapeHtml(shownDeals.length)} of ${escapeHtml(allDeals.length)} deals</p>
    <button type="button" id="clear-filters-btn" class="clear-inline"${active ? '' : ' hidden'} data-action="reset">Clear filters</button>
  </div>
</section>
<section id="deals-region" aria-live="polite">
  ${boardResultsHtml(shownDeals)}
</section>`;
}

export function dealView(deal, siblings = []) {
  const verdict = getVerdict(deal.verdict);
  const priceText = formatMoney(deal.price);
  const wasText = formatMoney(deal.was);
  const pctText = formatPercentOff(deal.price, deal.was);
  const savedText = formatSaved(deal.price, deal.was);
  const checkedText = formatCheckedTime(deal.checked);

  let comparisonHtml = '';
  if (siblings && siblings.length > 0) {
    const groupDeals = [deal, ...siblings].sort(
      (a, b) => a.price - b.price || a.store.localeCompare(b.store),
    );
    const sameProduct = groupDeals.every((item) => item.title === deal.title);
    const heading = sameProduct ? 'Same product, other stores' : 'Worth comparing';
    const minPrice = groupDeals[0].price;

    const rowsHtml = groupDeals
      .map((item) => {
        const isCurrent = item.id === deal.id;
        const isCheapest = item.price === minPrice;
        const itemPrice = formatMoney(item.price);
        const itemWas = formatMoney(item.was);
        const itemPct = formatPercentOff(item.price, item.was);

        const tags = [
          isCheapest ? '<span class="tag-cheapest">Cheapest</span>' : '',
          isCurrent ? '<span class="tag-current">Viewing</span>' : '',
        ]
          .filter(Boolean)
          .join('');

        const labelBlock = sameProduct
          ? `<div class="compare-identity">
              <span class="compare-store">${escapeHtml(item.store)}</span>
              ${tags}
            </div>`
          : `<div class="compare-identity">
              <span class="compare-product">${escapeHtml(item.title)}</span>
              <span class="compare-substore">${escapeHtml(item.store)}</span>
              ${tags}
            </div>`;

        const priceBlock = `<div class="compare-pricing">
          <span class="compare-price">${escapeHtml(itemPrice)}</span>
          <s class="compare-was">${escapeHtml(itemWas)}</s>
          <span class="compare-pct">${escapeHtml(itemPct)}</span>
        </div>`;

        if (isCurrent) {
          return `<div class="compare-row is-current">${labelBlock}${priceBlock}</div>`;
        }
        return `<a class="compare-row" href="${dealHref(item.id)}">${labelBlock}${priceBlock}</a>`;
      })
      .join('');

    comparisonHtml = `<section class="compare-section" aria-labelledby="compare-heading">
  <h2 id="compare-heading" class="compare-heading">${escapeHtml(heading)}</h2>
  <div class="compare-list">${rowsHtml}</div>
</section>`;
  }

  return `<article class="deal-page">
  <nav class="deal-nav" aria-label="Breadcrumb">
    <a class="back-link" href="#/">&larr; Back to all deals</a>
  </nav>
  <div class="deal-sheet">
    <p class="detail-meta">${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
    <h1 class="detail-title">${escapeHtml(deal.title)}</h1>

    <div class="detail-price-block">
      <div class="detail-price-main">
        <span class="detail-price-now">${escapeHtml(priceText)}</span>
        <span class="detail-price-was">Usual price <s>${escapeHtml(wasText)}</s></span>
      </div>
      <div class="detail-price-savings">
        <span class="detail-pct">${escapeHtml(pctText)}</span>
        <span class="detail-saved">${escapeHtml(savedText)}</span>
      </div>
    </div>

    <section class="verdict-panel verdict-panel-${escapeHtml(verdict.key)}" aria-label="Price verdict">
      <div class="verdict-panel-head">
        <span class="verdict-badge verdict-${escapeHtml(verdict.key)}">${escapeHtml(verdict.label)}</span>
        <span class="verdict-scale-note">${escapeHtml(verdict.explanation)}</span>
      </div>
      <p class="verdict-panel-note">${escapeHtml(deal.verdictNote)}</p>
    </section>

    <div class="detail-cta-row">
      <a class="btn-store btn-store-lg" href="${safeStoreUrl(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)}</a>
    </div>

    <dl class="provenance-list">
      <div class="provenance-item">
        <dt>Checked</dt>
        <dd>${escapeHtml(checkedText)}</dd>
      </div>
      <div class="provenance-item">
        <dt>Read in</dt>
        <dd>${escapeHtml(deal.source)}</dd>
      </div>
    </dl>
  </div>
  ${comparisonHtml}
</article>`;
}

export function missingView() {
  return `<section class="missing-page">
  <p class="missing-kicker">404</p>
  <h1 class="missing-title">Deal not found</h1>
  <p class="missing-copy">We could not find a deal at that address. It may have been removed or mistyped.</p>
  <a class="btn-store" href="#/">Back to all deals</a>
</section>`;
}
