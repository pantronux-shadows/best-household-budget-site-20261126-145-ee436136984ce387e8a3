// The book itself: the household's figures, what has been changed on this device, and the handful of
// moves a person makes in a budget (assign money to a line, log a spend, tick a bill, top up a goal,
// move money between accounts). Pages read the figures through select() and change them through the
// functions below; main.js re-renders the page after each change.

import { SEED, TODAY } from './data.js';
import { round } from './format.js';

const STORE_KEY = 'tallyhouse.book.v1';

/** The day the book is written up to. Pinned, so the site reads the same in a screenshot as on a desk. */
export const today = TODAY;

const clone = (value) => JSON.parse(JSON.stringify(value));

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return saved && saved.version === SEED.version ? saved : null;
  } catch {
    return null; // A browser with storage turned off still gets a working book, held in memory.
  }
}

const book = loadSaved() || clone(SEED);

const listeners = new Set();

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(book));
  } catch {
    // Storage is full or blocked: the session still works, it just will not be here next time.
  }
  for (const listener of listeners) listener(book);
}

export const subscribe = (fn) => listeners.add(fn);

export const getBook = () => book;

/** The month the ledger is open at, as "2026-11". */
export const monthKey = () => book.month;

/** Everything on one line: what came in, what the plan sets aside, what has gone out, what is left. */
export function select() {
  const month = book.month;
  const income = book.income.reduce((sum, line) => sum + line.amount, 0);
  const assigned = book.categories.reduce((sum, c) => sum + c.assigned, 0);
  const spentBy = new Map();
  let spent = 0;
  for (const t of book.transactions) {
    if (!t.date.startsWith(month) || t.amount <= 0) continue;
    spent = round(spent + t.amount);
    spentBy.set(t.category, round((spentBy.get(t.category) || 0) + t.amount));
  }
  const categories = book.categories.map((c) => {
    const used = spentBy.get(c.id) || 0;
    return { ...c, spent: used, left: round(c.assigned - used), over: used > c.assigned && c.assigned > 0 };
  });
  const groups = [];
  for (const c of categories) {
    let group = groups.find((g) => g.name === c.group);
    if (!group) groups.push((group = { name: c.group, assigned: 0, spent: 0, lines: [] }));
    group.assigned = round(group.assigned + c.assigned);
    group.spent = round(group.spent + c.spent);
    group.lines.push(c);
  }
  for (const g of groups) g.left = round(g.assigned - g.spent);
  const bills = book.bills.map((b) => ({ ...b, paid: book.paid.includes(b.id) }));
  const billsTotal = round(bills.reduce((sum, b) => sum + b.amount, 0));
  const billsPaid = round(bills.filter((b) => b.paid).reduce((sum, b) => sum + b.amount, 0));
  const savings = round(book.goals.reduce((sum, g) => sum + g.saved, 0));
  const netWorth = round(book.accounts.reduce((sum, a) => sum + a.balance, 0));
  return {
    month,
    income: round(income),
    assigned: round(assigned),
    unassigned: round(income - assigned),
    spent,
    leftToSpend: round(assigned - spent),
    categories,
    groups,
    bills,
    billsTotal,
    billsPaid,
    billsLeft: round(billsTotal - billsPaid),
    goals: book.goals,
    savings,
    accounts: book.accounts,
    transfers: book.transfers || [],
    netWorth,
    transactions: book.transactions,
    overspent: categories.filter((c) => c.over),
    spentBy,
  };
}

/** The bills in the order the month meets them, soonest first from today. */
export function upcomingBills() {
  const state = select();
  return state.bills
    .map((b) => ({ ...b, days: b.due - Number(today.slice(8, 10)) }))
    .sort((a, b) => a.days - b.days);
}

/** Six months of income and spending, oldest first, ending with the month the book is open at. A month the
 *  ledger still holds line by line is counted from those lines, so the chart and the ledger never disagree. */
