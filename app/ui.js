// The pieces a page is made of — a stat tile, a bar, a ring, a small column chart, a sparkline and the
// two-line row that every list of money uses. Kept apart from the pages so a page reads as its own story.

import { escape, money, moneyWhole, percent } from './format.js';

export const page = (title, lede, body, extra = '') =>
  `<div class="page-head">
  <h1>${escape(title)}</h1>
  <p class="lede">${lede}</p>
  ${extra}
</div>
${body}`;

/** A headline figure with its label and one line of explanation under it. */
export const stat = (label, value, under, tone = '') =>
  `<div class="card stat ${tone}">
  <span class="label">${escape(label)}</span>
  <span class="figure mid">${value}</span>
  <span class="under">${under}</span>
</div>`;

/** A money bar: how much of a line is used, with the figure beside it. */
export const meter = (name, used, of, right, tone = '') =>
  `<div class="meter">
  <div class="meter-head"><span>${escape(name)}</span><span class="amount">${right}</span></div>
  <div class="bar ${tone}"><span style="width:${percent(used, of)}%"></span></div>
</div>`;

/** One row of the horizontal chart: a group of lines and how much of the month's money it takes. */
export const chartRow = (name, value, of, label, over = false) =>
  `<div class="chart-row">
  <span class="name">${escape(name)}</span>
  <span class="track"><span class="${over ? 'over' : ''}" style="width:${percent(value, of)}%"></span></span>
  <span class="value">${escape(label)}</span>
</div>`;

/** A ring that fills as a goal is met, with the percentage in the middle. */
export function ring(part, whole, size = 96) {
  const radius = size / 2 - 6;
  const around = 2 * Math.PI * radius;
  const share = whole > 0 ? Math.min(1, part / whole) : 0;
  return `<div class="ring" style="width:${size}px;height:${size}px">
  <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle class="track" cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke-width="7"></circle>
    <circle class="fill" cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke-width="7"
      stroke-dasharray="${(around * share).toFixed(2)} ${around.toFixed(2)}"></circle>
  </svg>
  <span class="label">${Math.round(share * 100)}%</span>
</div>`;
}

/** Six months of money in against money out, as two bars a month. */
export function columns(rows) {
  const peak = Math.max(1, ...rows.flatMap((r) => [r.income, r.spent]));
  const bars = rows
    .map(
      (r) => `<div class="col" title="${escape(r.month)}">
    <i class="in" style="height:${Math.max(3, (r.income / peak) * 100)}%"></i>
    <i class="out ${r.spent > r.income ? 'over' : ''}" style="height:${Math.max(3, (r.spent / peak) * 100)}%"></i>
  </div>`,
    )
    .join('');
  return `<div class="columns">${bars}</div>`;
}

/** A line that follows one figure over the last months, with the last point marked. */
export function sparkline(values, width = 260, height = 56) {
  const peak = Math.max(1, ...values);
  const floor = Math.min(...values, 0);
  const span = Math.max(1, peak - floor);
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map((v, i) => [i * step, height - ((v - floor) / span) * (height - 8) - 4]);
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  const [lx, ly] = points[points.length - 1];
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
  <path class="area" d="${area}"></path>
  <path class="line" d="${line}"></path>
  <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.5"></circle>
</svg>`;
}

/** The heading over a block of the page, with an optional link on the right. */
export const sectionHead = (title, note, link) =>
  `<div class="section-head">
  <h2>${escape(title)}</h2>
  ${note ? `<p>${note}</p>` : ''}
  ${link ? `<a href="${link.href}">${escape(link.text)}</a>` : ''}
</div>`;

/** A payee's badge and two lines: what it was, and the small print under it. */
export const row = (badge, what, sub, amount, tone = '') =>
  `<li>
  <span class="badge ${tone}">${escape(badge)}</span>
  <span class="grow"><span class="what">${escape(what)}</span><span class="sub">${sub}</span></span>
  <span class="amount">${amount}</span>
</li>`;

/** Money with its cents set smaller, so a column of figures reads at a glance. */
export const figure = (n, size = 'big') => {
  const value = Math.round((Number(n) || 0) * 100) / 100;
  const whole = Math.trunc(value);
  const cents = Math.abs(Math.round((value - whole) * 100)).toString().padStart(2, '0');
  const sign = value < 0 && whole === 0 ? '-' : '';
  return `<span class="figure ${size}">${sign}${escape(moneyWhole(whole))}<span class="cents">.${cents}</span></span>`;
};
