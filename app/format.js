// Formatting helpers for prices, discounts, savings, and UTC check timestamps.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const wholeDollarFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const centsDollarFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(amount) {
  const n = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(n)) return '$0';
  const isWhole = Math.abs(n - Math.round(n)) < 1e-9;
  return isWhole ? wholeDollarFmt.format(Math.round(n)) : centsDollarFmt.format(n);
}

export function savedAmount(price, was) {
  const diff = Number(was) - Number(price);
  if (!Number.isFinite(diff) || diff <= 0) return 0;
  return Math.round(diff * 100) / 100;
}

export function exactPercentOff(price, was) {
  const w = Number(was);
  const p = Number(price);
  if (!Number.isFinite(w) || !Number.isFinite(p) || w <= 0 || p >= w) return 0;
  return ((w - p) / w) * 100;
}

export function percentOff(price, was) {
  return Math.round(exactPercentOff(price, was));
}

export function formatPercentOff(price, was) {
  return `${percentOff(price, was)}% off`;
}

export function formatSaved(price, was) {
  return `Save ${formatMoney(savedAmount(price, was))}`;
}

export function formatCheckedTime(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString || '');
  const month = MONTHS[d.getUTCMonth()];
  const day = d.getUTCDate();
  const year = d.getUTCFullYear();
  const hours24 = d.getUTCHours();
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${month} ${day}, ${year}, ${hours12}:${minutes} ${period} UTC`;
}

export function formatCheckedDate(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString || '');
  const month = MONTHS[d.getUTCMonth()];
  const day = d.getUTCDate();
  const year = d.getUTCFullYear();
  return `${month} ${day}, ${year} (UTC)`;
}
