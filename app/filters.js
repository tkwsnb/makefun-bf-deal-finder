// Pure filtering, sorting, and facet helpers for deals.

import { exactPercentOff, percentOff, savedAmount } from './format.js';
import { dealScore } from './verdicts.js';

export const DEFAULT_STATE = Object.freeze({
  q: '',
  cat: '',
  store: '',
  min: 0,
  sort: 'best',
});

const VALID_SORTS = new Set(['best', 'percent', 'saved', 'price']);

export function normalizeMin(raw) {
  if (raw === 'record-low' || raw === 'record') return 'record-low';
  if (raw === '' || raw === null || raw === undefined || raw === false) return 0;
  const num = Number(raw);
  if (Number.isFinite(num) && num > 0) return Math.round(num);
  return 0;
}

export function normalizeState(raw = {}, deals = []) {
  const q = typeof raw.q === 'string' ? raw.q : '';
  let cat = typeof raw.cat === 'string' ? raw.cat.trim() : '';
  let store = typeof raw.store === 'string' ? raw.store.trim() : '';

  if (deals.length > 0) {
    if (cat) {
      const match = deals.find((d) => d.category.toLowerCase() === cat.toLowerCase());
      if (match) cat = match.category;
    }
    if (store) {
      const match = deals.find((d) => d.store.toLowerCase() === store.toLowerCase());
      if (match) store = match.store;
    }
  }

  const min = normalizeMin(raw.min);
  const sort = VALID_SORTS.has(raw.sort) ? raw.sort : 'best';

  return { q, cat, store, min, sort };
}

export function hasActiveFilters(state) {
  return Boolean(
    (state.q && state.q.trim() !== '') ||
      state.cat !== '' ||
      state.store !== '' ||
      (state.min !== 0 && state.min !== '0'),
  );
}

export function categoriesOf(deals) {
  const counts = new Map();
  for (const deal of deals) {
    counts.set(deal.category, (counts.get(deal.category) || 0) + 1);
  }
  return Array.from(counts, ([name, count]) => ({ name, count })).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

export function storesOf(deals) {
  const counts = new Map();
  for (const deal of deals) {
    counts.set(deal.store, (counts.get(deal.store) || 0) + 1);
  }
  return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export function applyFilters(deals, rawState) {
  const state = normalizeState(rawState);
  const queryTerms = state.q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const catLower = state.cat.toLowerCase();
  const storeLower = state.store.toLowerCase();

  const filtered = deals.filter((deal) => {
    if (catLower && deal.category.toLowerCase() !== catLower) return false;
    if (storeLower && deal.store.toLowerCase() !== storeLower) return false;

    if (state.min === 'record-low') {
      if (deal.verdict !== 'record-low') return false;
    } else if (typeof state.min === 'number' && state.min > 0) {
      if (percentOff(deal.price, deal.was) < state.min) return false;
    }

    if (queryTerms.length > 0) {
      const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      for (const term of queryTerms) {
        if (!haystack.includes(term)) return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (state.sort) {
      case 'percent':
        return (
          exactPercentOff(b.price, b.was) - exactPercentOff(a.price, a.was) ||
          savedAmount(b.price, b.was) - savedAmount(a.price, a.was) ||
          dealScore(b) - dealScore(a)
        );
      case 'saved':
        return (
          savedAmount(b.price, b.was) - savedAmount(a.price, a.was) ||
          exactPercentOff(b.price, b.was) - exactPercentOff(a.price, a.was) ||
          dealScore(b) - dealScore(a)
        );
      case 'price':
        return (
          a.price - b.price ||
          dealScore(b) - dealScore(a) ||
          a.title.localeCompare(b.title)
        );
      case 'best':
      default:
        return (
          dealScore(b) - dealScore(a) ||
          savedAmount(b.price, b.was) - savedAmount(a.price, a.was) ||
          a.title.localeCompare(b.title)
        );
    }
  });

  return sorted;
}
