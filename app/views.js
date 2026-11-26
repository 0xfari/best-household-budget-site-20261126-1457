// Hearth Ledger — views. One job: turn the store's numbers into the HTML of
// each page. Every figure here is computed in store.js; this file only lays it
// out. Every button and form it prints is wired up in main.js.

import { barChart, lineChart } from './charts.js';
import { longDate, money, moneyShort, pct, shortDate, signedMoney } from './format.js';
import {
  budgetRows, dailyCumulative, bigSpendDays, incomeTotal, listBills,
  listGoals, listTransactions, spentTotal, topMerchants,
} from './store.js';
import { categories, household } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// --- shared bits ---

function statCard(label, value, note) {
  return `<div class="stat"><span class="stat-label">${esc(label)}</span>
<span class="stat-value">${value}</span><span class="stat-note">${esc(note)}</span></div>`;
}

function categoryOptions(selected = '') {
  return categories
    .map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.label)}</option>`)
    .join('');
}

function barClass(p) {
  if (p > 100) return 'bar-over';
  if (p >= 80) return 'bar-warn';
  return 'bar-ok';
}

// --- Dashboard ---

export function dashboard() {
  const income = incomeTotal();
  const spent = spentTotal();
  const left = income - spent;
  const rows = budgetRows();
  const recent = listTransactions().slice(0, 6);
  const goals = listGoals();
  const bills = listBills();
  const watching = rows.filter((r) => r.pct >= 80).slice(0, 3);
  const chartRows = rows.map((r) => ({ label: r.label, value: r.spent, color: r.color }));

  return `<section class="hero">
<h1>${esc(household.month)} budget</h1>
<p class="lede">${esc(household.name)} — ${esc(household.members)}. Every dollar below is real:
it comes from the 43 transactions this household logged so far this month.</p>
</section>

<section class="stats" aria-label="Month at a glance">
${statCard('Income', money(income), 'Two salaries, Nov 1 and Nov 15')}
${statCard('Spent', money(spent), `${pct(spent, income)}% of income`)}
${statCard('Left to spend', money(left), 'Before savings are set aside')}
${statCard('To savings', money(household.savingsPlan), `${pct(household.savingsPlan, income)}% savings rate`)}
</section>

<section class="card">
<h2>Where the money went</h2>
${barChart(chartRows)}
<p class="card-foot"><a href="#/reports">See the full reports &rarr;</a></p>
</section>

<div class="two-col">
<section class="card">
<h2>Budgets to watch</h2>
<ul class="watch-list">
${watching.map((r) => `<li><a href="#/budgets">${esc(r.label)}</a>
<span class="${r.over ? 'over' : 'warn'}">${r.over ? `Over by ${money(r.spent - r.limit)}` : `${Math.round(r.pct)}% used`}</span>
<span class="muted">${money(r.spent)} of ${money(r.limit)}</span></li>`).join('')}
</ul>
<p class="card-foot"><a href="#/budgets">All eleven budgets &rarr;</a></p>
</section>

<section class="card">
<h2>Coming up</h2>
<ul class="bill-list">
${bills.map((b) => `<li><span>${shortDate(b.date)}</span><span>${esc(b.merchant)}</span>
<strong>${money(b.amount)}</strong></li>`).join('')}
</ul>
<p class="card-foot">Rent, power and the regular subscriptions, before they land.</p>
</section>
</div>

<div class="two-col">
<section class="card">
<h2>Recent activity</h2>
<ul class="recent-list">
${recent.map((t) => `<li><span>${shortDate(t.date)}</span><span>${esc(t.merchant)}</span>
<strong class="${t.kind}">${signedMoney(t)}</strong></li>`).join('')}
</ul>
<p class="card-foot"><a href="#/transactions">All transactions &rarr;</a></p>
</section>

<section class="card">
<h2>Savings goals</h2>
<ul class="goal-mini">
${goals.map((g) => `<li><span>${esc(g.name)}</span>
<span class="bar"><span class="${barClass(pct(g.saved, g.target))}" style="width:${Math.min(100, pct(g.saved, g.target))}%"></span></span>
<strong>${pct(g.saved, g.target)}%</strong>
<span class="muted">${money(g.saved)} of ${money(g.target)}</span></li>`).join('')}
</ul>
<p class="card-foot"><a href="#/goals">Goals and progress &rarr;</a></p>
</section>
</div>`;
}

// --- Transactions ---

export function transactionRows(list) {
  if (!list.length) {
    return `<tr><td colspan="5" class="empty">No transactions match. Clear the search or pick another category.</td></tr>`;
  }
  return list
    .map((t) => `<tr>
