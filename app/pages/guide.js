// The method: how this household keeps its book, written down so the two of them do the same thing.
// This is the page to read first and the page nobody reads twice.

import { money } from '../format.js';
import { select } from '../store.js';

export function guidePage() {
  const s = select();
  return `<div class="page-head">
  <div>
    <span class="eyebrow">The method · kept since 2019</span>
    <h1>How this book works</h1>
  </div>
  <p class="lede">A budget is not a spreadsheet; it is an agreement about what happens when the month
  goes wrong. These are the six rules this household agreed to, and the reasons behind each one.</p>
</div>

<div class="grid side">
  <div class="prose">
    <h2>1. Give every dollar a job on the day it arrives</h2>
    <p>Money that arrives without a job gets spent on nothing in particular. On the 25th, when Alex's
    salary lands, the month's plan is already written: ${money(s.income)} in, ${money(s.assigned)}
    already assigned, and the difference deliberately left for the week that goes sideways. The
    <a href="#/plan">plan page</a> is where that happens, and it takes four minutes.</p>

    <h2>2. Pay the bills a month ahead, not on the day</h2>
    <p>The joint account holds one month of bills at all times — ${money(2841)} today. That is why the
    mortgage, the council tax and the childcare can all leave on the 1st before either salary has
    arrived. It is not savings; it is next month's bills, sitting there early, and it is the single
    change that stopped the household going overdrawn four times a year.</p>

    <h2>3. Save on the same day as the bills, at the top of the month</h2>
    <p>${money(690)} leaves on the 25th for the four savings pots before anything discretionary is
    touched. Savings that wait until the end of the month are savings that do not happen. If a month
    is genuinely short, the transfer comes from the bottom of the <a href="#/goals">goal list</a> —
    Cornwall first, the rainy-day fund never.</p>

    <h2>4. Write a spend down the day it happens</h2>
    <p>A receipt in a pocket is a spend already forgotten. The <a href="#/ledger">ledger</a> takes
    twenty seconds: who, how much, which line. The point is not the record — it is that writing it
    down is the moment you notice you have done it three times this week.</p>

    <h2>5. Let the buffer absorb the bad week, not the mortgage</h2>
    <p>The buffer line is ${money(30)} a month and it is meant to be spent. When groceries run over,
    the overspend comes out of the buffer, and the mortgage line is never touched. A budget with no
    slack is a budget that breaks the first time a child needs shoes.</p>

    <h2>6. Look at it once a week, for ten minutes</h2>
    <p>Sunday evening, after the children are down. The <a href="#/">overview</a> says what is left;
    the <a href="#/bills">bills page</a> says what is still to go out; the
    <a href="#/insights">insights</a> say whether the month is drifting. Ten minutes a week is the
    whole maintenance cost of a book like this.</p>

    <h2>What this book does not do</h2>
    <ul>
      <li><b>It does not connect to a bank.</b> Every figure here was typed in by one of the two
      people whose money it is. That is a deliberate choice: a budget you have to touch is a budget
      you look at.</li>
      <li><b>It does not forecast.</b> It says what has happened and what is planned, not what the
      pension will be worth in 2051.</li>
      <li><b>It does not tell you off.</b> An overspent line is information, not a failure. The
      question is always which other line pays for it.</li>
      <li><b>It does not keep the year.</b> Months older than two are kept as a single income and
      spending figure — enough to see a trend, not enough to argue about a receipt from May.</li>
    </ul>
  </div>

  <div>
    <div class="card">
      <h2>The week's routine</h2>
      <p class="dim">Ten minutes on a Sunday, in this order.</p>
      <ol class="prose">
        <li>Catch up the ledger from the week's receipts.</li>
        <li>Tick off the bills that have gone out.</li>
        <li>Check what is left to spend against the days left in the month.</li>
        <li>If a line is over, decide which line pays for it — today, not in a fortnight.</li>
      </ol>
      <p class="card-note">This week: ${money(s.leftToSpend)} left of the plan, with
      ${30 - Number('28')} days of the month to go.</p>
    </div>

    <div class="card section">
      <h2>Three mistakes already made</h2>
      <p class="dim">Kept here so they are not made again.</p>
      <ul class="rows">
        <li><span class="badge clay">1</span><span class="grow"><span class="what">Saving what was left</span><span class="sub">2019. Some months that was nothing. Standing orders fixed it.</span></span></li>
        <li><span class="badge clay">2</span><span class="grow"><span class="what">One pot for everything</span><span class="sub">2020. The holiday money paid for a boiler. Separate pots since.</span></span></li>
        <li><span class="badge clay">3</span><span class="grow"><span class="what">Budgeting for the year</span><span class="sub">2021. A yearly figure never tells you what to do on a Tuesday.</span></span></li>
      </ul>
    </div>

    <div class="card section">
      <h2>The whole book in five figures</h2>
      <table>
        <tbody>
          <tr><td>Comes in, a month</td><td class="num">${money(s.income)}</td></tr>
          <tr><td>Planned to go out</td><td class="num">${money(s.assigned)}</td></tr>
          <tr><td>Actually gone out</td><td class="num">${money(s.spent)}</td></tr>
          <tr><td>In the accounts</td><td class="num">${money(s.netWorth)}</td></tr>
          <tr><td>Earmarked for goals</td><td class="num">${money(s.savings)}</td></tr>
        </tbody>
      </table>
      <p class="card-note">Two different "lefts" live on this site and both are real: ${money(s.leftToSpend)}
      of the <em>plan</em> is unspent this month, and ${money(s.unassigned)} of the <em>income</em> was never
      given a line. The first is money already committed; the second is money still looking for a job.</p>
      <p class="card-note">The ${money(s.savings)} earmarked for goals sits inside the accounts, not beside
      them: ${money(6420)} of it in the two savings accounts and ${money(s.savings - 6420)} still in the
      joint account until each pot is filled. Everything on this site is computed from these five numbers
      and the entries behind them. Nothing is fetched, and nothing is estimated.</p>
    </div>
  </div>
</div>`;
}
