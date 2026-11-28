// The budget plan: every line this month's money has to cover, what each was given, what it has used,
// and what is left. The figures in the "given" column are the household's to change, and the running
// total at the top moves with them.

import { escape, money, moneyWhole, monthLabel, percent } from '../format.js';
import { biggestChanges, lastMonthSpend, select } from '../store.js';
import { figure, sectionHead, stat } from '../ui.js';

const groupBlurb = {
  Housing: 'The roof, the tax on it, and keeping it standing.',
  Utilities: 'What the house drinks every month, whether or not anyone is home.',
  Living: 'Food, the things food is cooked in, and what people wear.',
  Transport: 'Getting to work, school and the shop.',
  Family: 'Childcare, school, and the clubs that keep two children busy.',
  Health: 'The small, steady costs of staying well.',
  Money: 'Debt, savings, and the promises made to other people.',
};

export function planPage() {
  const s = select();
  const previous = lastMonthSpend();
  const changes = biggestChanges(3);
  const given = s.assigned;
  const left = s.unassigned;

  const groups = s.groups
    .map((g) => {
      const lines = g.lines
        .map((c) => {
          const was = previous.byCategory.get(c.id) || 0;
          return `<tr>
        <td>
          <label class="sr-only" for="assign-${c.id}">Given to ${escape(c.name)}</label>
          <span class="what">${escape(c.name)}</span>
          <span class="sub">${was ? `spent ${money(was)} in ${monthLabel(previous.month).split(' ')[0]}` : 'nothing spent last month'}</span>
        </td>
        <td class="num" data-label="Given">
          <span class="stepper">
            <button type="button" data-step="${c.id}" data-by="-10" aria-label="Give ${escape(c.name)} ten dollars less">−</button>
            <input type="number" inputmode="decimal" min="0" step="5" value="${c.assigned}" data-assign="${c.id}">
            <button type="button" data-step="${c.id}" data-by="10" aria-label="Give ${escape(c.name)} ten dollars more">+</button>
          </span>
        </td>
        <td class="num" data-label="Used">${money(c.spent)}</td>
        <td class="num ${c.left < 0 ? 'neg' : ''}" data-label="Left">${money(c.left)}</td>
        <td class="progress-cell" data-label="Used so far">
          <div class="bar ${c.over ? 'warn' : ''} thin"><span style="width:${percent(c.spent, Math.max(c.assigned, c.spent, 1))}%"></span></div>
          <span class="sub ${c.over ? 'neg' : 'dim'}">${c.assigned > 0 ? `${Math.round((c.spent / c.assigned) * 100)}% used` : 'not funded'}</span>
        </td>
      </tr>`;
        })
        .join('');
      return `<tbody>
      <tr class="group-row"><th colspan="5">
        <span class="group-name">${escape(g.name)}</span>
        <span class="group-note">${escape(groupBlurb[g.name] || '')}</span>
        <span class="group-sum">${money(g.assigned)} given · ${money(g.spent)} used · <b class="${g.left < 0 ? 'neg' : ''}">${money(g.left)}</b> left</span>
      </th></tr>
      ${lines}
    </tbody>`;
    })
    .join('');

  return `<div class="page-head">
  <div>
    <span class="eyebrow">${escape(monthLabel(s.month))}</span>
    <h1>The budget plan</h1>
  </div>
  <p class="lede">Every dollar that comes in is given a job before it is spent. Change a figure in the
  “given” column and the total at the top follows — nothing is saved until you press Save, and nothing
  here is a guess.</p>
  <button class="btn" type="button" data-action="save-plan">Save the plan</button>
</div>

<div class="grid tiles">
  ${stat('Money in', figure(s.income, 'mid'), 'three incomes, every month', 'calm')}
  <div class="card stat"><span class="label">Given a job</span><span class="figure-slot" data-plan-total>${figure(given, 'mid')}</span><span class="under" data-plan-share>${percent(given, s.income)}% of what comes in</span></div>
  ${stat('Still to give', figure(left, 'mid'), left > 0 ? 'waiting for a line' : left < 0 ? 'the plan is over the money' : 'every dollar has a job', left < 0 ? 'attention' : '')}
  ${stat('Spent so far', figure(s.spent, 'mid'), `${money(s.leftToSpend)} of the plan left`)}
</div>

${left > 0 ? `<div class="callout section"><strong>${money(left)} is still unassigned</strong>
<p>Until it has a line it will drift into whatever the week asks for. The usual answers: the
<a href="#/goals">rainy-day fund</a>, the car service fund, or next month's Christmas. Give it a job below and press Save.</p></div>` : ''}

<div class="card section">
  ${sectionHead('Where each line stands', 'Given, used and left, by group', { href: '#/ledger', text: 'What was actually spent →' })}
  <div class="table-wrap">
    <table class="plan">
      <thead><tr><th>Line</th><th class="num">Given</th><th class="num">Used</th><th class="num">Left</th><th>Progress</th></tr></thead>
      ${groups}
    </table>
  </div>
</div>

<div class="grid two section">
  <div class="card">
    <h2>How the plan is built</h2>
    <p class="dim">The order matters more than the amounts. Housing and the bills that keep the lights on
    are paid first, out of money that has already arrived; food and fuel next; savings and debt after that,
    on the same day every month, so they are never the thing that gets skipped.</p>
    <dl class="prose">
      ${s.groups
        .map((g) => `<dt>${escape(g.name)}</dt><dd>${money(g.assigned)} — ${escape(groupBlurb[g.name] || '')}</dd>`)
        .join('')}
      <dt>In all</dt><dd>${money(s.assigned)} of the ${money(s.income)} that comes in.</dd>
    </dl>
    <p class="card-note">The buffer is the line that makes the rest work: ${money(30)} a month that is not
    meant to be spent, so an overspend on groceries comes out of it instead of out of the mortgage.</p>
  </div>
  <div class="card">
    <h2>What changed since last month</h2>
    <p class="dim">The three lines that moved most between ${escape(monthLabel(previous.month))} and now.</p>
    <ul class="rows">
      ${changes
        .map(
          (c) => `<li>
        <span class="badge ${c.change > 0 ? 'clay' : ''}">${escape(c.name.charAt(0))}</span>
        <span class="grow"><span class="what">${escape(c.name)}</span><span class="sub">${money(c.was)} last month · ${money(c.now)} so far this month</span></span>
        <span class="amount ${c.change > 0 ? 'neg' : 'pos'}">${c.change > 0 ? '+' : c.change < 0 ? '−' : ''}${money(Math.abs(c.change))}</span>
      </li>`,
        )
        .join('')}
    </ul>
    <p class="card-note">Groceries is the one to watch: the plan gives it
    ${money((s.categories.find((c) => c.id === 'groceries') || {}).assigned || 0)} and the month has used
    ${money((s.spentBy.get('groceries') || 0))}. The overspend has come out of the buffer, which is what
    the buffer is for — but it cannot do that twice.</p>
  </div>
</div>`;
}