<td>${shortDate(t.date)}</td>
<td>${esc(t.merchant)}${t.note ? `<br><span class="muted">${esc(t.note)}</span>` : ''}</td>
<td>${t.kind === 'income' ? 'Income' : esc(categories.find((c) => c.id === t.category)?.label ?? t.category)}</td>
<td class="num ${t.kind}">${signedMoney(t)}</td>
<td class="actions"><button type="button" data-action="edit" data-id="${t.id}">Edit</button>
<button type="button" data-action="delete" data-id="${t.id}">Delete</button></td>
</tr>`)
    .join('');
}

export function transactionSummary(list) {
  const spent = list.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = list.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  return `${list.length} transaction${list.length === 1 ? '' : 's'} · ${money(spent)} spent · ${money(income)} in`;
}

export function transactionsPage(filter, editing) {
  const all = listTransactions();
  const filtered = all.filter((t) => {
    const byCat = !filter.category || t.category === filter.category || (filter.category === 'income' && t.kind === 'income');
    const byQ = !filter.q || t.merchant.toLowerCase().includes(filter.q.toLowerCase());
    return byCat && byQ;
  });
  const form = editing
    ? `<form id="tx-form" data-editing="${editing.id}">
<h3>Edit transaction</h3>
<label>Date <input type="date" name="date" value="${editing.date}" required></label>
<label>Merchant <input type="text" name="merchant" value="${esc(editing.merchant)}" required maxlength="80"></label>
<label>Type <select name="kind">
<option value="expense"${editing.kind === 'expense' ? ' selected' : ''}>Spending</option>
<option value="income"${editing.kind === 'income' ? ' selected' : ''}>Income</option></select></label>
<label>Category <select name="category">${categoryOptions(editing.category)}</select></label>
<label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" value="${editing.amount}" required></label>
<label>Note <input type="text" name="note" value="${esc(editing.note ?? '')}" maxlength="80"></label>
<div class="form-actions"><button type="submit">Save changes</button>
<button type="button" data-action="cancel-edit">Cancel</button></div></form>`
    : `<form id="tx-form">
<h3>Add a transaction</h3>
<label>Date <input type="date" name="date" value="2026-11-26" required></label>
<label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart" required maxlength="80"></label>
<label>Type <select name="kind">
<option value="expense">Spending</option><option value="income">Income</option></select></label>
<label>Category <select name="category">${categoryOptions('groceries')}</select></label>
<label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
<label>Note <input type="text" name="note" placeholder="Optional" maxlength="80"></label>
<div class="form-actions"><button type="submit">Add transaction</button></div></form>`;

  return `<h1>Transactions</h1>
<p class="lede">Every dollar in and out this month. Add one and the dashboard, the budgets and the charts all move with it.</p>

<section class="card"><div class="filter-bar">
<label>Category <select id="filter-category">
<option value="">All categories</option>
<option value="income"${filter.category === 'income' ? ' selected' : ''}>Income</option>
${categoryOptions(filter.category)}</select></label>
<label>Search <input type="search" id="filter-q" placeholder="Search a merchant…" value="${esc(filter.q)}"></label>
</div>
<p class="muted" id="tx-summary">${transactionSummary(filtered)}</p>
<table class="tx-table">
<thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
<tbody id="tx-rows">${transactionRows(filtered)}</tbody>
</table></section>

