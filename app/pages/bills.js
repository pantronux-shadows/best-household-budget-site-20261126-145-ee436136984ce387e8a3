// The bills page: what goes out every month, on what day, from which account, and which of them the
// month has already paid. Ticking one is a real change to the book.

import { dueWords, escape, money, monthLabel, shortMonth } from '../format.js';
import { select, today } from '../store.js';
import { figure, sectionHead, stat } from '../ui.js';

const ordinal = (n) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);

export function billsPage() {
  const s = select();
  const dayOfMonth = Number(today.slice(8, 10));
  const bills = [...s.bills].sort((a, b) => a.due - b.due);
  const unpaid = bills.filter((b) => !b.paid);
  const next = unpaid[0];
  const byAccount = new Map();
  for (const b of bills) byAccount.set(b.payer, (byAccount.get(b.payer) || 0) + b.amount);
  const fixed = bills.filter((b) => ['mortgage', 'council', 'childcare', 'home-insurance', 'car-loan'].includes(b.category));
  const fixedTotal = fixed.reduce((sum, b) => sum + b.amount, 0);

  return `<div class="page-head">
  <div>
    <span class="eyebrow">${escape(monthLabel(s.month))} · ${bills.length} regular bills</span>
    <h1>The bills</h1>
  </div>
  <p class="lede">The same eleven payments land every month. Tick one off when it has gone out; the
  figure at the top is what is still to come, not what the year costs.</p>
</div>

<div class="grid tiles">
  ${stat('Still to go out', figure(s.billsLeft, 'mid'), `${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} left in ${monthLabel(s.month).split(' ')[0]}`, unpaid.length ? 'attention' : 'calm')}
  ${stat('Already paid', figure(s.billsPaid, 'mid'), `${bills.length - unpaid.length} of ${bills.length} bills`)}
  ${stat('Every month, in all', figure(s.billsTotal, 'mid'), `${money(fixedTotal)} of it fixed and unavoidable`)}
  ${stat('Biggest single bill', figure(Math.max(...bills.map((b) => b.amount)), 'mid'), bills.find((b) => b.amount === Math.max(...bills.map((x) => x.amount))).name)}
</div>

${next ? `<div class="callout section"><strong>${escape(next.name)} is next, ${dueWords(next.due - dayOfMonth)}</strong>
<p>${money(next.amount)} leaves ${escape(next.payer)} on the ${ordinal(next.due)}. The account holds
${money(s.accounts[0].balance)} today, and ${money(unpaid.reduce((sum, b) => sum + b.amount, 0))} of bills is still to come out of it.</p></div>` : ''}

<div class="card section">
  ${sectionHead('This month, in date order', 'Tap the box when a bill has gone out', null)}
  <div class="table-wrap">
    <table class="stack">
      <thead><tr><th>Day</th><th>Bill</th><th>Account</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${bills
          .map((b) => {
            const days = b.due - dayOfMonth;
            const soon = !b.paid && days >= 0 && days <= 3;
            const line = s.categories.find((c) => c.id === b.category);
            return `<tr>
          <td class="day-cell"><span class="bill-day ${b.paid ? 'paid' : soon ? 'soon' : ''}"><small>${shortMonth(`${s.month}-01`)}</small>${b.due}</span></td>
          <td class="bill-what" data-day="${shortMonth(`${s.month}-01`)} ${b.due}"><span class="what">${escape(b.name)}</span>
            <span class="sub">${line ? `line: ${escape(line.name)} — ${money(line.assigned)} given, ${money(line.spent)} used` : escape(b.payer)}</span></td>
          <td class="dim col-account">${escape(b.payer)}</td>
          <td class="num" data-label="Amount">${money(b.amount)}</td>
          <td data-label="Status"><span class="pill ${b.paid ? 'pine' : soon ? 'clay' : ''}">${b.paid ? 'paid' : dueWords(days)}</span></td>
          <td class="num remove-cell"><button class="check" type="button" data-bill="${b.id}" aria-pressed="${b.paid}" aria-label="${b.paid ? 'Mark' : 'Mark'} ${escape(b.name)} ${b.paid ? 'unpaid' : 'paid'}">✓</button></td>
        </tr>`;
          })
          .join('')}
      </tbody>
      <tfoot><tr class="total"><td colspan="3">Every bill this month</td><td class="num">${money(s.billsTotal)}</td><td colspan="2">${money(s.billsLeft)} left</td></tr></tfoot>
    </table>
  </div>
</div>

<div class="grid two section">
  <div class="card">
    <h2>What is fixed and what is not</h2>
    <p class="dim">Roughly ${Math.round((fixedTotal / s.billsTotal) * 100)}% of the month's bills cannot be
    moved: the mortgage, the council tax, the childcare, the insurance and the car loan. The rest can be
    argued with, and two of them are worth arguing with this year.</p>
    <ul class="rows">
      <li><span class="badge">N</span><span class="grow"><span class="what">Northline Power — $155</span><span class="sub">Last year's average was $131. The price cap moved in April.</span></span><span class="amount"><a href="#/insights">Compare →</a></span></li>
      <li><span class="badge">L</span><span class="grow"><span class="what">Loom Fibre — $55</span><span class="sub">Out of contract in February; the renewal quote is $68.</span></span><span class="amount"><a href="#/insights">Compare →</a></span></li>
      <li><span class="badge">W</span><span class="grow"><span class="what">Woldsure home — $62</span><span class="sub">Buildings and contents, $250 excess, renewed each November.</span></span><span class="amount"><span class="pill">renewed</span></span></li>
    </ul>
  </div>
  <div class="card">
    <h2>When the money has to be there</h2>
    <p class="dim">The account is paid twice a month — Jo on the 15th, Alex on the 25th — and the bills are
    front-loaded. That is the one structural problem in this budget.</p>
    <table>
      <thead><tr><th>Account</th><th class="num">Bills a month</th></tr></thead>
      <tbody>${[...byAccount.entries()].map(([name, total]) => `<tr><td>${escape(name)}</td><td class="num">${money(total)}</td></tr>`).join('')}</tbody>
    </table>
    <p class="card-note">On the 1st, $2,310 leaves in three payments before either salary has landed for
    the month. The ${money(s.accounts[0].balance)} sitting in the joint account is there for exactly that
    reason: it is one month's bills, held a month ahead.</p>
  </div>
</div>`;
}
