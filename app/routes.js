// The site's five pages and the addresses they live at. A route is a path after the hash: #/plan, and
// #/ledger/groceries for the ledger narrowed to one line. Every page is one function returning HTML.

import { accountsPage } from './pages/accounts.js';
import { billsPage } from './pages/bills.js';
import { goalsPage } from './pages/goals.js';
import { guidePage } from './pages/guide.js';
import { insightsPage } from './pages/insights.js';
import { ledgerPage } from './pages/ledger.js';
import { overviewPage } from './pages/overview.js';
import { planPage } from './pages/plan.js';

export const ROUTES = [
  { path: 'overview', title: 'This month', nav: 'This month', render: () => overviewPage() },
  { path: 'plan', title: 'Budget plan', nav: 'Plan', render: () => planPage() },
  { path: 'ledger', title: 'Ledger', nav: 'Ledger', render: (arg) => ledgerPage(arg || 'all') },
  { path: 'bills', title: 'Bills', nav: 'Bills', render: () => billsPage() },
  { path: 'goals', title: 'Savings goals', nav: 'Goals', render: () => goalsPage() },
  { path: 'insights', title: 'Insights', nav: 'Insights', render: () => insightsPage() },
  { path: 'accounts', title: 'Accounts', nav: 'Accounts', render: () => accountsPage() },
  { path: 'guide', title: 'How this book works', nav: 'How it works', render: () => guidePage() },
];

export const HOME = 'overview';

/** "#/ledger/groceries" -> { route, arg } for the page to render. An unknown address falls back home. */
export function parse(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const [name, ...rest] = raw.split('/');
  const route = ROUTES.find((r) => r.path === name) || ROUTES.find((r) => r.path === HOME);
  let arg = rest.join('/');
  try {
    arg = decodeURIComponent(arg);
  } catch {
    arg = '';
  }
  return { route, arg };
}

export const href = (path, arg) => `#/${path}${arg ? `/${encodeURIComponent(arg)}` : ''}`;
