// The page the household opens first: what is left to spend, what is still to go out this month, and the
// three things worth knowing before the week starts. Its first screen is two cards side by side — the
// month's spending and the month's bills — with the detail underneath.

import { dueWords, escape, money, moneyWhole, monthLabel, percent, shortDate, shortMonth } from '../format.js';
import { monthlyHistory, select, upcomingBills, today } from '../store.js';
import { chartRow, columns, figure, row, sectionHead, stat } from '../ui.js';

/** One of the three notes the week needs: a heading, a sentence, and how much to care. */
const note = (tone, title, body) =>
  `<li class="note ${tone}">
  <span class="grow"><span class="note-title">${title}</span><span class="note-body">${body}</span></span>
</li>`;

export function overviewPage() {
  const s = select();
  const bills = upcomingBills();
  const unpaid = bills.filter((b) => !b.paid);
  const next = unpaid[0];
  const history = monthlyHistory();
  const last = history[history.length - 2];
  const change = last ? s.spent - last.spent : 0;
  const recent = s.transactions
    .filter((t) => t.date.startsWith(s.month) && t.amount > 0)
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
    .slice(0, 7);
  const groups = [...s.groups].sort((a, b) => b.spent - a.spent);
  const goalTotal = s.goals.reduce((sum, g) => sum + g.target, 0);
  const kept = history.reduce((sum, h) => sum + (h.income - h.spent), 0);

  // The three things the week needs to know, in the order they need knowing.
  const notes = [];
  if (next) {
    const days = next.due - Number(today.slice(8, 10));
    const after = unpaid.length - 1;
    notes.push(
      note(
        'warn',
        `${escape(next.name)} — ${money(next.amount)} ${dueWords(days)}`,
        `${escape(next.payer)} pays it on the ${next.due}${next.due === 1 ? 'st' : next.due === 2 ? 'nd' : next.due === 3 ? 'rd' : 'th'}.
        ${money(s.accounts[0].balance)} is in the joint account today, so it is covered — ${
          after === 0
            ? 'and it is the last bill of the month.'
            : after === 1
              ? 'but the boiler service on the same day comes out of the same pot.'
              : `but the ${after} bills after it come out of the same pot.`
        }`,
      ),
    );
  }
  if (s.overspent.length) {
    notes.push(
      note(
        'warn',
        `${s.overspent.length} line${s.overspent.length === 1 ? ' is' : 's are'} over`,
        `${escape(s.overspent.map((c) => c.name).join(', '))} ${s.overspent.length === 1 ? 'has' : 'have'} gone
        past what the plan gave ${s.overspent.length === 1 ? 'it' : 'them'}. The money came out of the buffer;
        the <a href="#/plan">plan</a> shows where to move it back from.`,
      ),
    );
  }
  if (s.unassigned > 0) {
    notes.push(
      note(
        'calm',
        `${money(s.unassigned)} of this month's income has no job yet`,
        `The plan has given ${money(s.assigned)} of the ${money(s.income)} a line and the rest is still waiting.
        Give it a job on the <a href="#/plan">budget plan</a>, or send it to the <a href="#/goals">rainy-day fund</a>.`,
      ),
    );
  }

  return `<div class="page-head">
  <div>
    <span class="eyebrow">${escape(monthLabel(s.month))} · written up to ${escape(shortDate(today))}</span>
    <h1>What's left this month</h1>
  </div>
  <p class="lede">${money(s.income)} came in. ${money(s.billsLeft)} of bills is still to go out, and
  ${s.goals.length} savings goals are being fed a little every month.</p>
</div>

<div class="grid tiles">
  ${stat('Left of the plan', figure(s.leftToSpend, 'big'), `what is unspent of the ${money(s.assigned)} planned — bills still to come are separate`, s.leftToSpend < 0 ? 'attention' : 'calm')}
  ${stat('Bills still to pay', figure(s.billsLeft, 'mid'), `${unpaid.length} of ${s.bills.length} bills left this month`)}
  ${stat('Spent so far', figure(s.spent, 'mid'), `${percent(s.spent, s.assigned)}% of the plan, ${change >= 0 ? `${money(change)} more` : `${money(-change)} less`} than ${shortMonth(last.month)}`)}
  ${stat('Savings', figure(s.savings, 'mid'), `${percent(s.savings, goalTotal)}% of ${moneyWhole(goalTotal)} across ${s.goals.length} goals`)}
</div>

<div class="grid two section">
  <div class="card">
    ${sectionHead('Where the money went', 'This month, by what it was for', { href: '#/insights', text: 'More in insights →' })}
    <div class="chart">
      ${groups.map((g) => chartRow(g.name, g.spent, s.spent, moneyWhole(g.spent))).join('')}
    </div>
    <div class="legend"><span><i class="in"></i>Spent, by group</span><span class="dim">${money(s.spent)} of ${money(s.assigned)} planned</span></div>
  </div>

  <div class="card">
    ${sectionHead('Before the week starts', 'What the month needs from you', { href: '#/bills', text: 'The bills →' })}
    <ul class="notes">${notes.join('')}</ul>
  </div>
</div>

<div class="grid two section">
  <div class="card">
    ${sectionHead('The last seven spends', 'Newest first, straight from the ledger', { href: '#/ledger', text: 'The whole ledger →' })}
    <ul class="rows">
      ${recent.map((t) => row(t.payee.charAt(0), t.payee, `${shortDate(t.date)} · ${t.note || t.account}`, money(t.amount))).join('')}
    </ul>
  </div>

  <div class="card">
    ${sectionHead('Next out of the account', "The month's bills, in date order", { href: '#/bills', text: 'All bills →' })}
    <ul class="rows">
      ${bills
        .filter((b) => !b.paid)
        .map(
          (b) => `<li>
        <span class="bill-day soon"><small>${shortMonth(`${s.month}-01`)}</small>${b.due}</span>
        <span class="grow"><span class="what">${escape(b.name)}</span><span class="sub">${escape(b.payer)} · ${dueWords(b.days)}</span></span>
        <span class="amount">${money(b.amount)}</span>
      </li>`,
        )
        .join('') || '<li class="empty">Every bill this month has gone out.</li>'}
    </ul>
    <div class="legend" style="margin-top:14px">
      <span>${unpaid.length} still to go</span><span class="dim" style="margin-left:auto">${money(s.billsLeft)} in all</span>
    </div>
  </div>
</div>

<div class="card section">
  ${sectionHead('Six months of money', 'In against out, and what was left over', { href: '#/insights', text: 'Month by month →' })}
  <div class="grid two" style="align-items:center">
    <div>
      ${columns(history)}
      <div class="column-labels">${history.map((h) => `<span>${shortMonth(h.month)}</span>`).join('')}</div>
      <div class="legend"><span><i class="in"></i>In</span><span><i class="out"></i>Out</span><span><i class="over"></i>Out over in</span></div>
    </div>
    <div>
      <p class="card-note" style="margin-top:0">Six months in: ${money(history.reduce((sum, h) => sum + h.income, 0))}.
      Six months out: ${money(history.reduce((sum, h) => sum + h.spent, 0))}. Left over:
      <b>${money(kept)}</b>, an average of ${money(Math.round(kept / history.length))} a month.</p>
      <p class="card-note">August carried the car's service and a week away; October carried the half-term
      club. Every other month kept between $250 and $800, which is what a plan with a buffer in it looks
      like — never dramatic, never negative.</p>
    </div>
  </div>
</div>`;
}