export function monthlyHistory() {
  const state = select();
  const months = new Map(book.history.map((h) => [h.month, { month: h.month, income: h.income, spent: h.spent }]));
  const fromLedger = new Map();
  for (const t of book.transactions) {
    const key = t.date.slice(0, 7);
    const row = fromLedger.get(key) || { income: 0, spent: 0 };
    if (t.amount < 0) row.income = round(row.income - t.amount);
    else row.spent = round(row.spent + t.amount);
    fromLedger.set(key, row);
  }
  for (const [month, row] of fromLedger) {
    if (month !== book.month) months.set(month, { month, income: row.income, spent: row.spent });
  }
  months.set(book.month, { month: book.month, income: state.income, spent: state.spent });
  return [...months.values()].sort((a, b) => (a.month < b.month ? -1 : 1)).slice(-6);
}

/** The month before the one the book is open at, and what each line of it cost. */
export function lastMonthSpend() {
  const [y, m] = book.month.split('-').map(Number);
  const previous = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  const byCategory = new Map();
  for (const t of book.transactions) {
    if (!t.date.startsWith(previous) || t.amount <= 0) continue;
    byCategory.set(t.category, round((byCategory.get(t.category) || 0) + t.amount));
  }
  return { month: previous, byCategory };
}

/** The lines that moved most between last month and this one, largest change first. */
export function biggestChanges(limit = 3) {
  const state = select();
  const previous = lastMonthSpend();
  return state.categories
    .map((c) => ({
      name: c.name,
      was: previous.byCategory.get(c.id) || 0,
      now: c.spent,
      change: round(c.spent - (previous.byCategory.get(c.id) || 0)),
    }))
    .filter((row) => row.was > 0 || row.now > 0)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, limit);
}

// ---------------------------------------------------------------- the moves

/** Give a line more or less of this month's money. The plan's running total follows at once. */
export function assignTo(categoryId, amount) {
  const line = book.categories.find((c) => c.id === categoryId);
  if (!line) return;
  line.assigned = Math.max(0, round(Number(amount) || 0));
  save();
}

/** Log a spend. A payee, a line and an amount are enough; the date defaults to today. */
export function addTransaction({ payee, category, account, amount, date, note }) {
  const value = round(Number(amount) || 0);
  if (!payee || !value) return false;
  book.transactions.unshift({
    id: `t-${Date.now().toString(36)}-${book.transactions.length}`,
    date: date || today,
    payee,
    category,
    account: account || 'Joint current',
    amount: Math.abs(value),
    note: note || '',
  });
  const account_ = book.accounts.find((a) => a.name === (account || 'Joint current'));
  if (account_) account_.balance = round(account_.balance - Math.abs(value));
  save();
  return true;
}

export function removeTransaction(id) {
  const index = book.transactions.findIndex((t) => t.id === id);
  if (index === -1) return;
  const [gone] = book.transactions.splice(index, 1);
  const account = book.accounts.find((a) => a.name === gone.account);
  if (account && gone.amount > 0) account.balance = round(account.balance + gone.amount);
  save();
}

/** Tick a bill off, or put it back. A ticked bill is one the month has already paid. */
export function toggleBill(billId) {
  const at = book.paid.indexOf(billId);
  if (at === -1) book.paid.push(billId);
  else book.paid.splice(at, 1);
  save();
}

/** Money into a savings goal, taken from the joint account. */
export function addToGoal(goalId, amount) {
  const goal = book.goals.find((g) => g.id === goalId);
  const value = round(Number(amount) || 0);
  if (!goal || value <= 0) return;
  goal.saved = round(Math.min(goal.target, goal.saved + value));
  save();
}

/** Move money between the household's own accounts, and keep a note of the move. */
export function transfer(fromName, toName, amount) {
  const value = round(Number(amount) || 0);
  const from = book.accounts.find((a) => a.name === fromName);
  const to = book.accounts.find((a) => a.name === toName);
  if (!from || !to || from === to || value <= 0 || value > from.balance) return false;
  from.balance = round(from.balance - value);
  to.balance = round(to.balance + value);
  book.transfers.unshift({ id: `x-${Date.now().toString(36)}`, from: from.name, to: to.name, amount: value, date: today });
  save();
  return true;
}

/** Put the book back the way it was handed over, with the sample month in place. */
export function resetBook() {
  const fresh = clone(SEED);
  for (const key of Object.keys(book)) delete book[key];
  Object.assign(book, fresh);
  save();
}
