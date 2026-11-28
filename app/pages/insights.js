// Insights: the month against the last five, the lines that have drifted, and the small arithmetic a
// household only sees when someone sits down and does it.

import { escape, money, moneyWhole, monthLabel, percent, shortMonth } from '../format.js';
import { monthlyHistory, select, today } from '../store.js';
import { chartRow, columns, figure, sectionHead, sparkline, stat } from '../ui.js';

export function insightsPage() {
  const s = select();
  const history = monthlyHistory();
  const current = history[history.length - 1];
  const previous = history[history.length - 2];
  const leftOver = history.map((h) => h.income - h.spent);
  const averageSpend = Math.round(history.reduce((sum, h) => sum + h.spent, 0) / history.length);
  const bestMonth = [...history].sort((a, b) => a.spent - b.spent)[0];
  const worstMonth = [...history].sort((a, b) => b.spent - a.spent)[0];
  const dailyRate = Math.round((s.spent / 28) * 100) / 100;
  const daysLeft = 30 - Number(today.slice(8, 10));
  const safeDaily = Math.max(0, Math.round((s.leftToSpend / Math.max(1, daysLeft)) * 100) / 100);

  const groups = [...s.groups].sort((a, b) => b.spent - a.spent);
  const top = groups[0];

  const costOfThings = [
    { name: 'A week of groceries', amount: 92, note: 'Five shops, five people, one of them a lodger' },
    { name: 'The school run', amount: 52, note: 'Two weeks of fuel, 9 miles each way, twice a day' },
    { name: 'After-school club', amount: 143, note: 'A week of care between 3:15 and 6' },
    { name: 'A day of everything', amount: 216, note: 'The whole household, all eleven bills and the food' },
  ];

  return `<div class="page-head">
  <div>
    <span class="eyebrow">Six months, ${moneyWhole(history.reduce((sum, h) => sum + h.spent, 0))} spent</span>
    <h1>Insights</h1>
  </div>
  <p class="lede">The month as it stands against the five before it, the lines that have quietly grown,
  and what a day of this household's life actually costs.</p>
</div>

<div class="grid tiles">
  ${stat('This month so far', figure(current.spent, 'mid'), `${current.spent < previous.spent ? 'down' : 'up'} ${money(Math.abs(current.spent - previous.spent))} on ${shortMonth(previous.month)}`, current.spent > previous.spent ? 'attention' : 'calm')}
  ${stat('Average a month', figure(averageSpend, 'mid'), 'over the last six months')}
  ${stat('Left over, a month', figure(Math.round(leftOver.reduce((a, b) => a + b, 0) / leftOver.length), 'mid'), 'what six months actually leaves')}
  ${stat('Safe to spend a day', figure(safeDaily, 'mid'), `${daysLeft} days left at ${money(safeDaily)} a day`)}
</div>

<div class="grid side section">
  <div class="card">
    ${sectionHead('Six months of money in and out', 'Every month the book still holds', null)}
    ${columns(history)}
    <div class="column-labels">${history.map((h) => `<span>${shortMonth(h.month)}</span>`).join('')}</div>
    <div class="legend"><span><i class="in"></i>Money in</span><span><i class="out"></i>Money out</span><span><i class="over"></i>Out over in</span></div>
    <table class="stack">
      <thead><tr><th>Month</th><th class="num">In</th><th class="num">Out</th><th class="num">Kept</th></tr></thead>
      <tbody>
        ${history
          .map(
            (h) => `<tr>
          <td>${monthLabel(h.month)}</td>
          <td class="num" data-label="In">${money(h.income)}</td>
          <td class="num" data-label="Out">${money(h.spent)}</td>
          <td class="num ${h.income - h.spent < 0 ? 'neg' : 'pos'}" data-label="Kept">${money(h.income - h.spent)}</td>
        </tr>`,
          )
          .join('')}
      </tbody>
      <tfoot><tr class="total"><td>Six months</td><td class="num">${money(history.reduce((sum, h) => sum + h.income, 0))}</td><td class="num">${money(history.reduce((sum, h) => sum + h.spent, 0))}</td><td class="num">${money(leftOver.reduce((a, b) => a + b, 0))}</td></tr></tfoot>
    </table>
    <p class="card-note">August was the expensive one — ${money(worstMonth.spent)}, with the car's service
    and a week away. ${monthLabel(bestMonth.month)} was the cheapest at ${money(bestMonth.spent)}.</p>
  </div>

  <div>
    <div class="card">
      <h2>What is left over</h2>
      <p class="dim">Month by month, the money that did not get spent. It should be climbing, not jagged.</p>
      ${sparkline(leftOver, 260, 62)}
      <div class="legend"><span>${shortMonth(history[0].month)}</span><span style="margin-left:auto">${shortMonth(current.month)}</span></div>
      <p class="card-note">Six months kept ${money(leftOver.reduce((a, b) => a + b, 0))}, an average of
      ${money(Math.round(leftOver.reduce((a, b) => a + b, 0) / 6))} a month. Four of the six kept less
      than $450 — a month with a car service or a holiday in it eats the whole margin, which is why the
      buffer line exists.</p>
    </div>

    <div class="card section">
      <h2>The lines that have grown</h2>
      <p class="dim">Against the same line a year ago, where the household has the figure.</p>
      <ul class="rows">
        <li><span class="badge clay">G</span><span class="grow"><span class="what">Groceries</span><span class="sub">$662 a month last year · $760 planned now</span></span><span class="amount neg">+15%</span></li>
        <li><span class="badge clay">P</span><span class="grow"><span class="what">Power</span><span class="sub">$118 a month last year · $155 now</span></span><span class="amount neg">+31%</span></li>
        <li><span class="badge clay">C</span><span class="grow"><span class="what">Childcare</span><span class="sub">$560 last year · $620 now, a rise in September</span></span><span class="amount neg">+11%</span></li>
        <li><span class="badge">M</span><span class="grow"><span class="what">Mortgage</span><span class="sub">Fixed until March 2028, so it has not moved</span></span><span class="amount">flat</span></li>
      </ul>
    </div>
  </div>
</div>

<div class="card section">
  ${sectionHead('Where the month goes, group by group', `${money(s.spent)} spent of ${money(s.assigned)} planned`, null)}
  <div class="chart">
    ${groups.map((g) => chartRow(g.name, g.spent, s.spent, `${moneyWhole(g.spent)} · ${percent(g.spent, s.spent)}%`, g.spent > g.assigned)).join('')}
  </div>
  <p class="card-note">${escape(top.name)} is ${percent(top.spent, s.spent)}% of everything the household
  spends, which is what a mortgage does to a budget. The three groups under it — Living, Family and
  Utilities — are the ones that can actually be moved.</p>
</div>

<div class="grid two section">
  <div class="card">
    <h2>What a day of this costs</h2>
    <p class="dim">The figures a household argues about, divided down to something you can hold in your head.</p>
    <table>
      <thead><tr><th>One of these</th><th class="num">Costs</th></tr></thead>
      <tbody>
        ${costOfThings.map((c) => `<tr><td><span class="what">${escape(c.name)}</span><span class="sub dim">${escape(c.note)}</span></td><td class="num">${money(c.amount)}</td></tr>`).join('')}
      </tbody>
    </table>
    <p class="card-note">A day of everything is ${money(216)}. That is the number to hold up against any
    decision about work, hours or a move.</p>
  </div>
  <div class="card">
    <h2>Three things the figures say</h2>
    <p class="dim">Read off this book, not off a rule of thumb.</p>
    <ol class="prose">
      <li><b>The mortgage is a quarter of the month.</b> ${money(1450)} of ${money(s.assigned)} leaves
      before food is bought — more than Living and Family together. It is fixed until March 2028, so the
      only lever is what happens at renewal.</li>
      <li><b>Groceries are running at ${money(s.spentBy.get('groceries') || 0)} for the month</b> against
      ${money((s.categories.find((c) => c.id === 'groceries') || {}).assigned || 0)} planned. That is not a
      disaster; it is a line that needs a bigger number, not a lecture about meal planning.</li>
      <li><b>Four of six months kept less than $450.</b> The savings standing orders went out anyway,
      which is the point of them — but the buffer is what absorbed the difference, and the buffer is the
      thinnest line in the book.</li>
    </ol>
    <p class="card-note">Spending ${money(dailyRate)} a day on average this month.</p>
  </div>
</div>`;
}
