// The ledger: every entry the household has written down this month, newest first, with a form to add
// one and a way to take a wrong one back out.

import { escape, money, monthLabel, shortDate } from '../format.js';
import { select, today } from '../store.js';
import { sectionHead } from '../ui.js';

export function ledgerPage(filter = 'all') {
  const s = select();
  const lines = s.transactions
    .filter((t) => t.date.startsWith(s.month))
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
  const shown = filter === 'all' ? lines : lines.filter((t) => t.category === filter);
  const spend = shown.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const income = shown.filter((t) => t.amount < 0).reduce((sum, t) => sum + -t.amount, 0);
  const catName = (id) => (s.categories.find((c) => c.id === id) || { name: id }).name;

  // The lines that appear most, so the filter row is useful rather than every line at once.
  const counts = new Map();
  for (const t of lines) if (t.amount > 0) counts.set(t.category, (counts.get(t.category) || 0) + 1);
  const frequent = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return `<div class="page-head">
  <div>
    <span class="eyebrow">${escape(monthLabel(s.month))} · ${lines.length} entries</span>
    <h1>The ledger</h1>
  </div>
  <p class="lede">Everything written down this month, newest first. Add a spend the moment it happens —
  a receipt in a pocket is a spend already forgotten.</p>
</div>

<div class="card">
  ${sectionHead('Write one down', 'It lands in the ledger and comes off its line at once', null)}
  <form class="form-row" data-form="add-spend">
    <div class="field wide"><label for="f-payee">Paid to</label><input id="f-payee" name="payee" type="text" placeholder="Grocer's Row" required></div>
    <div class="field"><label for="f-amount">Amount</label><input id="f-amount" name="amount" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="42.80" required></div>
    <div class="field"><label for="f-date">Date</label><input id="f-date" name="date" type="date" value="${today}" max="${today}"></div>
    <div class="field wide"><label for="f-category">Line</label><select id="f-category" name="category">${s.categories.map((c) => `<option value="${c.id}">${escape(c.name)}</option>`).join('')}</select></div>
    <div class="field"><label for="f-account">Account</label><select id="f-account" name="account">${s.accounts.map((a) => `<option>${escape(a.name)}</option>`).join('')}</select></div>
    <div class="field wide"><label for="f-note">Note</label><input id="f-note" name="note" type="text" placeholder="Weekly shop"></div>
    <button class="btn" type="submit">Add to the ledger</button>
  </form>
</div>

<div class="section">
  <div class="tabs" role="group" aria-label="Filter the ledger by line">
    <button type="button" data-filter="all" aria-pressed="${filter === 'all'}">Everything</button>
    ${frequent.map(([id, n]) => `<button type="button" data-filter="${id}" aria-pressed="${filter === id}">${escape(catName(id))} (${n})</button>`).join('')}
  </div>
</div>

<div class="card section">
  ${sectionHead('This month, line by line', `${shown.length} entries · ${money(spend)} out · ${money(income)} in`, null)}
  <div class="table-wrap">
    <table class="stack">
      <thead><tr><th>Day</th><th>Paid to</th><th>Line</th><th class="col-account">Account</th><th class="num">Out</th><th></th></tr></thead>
      <tbody>
        ${
          shown.length
            ? shown
                .map(
                  (t) => `<tr>
          <td class="dim" data-label="Day">${shortDate(t.date)}</td>
          <td><span class="what">${escape(t.payee)}</span><span class="sub">${escape(t.note)}</span></td>
          <td data-label="Line">${escape(catName(t.category))}</td>
          <td class="dim col-account">${escape(t.account)}</td>
          <td class="num ${t.amount < 0 ? 'pos' : ''}" data-label="Out">${t.amount < 0 ? `+${money(-t.amount)}` : money(t.amount)}</td>
          <td class="num remove-cell"><button class="btn quiet small" type="button" data-remove="${t.id}" aria-label="Take ${escape(t.payee)} out of the ledger">Remove</button></td>
        </tr>`,
                )
                .join('')
            : '<tr><td colspan="6" class="empty">Nothing on this line yet this month.</td></tr>'
        }
      </tbody>
      <tfoot><tr class="total"><td colspan="4">Out this month</td><td class="num">${money(spend)}</td><td></td></tr></tfoot>
    </table>
  </div>
  <p class="card-note">In comes from the salaries and the lodger's rent; it is shown here so the month adds up.
  Removing an entry puts the money back in the account it came from.</p>
</div>`;
}
