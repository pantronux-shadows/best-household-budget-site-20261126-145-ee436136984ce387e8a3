// The shell: draws the masthead, the nav and the page in the frame, then listens for the controls a page
// puts on the screen. Every control here does the thing it says it does, and the page redraws afterwards
// so the figures never disagree with the book.

import { escape, money, percent } from './format.js';
import { ROUTES, parse } from './routes.js';
import {
  addToGoal,
  addTransaction,
  assignTo,
  getBook,
  monthKey,
  resetBook,
  select,
  subscribe,
  toggleBill,
  transfer,
} from './store.js';
import { figure } from './ui.js';

const main = document.getElementById('app');
const nav = document.getElementById('nav');
const meta = document.getElementById('masthead-meta');
let ledgerFilter = 'all';

/** The row of page links, with the current one marked. */
function drawNav(current) {
  nav.innerHTML = ROUTES.map(
    (r) => `<a href="#/${r.path}"${r.path === current ? ' aria-current="page"' : ''}>${escape(r.nav)}</a>`,
  ).join('');
}

/** The two figures beside the wordmark: what the month leaves, and the day it is written up to. */
function drawMeta() {
  const s = select();
  meta.innerHTML = `<b>${money(s.leftToSpend)}</b> left of ${money(s.assigned)} · <b>${escape(monthKey())}</b>`;
}

function draw() {
  const { route, arg } = parse(location.hash);
  if (route.path !== 'ledger') ledgerFilter = 'all';
  drawNav(route.path);
  drawMeta();
  document.title = `${route.title} · Tallyhouse`;
  window.__shotReady = false;
  main.innerHTML = route.render(arg);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// ---------------------------------------------------------------- the controls

/** A figure typed into a "given" box, kept while the page is redrawn so a save does not lose it. */
function savePlan() {
  for (const input of main.querySelectorAll('[data-assign]')) {
    assignTo(input.dataset.assign, Number(input.value));
  }
  draw();
  flash('The plan is saved. The month has been re-figured.');
}

function flash(message) {
  const note = document.createElement('div');
  note.className = 'callout';
  note.setAttribute('role', 'status');
  note.style.position = 'fixed';
  note.style.left = '50%';
  note.style.bottom = '18px';
  note.style.transform = 'translateX(-50%)';
  note.style.zIndex = '20';
  note.style.boxShadow = '0 10px 30px -12px rgba(27,36,31,0.5)';
  note.style.maxWidth = 'calc(100vw - 32px)';
  note.innerHTML = `<strong style="margin:0">${escape(message)}</strong>`;
  document.body.appendChild(note);
  setTimeout(() => note.remove(), 2600);
}

main.addEventListener('click', (event) => {
  const step = event.target.closest('[data-step]');
  if (step) {
    const input = main.querySelector(`[data-assign="${step.dataset.step}"]`);
    if (input) {
      input.value = Math.max(0, Number(input.value || 0) + Number(step.dataset.by));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    return;
  }

  const bill = event.target.closest('[data-bill]');
  if (bill) {
    toggleBill(bill.dataset.bill);
    draw();
    return;
  }

  const remove = event.target.closest('[data-remove]');
  if (remove) {
    removeTransaction(remove.dataset.remove);
    draw();
    flash('Taken out of the ledger. The account is back as it was.');
    return;
  }

  const filter = event.target.closest('[data-filter]');
  if (filter) {
    ledgerFilter = filter.dataset.filter;
    const { route } = parse(location.hash);
    window.__shotReady = false;
    main.innerHTML = route.render(ledgerFilter);
    window.__shotReady = true;
    return;
  }

  const action = event.target.closest('[data-action]');
  if (action && action.dataset.action === 'save-plan') {
    savePlan();
    return;
  }
});

// The reset control lives in the footer, outside the page frame, so it gets its own listener.
document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action="reset"]');
  if (!action) return;
  resetBook();
  draw();
  flash('The book is back to the sample month it came with.');
});

// A "given" box that is typed into only updates the running total in the page, never the book: the plan
// is saved when the household says so.
main.addEventListener('input', (event) => {
  const input = event.target.closest('[data-assign]');
  if (!input) return;
  const total = [...main.querySelectorAll('[data-assign]')].reduce((sum, el) => sum + (Number(el.value) || 0), 0);
  const line = main.querySelector('[data-plan-total]');
  if (line) line.innerHTML = figure(total, 'mid');
  const share = main.querySelector('[data-plan-share]');
  if (share) share.textContent = `${percent(total, select().income)}% of what comes in`;
});

main.addEventListener('submit', (event) => {
  const form = event.target.closest('form');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);

  if (form.dataset.form === 'add-spend') {
    const ok = addTransaction({
      payee: String(data.get('payee') || '').trim(),
      amount: Number(data.get('amount')),
      category: String(data.get('category')),
      account: String(data.get('account')),
      date: String(data.get('date') || ''),
      note: String(data.get('note') || '').trim(),
    });
    draw();
    flash(ok ? 'Written down. The line and the account both know about it.' : 'A spend needs a name and an amount.');
    return;
  }

  if (form.dataset.form === 'goal') {
    const amount = Number(data.get('amount'));
    addToGoal(form.dataset.goal, amount);
    draw();
    flash(`${money(amount)} moved into the goal.`);
    return;
  }

  if (form.dataset.form === 'transfer') {
    const ok = transfer(String(data.get('from')), String(data.get('to')), Number(data.get('amount')));
    draw();
    flash(ok ? 'Moved. The two balances above are the new ones.' : 'That move cannot be made: check the two accounts and the amount.');
  }
});

window.addEventListener('hashchange', draw);
subscribe(() => drawMeta());
draw();

export { getBook };
