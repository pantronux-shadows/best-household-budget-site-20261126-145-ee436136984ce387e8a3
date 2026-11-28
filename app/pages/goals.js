// The savings goals: what each pot is for, how far it has got, when it is wanted, and a form to put
// money in. Every figure here is the household's own.

import { escape, money, moneyWhole, monthsAhead, percent } from '../format.js';
import { addToGoal, select, today } from '../store.js';
import { figure, ring, sectionHead, stat } from '../ui.js';

/** Months of saving left at the current rate, and the date that lands on. */
function eta(goal) {
  const short = Math.max(0, goal.target - goal.saved);
  if (short === 0) return { months: 0, when: 'done' };
  const months = Math.ceil(short / Math.max(1, goal.monthly));
  return { months, when: monthsAhead(today, months) };
}

export function goalsPage() {
  const s = select();
  const total = s.goals.reduce((sum, g) => sum + g.target, 0);
  const monthly = s.goals.reduce((sum, g) => sum + g.monthly, 0);
  const done = s.goals.filter((g) => g.saved >= g.target).length;
  const soonest = [...s.goals].map((g) => ({ g, e: eta(g) })).sort((a, b) => a.e.months - b.e.months)[0];

  return `<div class="page-head">
  <div>
    <span class="eyebrow">Four pots · ${moneyWhole(total)} wanted</span>
    <h1>The savings goals</h1>
  </div>
  <p class="lede">Savings only work when they are for something. These four have a name, a figure and a
  date, and ${money(monthly)} a month goes into them on the 25th whether the month was good or not.</p>
</div>

<div class="grid tiles">
  ${stat('Put aside so far', figure(s.savings, 'mid'), `${percent(s.savings, total)}% of ${moneyWhole(total)} across ${s.goals.length} goals`, 'calm')}
  ${stat('Every month', figure(monthly, 'mid'), 'standing orders, on the 25th')}
  ${stat('Goals met', `${done} of ${s.goals.length}`, done ? 'The school trip fund is all but there.' : 'None finished yet')}
  ${stat('Next one home', soonest.e.when, `${escape(soonest.g.name)}, ${money(soonest.g.target - soonest.g.saved)} to go`)}
</div>

<div class="section">
  ${s.goals
    .map((g) => {
      const e = eta(g);
      const short = Math.max(0, g.target - g.saved);
      return `<div class="card section">
    <div class="goal">
      ${ring(g.saved, g.target, 96)}
      <div>
        <div class="section-head" style="margin-bottom:4px">
          <h2 style="margin-right:auto">${escape(g.name)}</h2>
          <span class="pill ${short === 0 ? 'pine' : ''}">${short === 0 ? 'fully saved' : `${money(short)} to go`}</span>
        </div>
        <p class="note">${escape(g.note)}</p>
        <div class="bar"><span style="width:${percent(g.saved, g.target)}%"></span></div>
        <div class="meta">
          <span><b>${money(g.saved)}</b> of ${money(g.target)}</span>
          <span>${money(g.monthly)} a month</span>
          <span>${short === 0 ? 'done' : `${e.months} month${e.months === 1 ? '' : 's'} left — ${escape(e.when)}`}</span>
          <span>wanted ${escape(g.when)}</span>
        </div>
        ${g.gap ? `<div class="callout warn" style="margin-top:12px"><strong>The date and the figure disagree</strong><p>${escape(g.gap)}</p></div>` : ''}
        <form class="form-row" data-form="goal" data-goal="${g.id}" style="margin-top:12px">
          <div class="field"><label for="goal-${g.id}">Put in</label><input id="goal-${g.id}" name="amount" type="number" inputmode="decimal" min="1" step="1" placeholder="50"></div>
          <button class="btn small" type="submit">Move it across</button>
        </form>
      </div>
    </div>
  </div>`;
    })
    .join('')}
</div>

<div class="grid two section">
  <div class="card">
    <h2>The order these are fed in</h2>
    <p class="dim">If a month goes wrong, the money is pulled from the bottom of this list first. That is
    the whole point of having an order written down before you need it.</p>
    <ol class="prose">
      <li><b>Rainy-day fund</b> — three months of essential bills, never touched for anything else.</li>
      <li><b>School trip fund</b> — a date that cannot move; the residential is booked in September.</li>
      <li><b>New boiler</b> — a known failure, not an emergency. The quote is held for a year.</li>
      <li><b>Cornwall</b> — the one that gets paused. A holiday is not a bill.</li>
    </ol>
    <p class="card-note">The rainy-day fund is ${money(9000 - 5240)} short of its target. At ${money(350)}
    a month it gets there in ${Math.ceil(3760 / 350)} months, around ${monthsAhead(today, Math.ceil(3760 / 350))}.</p>
  </div>
  <div class="card">
    <h2>What "three months of bills" means here</h2>
    <p class="dim">Not three months of spending — three months of the payments that would still have to be
    made if both salaries stopped tomorrow.</p>
    <table>
      <thead><tr><th>Kept in the fund</th><th class="num">A month</th><th class="num">×3</th></tr></thead>
      <tbody>
        <tr><td>Mortgage</td><td class="num">$1,450</td><td class="num">$4,350</td></tr>
        <tr><td>Council tax</td><td class="num">$240</td><td class="num">$720</td></tr>
        <tr><td>Power and water</td><td class="num">$203</td><td class="num">$609</td></tr>
        <tr><td>Insurance, phones, broadband</td><td class="num">$255</td><td class="num">$765</td></tr>
        <tr><td>Food and fuel</td><td class="num">$980</td><td class="num">$2,940</td></tr>
        <tr class="total"><td>Essential, a month</td><td class="num">$3,128</td><td class="num">$9,384</td></tr>
      </tbody>
    </table>
    <p class="card-note">The target is ${money(9000)} — just under the ${money(9384)} the arithmetic gives,
    because the childcare would stop if the work stopped.</p>
  </div>
</div>`;
}