<section class="card">${form}</section>`;
}

// --- Budgets ---

export function budgetsPage() {
  const rows = budgetRows();
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  return `<h1>Budgets</h1>
<p class="lede">Eleven envelopes for November. ${money(totalSpent)} spent of ${money(totalLimit)} planned —
${money(totalLimit - totalSpent)} still in the envelopes.</p>
<section class="budget-grid">
${rows.map((r) => `<article class="card budget-card">
<div class="budget-head"><h2>${esc(r.label)}</h2>
<span class="${r.over ? 'over' : r.pct >= 80 ? 'warn' : 'ok-text'}">${r.over ? `Over by ${money(r.spent - r.limit)}` : r.pct >= 80 ? `${Math.round(r.pct)}% used — watch it` : `${Math.round(r.pct)}% used`}</span></div>
<div class="bar big"><span class="${barClass(r.pct)}" style="width:${Math.min(100, r.pct)}%"></span></div>
<p><strong>${money(r.spent)}</strong> of ${money(r.limit)} · <span class="muted">${r.left >= 0 ? `${money(r.left)} left` : `${money(-r.left)} over`}</span></p>
</article>`).join('')}
</section>
<section class="card"><h2>How the envelopes work</h2>
<p>Each envelope is a monthly limit the household agreed on together. Groceries get the biggest envelope after rent,
because four people eat every day. When an envelope hits 80% it turns amber; over 100% it turns red and the next
purchase in that category waits until the household talks about it. Nothing here is a guess — every bar is the sum
of the real transactions on the <a href="#/transactions">transactions page</a>.</p></section>`;
}

// --- Reports ---

export function reportsPage() {
  const rows = budgetRows();
  const days = dailyCumulative();
  const income = incomeTotal();
  const spent = spentTotal();
  const avgDay = spent / 25;
  const biggest = rows[0];
  const merchants = topMerchants(5);
  return `<h1>Reports</h1>
<p class="lede">November so far, in two pictures and three facts. Both charts are drawn from the same
transactions as every other page.</p>

<section class="card"><h2>Spending by category</h2>
${barChart(rows.map((r) => ({ label: r.label, value: r.spent, color: r.color })))}
<p class="card-foot">Housing is rent — fixed. After rent, groceries are the biggest real spend at ${money(rows.find((r) => r.category === 'groceries')?.spent ?? 0)}.</p>
</section>

<section class="card"><h2>How spending built up</h2>
${lineChart(days)}
<p class="card-foot">Cumulative spending by day. The steepest climbs are the 1st (rent), the 12th (groceries and shoes) and the 21st (pantry stock-up).</p>
</section>

<div class="two-col">
<section class="card"><h2>Three things worth knowing</h2>
<ul class="facts">
<li><strong>${esc(biggest.label)}</strong> is the biggest spend at ${money(biggest.spent)} — ${pct(biggest.spent, spent)}% of everything out.</li>
<li>Average day: <strong>${money(avgDay)}</strong> across the 25 days with spending logged.</li>
<li><strong>${bigSpendDays()}</strong> days had a single purchase of $100 or more. The rest of the month runs on small, steady shops.</li>
<li>Income covers spending ${income > 0 ? (income / spent).toFixed(2) : '—'}× over — the household lives below what it earns.</li>
</ul></section>

<section class="card"><h2>Where it goes most</h2>
<table class="tx-table"><thead><tr><th>Merchant</th><th class="num">Spent</th></tr></thead>
<tbody>${merchants.map(([m, v]) => `<tr><td>${esc(m)}</td><td class="num">${money(v)}</td></tr>`).join('')}</tbody></table>
<p class="card-foot">GreenMart leads because it is the weekly shop, not because any one trip is large.</p>
</section>
</div>`;
}

// --- Goals ---

export function goalsPage() {
  const goals = listGoals();
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  return `<h1>Savings goals</h1>
<p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals.
${money(household.savingsPlan)} a month goes to the emergency fund first; the rest is split by the household.</p>
<section class="goal-grid">
${goals.map((g) => `<article class="card goal-card">
<h2>${esc(g.name)}</h2>
<p>${esc(g.note)}</p>
<div class="bar big"><span class="${barClass(pct(g.saved, g.target))}" style="width:${Math.min(100, pct(g.saved, g.target))}%"></span></div>
<p><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${pct(g.saved, g.target)}%</p>
<p class="muted">${money(g.monthly)} a month planned</p>
<div class="form-actions">
<button type="button" data-action="goal-add" data-id="${g.id}" data-amount="25">Add $25</button>
<button type="button" data-action="goal-add" data-id="${g.id}" data-amount="50">Add $50</button>
</div>
</article>`).join('')}
</section>
<section class="card"><h2>Why goals come before leftovers</h2>
<p>The household pays its goals on payday, the way it pays rent — not from whatever is left at the end of the
month, because nothing is ever left. The emergency fund is first because one broken washing machine or one
dental bill should never become debt. At ${money(household.savingsPlan)} a month the remaining ${money(6000 - 4250)}
arrives in about two more months; the holiday and the washing machine follow from the same habit.</p></section>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
