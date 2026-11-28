// The accounts: what is in each pot today, and a form to move money between them. A transfer here is a
// real change to the balances, and it leaves a note of itself underneath.

import { escape, money, shortDate } from '../format.js';
import { select, today } from '../store.js';
import { figure, sectionHead, stat } from '../ui.js';

export function accountsPage() {
  const s = select();
  const liquid = s.accounts.filter((a) => a.kind !== 'Savings').reduce((sum, a) => sum + a.balance, 0);
  const saved = s.accounts.filter((a) => a.kind === 'Savings').reduce((sum, a) => sum + a.balance, 0);
  const billsDue = s.billsLeft;

  return `<div class="page-head">
  <div>
    <span class="eyebrow">Four accounts · ${money(s.netWorth)} in all</span>
    <h1>The accounts</h1>
  </div>
  <p class="lede">Where the money actually sits, as opposed to where the plan says it should. The
  distinction matters on the 1st of the month, when the bills land before the salaries do.</p>
</div>

<div class="grid tiles">
  ${stat('Everything in all', figure(s.netWorth, 'mid'), 'across four accounts', 'calm')}
  ${stat('Ready to spend', figure(liquid, 'mid'), 'joint current and the cash tin')}
  ${stat('Put away', figure(saved, 'mid'), 'two savings accounts')}
  ${stat('Bills still to come', figure(billsDue, 'mid'), billsDue > liquid ? 'more than is in the current account' : 'covered by the current account', billsDue > liquid ? 'attention' : '')}
</div>

<div class="grid two section">
  ${s.accounts
    .map(
      (a) => `<div class="card">
    <div class="section-head" style="margin-bottom:2px">
      <h3 style="margin-right:auto">${escape(a.name)}</h3>
      <span class="pill ${a.kind === 'Savings' ? 'pine' : ''}">${escape(a.kind)}</span>
    </div>
    <span class="figure mid">${money(a.balance)}</span>
    <p class="card-note">${
      a.kind === 'Savings'
        ? 'Held for its own purpose, not for the month. It comes out only when the thing it is for happens.'
        : a.kind === 'Cash'
          ? 'Notes in the tin by the kettle: the market, the school fair, the odd coffee.'
          : 'Everything comes in here and every bill goes out of it. One month of bills is always held a month ahead.'
    }</p>
  </div>`,
    )
    .join('')}
</div>

<div class="grid side section">
  <div class="card">
    ${sectionHead('Move money between them', 'The balances above change at once, and the move is noted below', null)}
    <form class="form-row" data-form="transfer">
      <div class="field"><label for="x-from">From</label><select id="x-from" name="from">${s.accounts.map((a) => `<option>${escape(a.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="x-to">To</label><select id="x-to" name="to">${s.accounts.map((a) => `<option>${escape(a.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="x-amount">Amount</label><input id="x-amount" name="amount" type="number" inputmode="decimal" min="1" step="1" placeholder="100" required></div>
      <button class="btn" type="submit">Move it</button>
    </form>
    <p class="card-note">A transfer here is bookkeeping: it says where the money is, not what it was for.
    To put money into a goal, use <a href="#/goals">the goals page</a>, which also moves it into the pot.</p>

    <h3 class="section" style="margin-top:24px">Moves made on this device</h3>
    <ul class="rows">
      ${
        (s.transfers || []).length
          ? s.transfers
              .slice(0, 6)
              .map((x) => `<li><span class="badge">⇄</span><span class="grow"><span class="what">${escape(x.from)} → ${escape(x.to)}</span><span class="sub">${shortDate(x.date)}</span></span><span class="amount">${money(x.amount)}</span></li>`)
              .join('')
          : '<li class="empty">No moves yet. The four balances above are as the book was handed over.</li>'
      }
    </ul>
  </div>

  <div class="card">
    <h2>What each pot is for</h2>
    <p class="dim">A pot without a purpose gets raided. These four have one each.</p>
    <dl class="prose">
      <dt>Joint current</dt><dd>The month's working money: salaries in, eleven bills out, and one month's
      bills held in reserve so the 1st is never a surprise.</dd>
      <dt>Rainy-day savings</dt><dd>Three months of essential bills. It is not an emergency fund for
      emergencies; it is a fund for losing a job.</dd>
      <dt>Holiday pot</dt><dd>Cornwall, last week of July. Separate so it is never mistaken for money
      that is available.</dd>
      <dt>Cash tin</dt><dd>${money(85)} for the market, the school fair and the odd coffee. It exists so
      the small spends do not have to be written down twice.</dd>
    </dl>
    <p class="card-note">Together the four come to ${money(s.netWorth)}. The plan works on
    ${money(s.income)} a month, so this is roughly ${(s.netWorth / s.income).toFixed(1)} months of income
    sitting in accounts — most of it in the mortgage's equity rather than here.</p>
  </div>
</div>`;
}
