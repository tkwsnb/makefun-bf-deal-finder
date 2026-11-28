// The DealCheck verdict scale and "Best first" scoring.

import { exactPercentOff } from './format.js';

export const VERDICTS = {
  'record-low': {
    key: 'record-low',
    label: 'Record low',
    rank: 5,
    explanation: 'Lowest verified price seen for this product.',
  },
  strong: {
    key: 'strong',
    label: 'Strong price',
    rank: 4,
    explanation: 'A genuine, deep cut off a real everyday price.',
  },
  fair: {
    key: 'fair',
    label: 'Fair price',
    rank: 3,
    explanation: 'A real discount worth taking if you were already shopping for it.',
  },
  thin: {
    key: 'thin',
    label: 'Thin discount',
    rank: 2,
    explanation: 'A modest cut — sometimes the only discount available, rarely a must-buy.',
  },
  inflated: {
    key: 'inflated',
    label: 'Inflated anchor',
    rank: 1,
    explanation: 'A big percentage on paper, measured against a list price nobody really pays.',
  },
};

export const VERDICT_ORDER = ['record-low', 'strong', 'fair', 'thin', 'inflated'];

export function getVerdict(key) {
  return VERDICTS[key] || {
    key: 'fair',
    label: 'Fair price',
    rank: 3,
    explanation: 'A checked sale price.',
  };
}

// Verdict rank dominates; within the same verdict tier, larger percentage off ranks higher.
export function dealScore(deal) {
  const rank = getVerdict(deal.verdict).rank;
  const pct = exactPercentOff(deal.price, deal.was);
  return rank * 1000 + pct;
}
