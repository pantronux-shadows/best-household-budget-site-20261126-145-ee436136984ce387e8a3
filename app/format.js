// Turning the book's numbers into the words on the page: money, dates, and the small pieces of
// arithmetic every page needs (how far through a month we are, how many months a goal has left).

const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const moneyWholeFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** $1,450.00 — every figure in the ledger, to the cent. */
export const money = (n) => moneyFormat.format(round(n));

/** $1,450 — headline figures, where the cents would only be noise. */
export const moneyWhole = (n) => moneyWholeFormat.format(round(n));

/** A share as a whole percentage, never wider than 100%: 0.37 -> "37%". */
export const percent = (part, whole) => (whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0);

export const round = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** "2026-11-28" read as a plain calendar day, with no time zone in the way. */
export const day = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-11" -> "November 2026"; the month the book is open at. */
export const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
};

export const shortMonth = (key) => {
  const [, m] = key.split('-').map(Number);
  return MONTH_NAMES[m - 1].slice(0, 3);
};

/** "28 Nov" — the way a date is written on a bill pinned to the fridge. */
export const shortDate = (iso) => {
  const d = day(iso);
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`;
};

/** Whole days from one calendar day to another; negative when the second is already past. */
export const daysBetween = (fromIso, toIso) => Math.round((day(toIso) - day(fromIso)) / 86400000);

/** A date this many months after the given one, as "June 2027". */
export const monthsAhead = (fromIso, months) => {
  const d = day(fromIso);
  const total = d.getMonth() + Math.max(0, Math.round(months));
  const year = d.getFullYear() + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  return `${MONTH_NAMES[month]} ${year}`;
};

/** "due today", "due in 3 days", "6 days overdue". */
export const dueWords = (days) => {
  if (days === 0) return 'due today';
  if (days === 1) return 'due tomorrow';
  if (days > 1) return `due in ${days} days`;
  if (days === -1) return '1 day overdue';
  return `${-days} days overdue`;
};

/** A name safe to put in a page: ampersands and angle brackets are the only things a payee can carry. */
export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** The initial a payee's badge shows, so a list of shops is scannable without logos. */
export const initial = (s) => String(s).replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase() || '·';
