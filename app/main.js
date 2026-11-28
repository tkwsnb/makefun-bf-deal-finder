// Hash router, board control wiring, and render lifecycle for DealCheck.

import { deals } from './data.js';
import {
  DEFAULT_STATE,
  applyFilters,
  hasActiveFilters,
  normalizeMin,
  normalizeState,
} from './filters.js';
import {
  boardResultsHtml,
  boardView,
  dealView,
  headerStatsHtml,
  missingView,
} from './views.js';

window.__shotReady = false;

const appEl = document.getElementById('app');
const statsEl = document.getElementById('header-stats');
const dealById = new Map(deals.map((deal) => [deal.id, deal]));

let boardState = { ...DEFAULT_STATE };
let activeRoute = '';

function parseHash(rawHash) {
  const cleaned = (rawHash || '#/').replace(/^#/, '');
  const qIndex = cleaned.indexOf('?');
  const rawPath = qIndex === -1 ? cleaned : cleaned.slice(0, qIndex);
  const rawQuery = qIndex === -1 ? '' : cleaned.slice(qIndex + 1);
  const path = rawPath === '' ? '/' : rawPath;

  if (path === '/') {
    const params = new URLSearchParams(rawQuery);
    const state = normalizeState(
      {
        q: params.get('q') ?? '',
        cat: params.get('cat') ?? '',
        store: params.get('store') ?? '',
        min: params.get('min') ?? 0,
        sort: params.get('sort') ?? 'best',
      },
      deals,
    );
    return { route: 'board', state };
  }

  const dealMatch = path.match(/^\/deal\/([^/]+)\/?$/);
  if (dealMatch) {
    let id = dealMatch[1];
    try {
      id = decodeURIComponent(id);
    } catch {
      // keep raw segment so unknown malformed ids fall through cleanly to missingView
    }
    return { route: 'deal', id };
  }

  return { route: 'missing' };
}

function buildBoardHash(state) {
  const params = new URLSearchParams();
  if (state.q && state.q.trim() !== '') params.set('q', state.q.trim());
  if (state.cat) params.set('cat', state.cat);
  if (state.store) params.set('store', state.store);
  if (state.min === 'record-low') {
    params.set('min', 'record-low');
  } else if (typeof state.min === 'number' && state.min > 0) {
    params.set('min', String(state.min));
  }
  if (state.sort && state.sort !== 'best') params.set('sort', state.sort);
  const qs = params.toString();
  return qs ? `#/?${qs}` : '#/';
}

function syncBoardHash(state) {
  const target = buildBoardHash(state);
  if (window.location.hash !== target) {
    window.history.replaceState(null, '', target);
  }
}

function updateBoardResults() {
  window.__shotReady = false;

  const shown = applyFilters(deals, boardState);
  const region = document.getElementById('deals-region');
  const countEl = document.getElementById('results-count');
  const clearBtn = document.getElementById('clear-filters-btn');

  if (region) region.innerHTML = boardResultsHtml(shown);
  if (countEl) countEl.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  if (clearBtn) clearBtn.hidden = !hasActiveFilters(boardState);

  const chipButtons = appEl.querySelectorAll('.chip[data-cat]');
  for (const btn of chipButtons) {
    const isSelected = btn.dataset.cat.toLowerCase() === boardState.cat.toLowerCase();
    btn.classList.toggle('is-active', isSelected);
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  }

  syncBoardHash(boardState);
  window.__shotReady = true;
}

function resetFilters() {
  boardState = {
    ...boardState,
    q: '',
    cat: '',
    store: '',
    min: 0,
  };

  const qInput = document.getElementById('filter-q');
  const storeSelect = document.getElementById('filter-store');
  const minSelect = document.getElementById('filter-min');

  if (qInput) qInput.value = '';
  if (storeSelect) storeSelect.value = '';
  if (minSelect) minSelect.value = '0';

  updateBoardResults();
}

function bindBoardControls() {
  const qInput = document.getElementById('filter-q');
  const storeSelect = document.getElementById('filter-store');
  const minSelect = document.getElementById('filter-min');
  const sortSelect = document.getElementById('filter-sort');

  if (qInput) {
    qInput.addEventListener('input', (event) => {
      boardState = { ...boardState, q: event.target.value };
      updateBoardResults();
    });
  }

  if (storeSelect) {
    storeSelect.addEventListener('change', (event) => {
      boardState = { ...boardState, store: event.target.value };
      updateBoardResults();
    });
  }

  if (minSelect) {
    minSelect.addEventListener('change', (event) => {
      boardState = { ...boardState, min: normalizeMin(event.target.value) };
      updateBoardResults();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (event) => {
      boardState = { ...boardState, sort: event.target.value };
      updateBoardResults();
    });
  }
}

appEl.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip[data-cat]');
  if (chip && activeRoute === 'board') {
    const nextCat = chip.dataset.cat ?? '';
    boardState = { ...boardState, cat: nextCat };
    updateBoardResults();
    return;
  }

  const resetBtn = event.target.closest('[data-action="reset"]');
  if (resetBtn && activeRoute === 'board') {
    resetFilters();
  }
});

function render() {
  window.__shotReady = false;

  const parsed = parseHash(window.location.hash);
  const previousRoute = activeRoute;
  activeRoute = parsed.route;

  if (parsed.route === 'board') {
    boardState = parsed.state;
    const shown = applyFilters(deals, boardState);
    appEl.innerHTML = boardView(boardState, shown, deals);
    bindBoardControls();
    document.title = 'DealCheck — Black Friday Deals';
  } else if (parsed.route === 'deal') {
    const deal = dealById.get(parsed.id);
    if (deal) {
      const siblings = deal.group
        ? deals.filter((item) => item.group === deal.group && item.id !== deal.id)
        : [];
      appEl.innerHTML = dealView(deal, siblings);
      document.title = `${deal.title} — DealCheck`;
    } else {
      activeRoute = 'missing';
      appEl.innerHTML = missingView();
      document.title = 'Deal not found — DealCheck';
    }
  } else {
    appEl.innerHTML = missingView();
    document.title = 'Deal not found — DealCheck';
  }

  if (previousRoute && previousRoute !== activeRoute) {
    window.scrollTo(0, 0);
  } else if (activeRoute === 'deal') {
    window.scrollTo(0, 0);
  }

  window.__shotReady = true;
}

if (statsEl) {
  statsEl.innerHTML = headerStatsHtml(deals);
}

window.addEventListener('hashchange', render);
render();
