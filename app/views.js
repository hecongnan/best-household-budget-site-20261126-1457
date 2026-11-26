// views.js — renders every page of Hearth & Ledger into #view and wires
// each page's controls. Every number comes from store.js, so an edit on one
// page (a new transaction, a changed budget, a goal contribution, a paid
// bill) is reflected everywhere on the next render.

import {
  money, categoryById, totals, budgetRows, totalBudget,
  trend, getTransactions, getGoals, getBills, getHousehold, upcomingBills,
  billsDueTotal, addTransaction, deleteTransaction, setBudget,
  contributeToGoal, toggleBillPaid, resetAll,
} from './store.js';
import { CATEGORIES as CATS } from './data.js';
import { drawTrendChart, drawDonutChart } from './charts.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function progressBar(pct, color) {
  const clamped = Math.max(0, Math.min(1, pct));
  const over = pct > 1;
  return `<div class="bar"><div class="bar-fill" style="width:${Math.min(100, clamped * 100)}%;background:${color || '#2f6f5e'}"></div></div>${over ? '<span class="over">over budget</span>' : ''}`;
}

function txRow(t, withDelete = true) {
  const cat = categoryById(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  return `<tr>
    <td>${fmtDate(t.date)}</td>
    <td>${esc(t.desc)}</td>
    <td><span class="chip" style="--chip:${cat.color}">${esc(cat.label)}</span></td>
    <td class="num ${t.type}">${sign}${money(t.amount)}</td>
    ${withDelete ? `<td><button class="btn btn-ghost btn-small" data-delete="${esc(t.id)}" aria-label="Delete ${esc(t.desc)}">Delete</button></td>` : '<td></td>'}
  </tr>`;
}

function monthInsight() {
  const rows = budgetRows();
  const worst = rows.reduce((a, b) => (b.pct > a.pct ? b : a), rows[0]);
  const best = rows.filter((r) => r.pct < 0.8).sort((a, b) => a.pct - b.pct)[0];
  const t = totals();
  const top = rows.slice().sort((a, b) => b.spent - a.spent)[0];
  return { worst, best, top, rate: t.income > 0 ? t.saved / t.income : 0 };
}

// ---------- Dashboard ----------

export function renderDashboard(root) {
  const t = totals();
  const rows = budgetRows();
  const recent = getTransactions().slice(0, 6);
  const upcoming = upcomingBills().slice(0, 4);
  const goals = getGoals();
  const spentTotal = rows.reduce((s, r) => s + r.spent, 0);
  const budgetTotal = totalBudget();

  root.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">November 2026 · ${esc(getHousehold().name)}</p>
      <h1>Your money, at a glance.</h1>
      <p class="lede">Income is in, rent is paid, and <strong>${money(t.saved)}</strong> is left over so far this month — that is <strong>${Math.round((t.saved / t.income) * 100)}%</strong> of what came in.</p>
    </div>
    <div class="hero-card">
      <span class="label">Checking balance</span>
      <strong class="big">${money(t.balance)}</strong>
      <span class="label">Savings ${money(getHousehold().savings)}</span>
    </div>
  </section>

  <section class="stat-grid" aria-label="Month summary">
    <div class="stat"><span class="label">Income</span><strong>${money(t.income)}</strong><span class="sub">2 paychecks</span></div>
    <div class="stat"><span class="label">Spending</span><strong>${money(t.spending)}</strong><span class="sub">of ${money(budgetTotal)} budgeted</span></div>
    <div class="stat good"><span class="label">Saved</span><strong>${money(t.saved)}</strong><span class="sub">${Math.round((t.saved / t.income) * 100)}% savings rate</span></div>
    <div class="stat"><span class="label">Bills still due</span><strong>${money(billsDueTotal())}</strong><span class="sub">${upcomingBills().length} bills left in November</span></div>
  </section>

  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Budget vs. actual</h2><a href="#/budgets">All budgets →</a></div>
      ${rows.slice(0, 5).map((r) => `
        <div class="budget-line">
          <div class="budget-line-top"><span>${esc(r.label)}</span><span>${money(r.spent)} of ${money(r.budget)}</span></div>
          ${progressBar(r.pct, r.color)}
        </div>`).join('')}
      <p class="note">${money(spentTotal)} spent across ${rows.length} categories.</p>
    </section>

    <section class="card">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">All transactions →</a></div>
      <table class="tx-table"><tbody>${recent.map((t) => txRow(t, false)).join('')}</tbody></table>
    </section>
  </div>

  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Upcoming bills</h2><a href="#/bills">All bills →</a></div>
      ${upcoming.length ? upcoming.map((b) => `
        <div class="bill-line"><span>${esc(b.name)}</span><span><strong>${money(b.amount)}</strong> · due ${esc(b.due)}</span></div>`).join('')
        : '<p class="note">Every November bill is paid. Nice work.</p>'}
    </section>

    <section class="card">
      <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
      ${goals.map((g) => `
        <div class="goal-line">
          <div class="budget-line-top"><span>${esc(g.name)}</span><span>${money(g.saved)} of ${money(g.target)}</span></div>
          ${progressBar(g.saved / g.target, '#2f6f5e')}
        </div>`).join('')}
    </section>
  </div>`;
}

// ---------- Transactions ----------

let txFilter = { q: '', cat: 'all', sort: 'newest' };

export function renderTransactions(root) {
  const all = getTransactions();
  root.innerHTML = `
  <h1>Transactions</h1>
  <p class="lede">${all.length} transactions in November 2026. Search, filter, sort, add one — or delete a row.</p>

  <section class="card">
    <div class="tx-tools">
      <input id="tx-search" type="search" placeholder="Search transactions…" value="${esc(txFilter.q)}" aria-label="Search transactions">
      <select id="tx-category" aria-label="Filter by category">
        <option value="all">All categories</option>
        ${CATS.map((c) => `<option value="${c.id}" ${txFilter.cat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
      </select>
      <select id="tx-sort" aria-label="Sort transactions">
        <option value="newest" ${txFilter.sort === 'newest' ? 'selected' : ''}>Newest first</option>
        <option value="oldest" ${txFilter.sort === 'oldest' ? 'selected' : ''}>Oldest first</option>
        <option value="high" ${txFilter.sort === 'high' ? 'selected' : ''}>Amount: high to low</option>
        <option value="low" ${txFilter.sort === 'low' ? 'selected' : ''}>Amount: low to high</option>
      </select>
    </div>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table>
    <p class="note" id="tx-count"></p>
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="tx-add" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Description <input type="text" name="desc" placeholder="e.g. Safeway" maxlength="60" required></label>
      <label>Category
        <select name="category">${CATS.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type
        <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select>
      </label>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <p class="note">Adding a transaction updates the dashboard, budgets and reports right away. It is saved in this browser.</p>
  </section>`;

  const body = root.querySelector('#tx-body');
  const count = root.querySelector('#tx-count');

  function applyFilter() {
    let list = all.slice();
    if (txFilter.cat !== 'all') list = list.filter((t) => t.category === txFilter.cat);
    if (txFilter.q) {
      const q = txFilter.q.toLowerCase();
      list = list.filter((t) => t.desc.toLowerCase().includes(q) || categoryById(t.category).label.toLowerCase().includes(q));
    }
    if (txFilter.sort === 'newest') list.sort((a, b) => b.date.localeCompare(a.date));
    if (txFilter.sort === 'oldest') list.sort((a, b) => a.date.localeCompare(b.date));
    if (txFilter.sort === 'high') list.sort((a, b) => b.amount - a.amount);
    if (txFilter.sort === 'low') list.sort((a, b) => a.amount - b.amount);
    body.innerHTML = list.length ? list.map((t) => txRow(t)).join('') : '<tr><td colspan="5" class="note">No transactions match. Try clearing the search or filter.</td></tr>';
    const shown = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    count.textContent = `${list.length} shown · ${money(shown)} in spending`;
  }

  root.querySelector('#tx-search').addEventListener('input', (e) => { txFilter.q = e.target.value; applyFilter(); });
  root.querySelector('#tx-category').addEventListener('change', (e) => { txFilter.cat = e.target.value; applyFilter(); });
  root.querySelector('#tx-sort').addEventListener('change', (e) => { txFilter.sort = e.target.value; applyFilter(); });

  body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete]');
    if (!btn) return;
    deleteTransaction(btn.dataset.delete);
    renderTransactions(root);
  });

  root.querySelector('#tx-add').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    addTransaction({
      date: f.get('date'),
      desc: String(f.get('desc')).trim(),
      category: f.get('category'),
      amount: Math.round(Number(f.get('amount')) * 100) / 100,
      type: f.get('type'),
    });
    renderTransactions(root);
  });

  applyFilter();
}

// ---------- Budgets ----------

export function renderBudgets(root) {
  const rows = budgetRows();
  const t = totals();
  root.innerHTML = `
  <h1>Budgets</h1>
  <p class="lede">November budgets total <strong>${money(totalBudget())}</strong>. You have spent <strong>${money(t.spending)}</strong> so far — <strong>${money(totalBudget() - t.spending)}</strong> left across all categories.</p>
  <div class="budget-grid">
    ${rows.map((r) => `
    <article class="card budget-card ${r.pct > 1 ? 'over' : ''}">
      <div class="card-head"><h2>${esc(r.label)}</h2><span class="pct">${Math.round(r.pct * 100)}%</span></div>
      ${progressBar(r.pct, r.color)}
      <p class="budget-nums"><strong>${money(r.spent)}</strong> spent · <strong>${money(Math.max(0, r.remaining))}</strong> left</p>
      <p class="note">Monthly budget ${money(r.budget)}</p>
      <form class="budget-edit" data-category="${r.id}">
        <label>Set budget <input type="number" name="amount" min="0" step="1" value="${r.budget}" aria-label="Budget for ${esc(r.label)}"></label>
        <button class="btn btn-small" type="submit">Update</button>
      </form>
    </article>`).join('')}
  </div>
  <p class="note">Budgets are saved in this browser. Changing one updates the dashboard and reports immediately.</p>`;

  root.querySelectorAll('.budget-edit').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      setBudget(form.dataset.category, new FormData(form).get('amount'));
      renderBudgets(root);
    });
  });
}

// ---------- Goals ----------

export function renderGoals(root) {
  const goals = getGoals();
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  root.innerHTML = `
  <h1>Savings goals</h1>
  <p class="lede"><strong>${money(totalSaved)}</strong> saved toward <strong>${money(totalTarget)}</strong> of goals — ${Math.round((totalSaved / totalTarget) * 100)}% of the way there.</p>
  <div class="goal-grid">
    ${goals.map((g) => {
      const pct = g.saved / g.target;
      const left = g.target - g.saved;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="note">${esc(g.note)}</p>
        <strong class="big">${money(g.saved)}</strong>
        <span class="label">of ${money(g.target)} · ${Math.round(pct * 100)}% funded</span>
        ${progressBar(pct, '#2f6f5e')}
        <p class="budget-nums">${left > 0 ? `<strong>${money(left)}</strong> to go` : 'Goal reached — well done!'}</p>
        <form class="goal-add" data-goal="${g.id}">
          <label>Add money ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required aria-label="Add money to ${esc(g.name)}"></label>
          <button class="btn btn-small" type="submit">Add to goal</button>
        </form>
      </article>`;
    }).join('')}
  </div>
  <section class="card tip">
    <h2>How the Alvarez family saves</h2>
    <p>Every payday, $400 moves to savings before anything else is spent: $250 to the emergency fund, $100 to vacation, $50 to the car. Contributions you add here are saved in this browser and count toward the totals above.</p>
  </section>`;

  root.querySelectorAll('.goal-add').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      contributeToGoal(form.dataset.goal, new FormData(form).get('amount'));
      renderGoals(root);
    });
  });
}

// ---------- Reports ----------

export function renderReports(root) {
  const tr = trend();
  const rows = budgetRows();
  const slices = rows.filter((r) => r.spent > 0).map((r) => ({ label: r.label, value: r.spent, color: r.color }));
  const ins = monthInsight();
  const t = totals();

  root.innerHTML = `
  <h1>Reports</h1>
  <p class="lede">Three months of the Alvarez household, computed from the same transactions the other pages show.</p>

  <div class="two-col">
    <section class="card">
      <h2>Income vs. spending</h2>
      <canvas id="chart-trend" aria-label="Bar chart of income versus spending for September, October and November"></canvas>
      <p class="note">November income is ${money(tr[2].income)}; spending so far is ${money(tr[2].spending)}.</p>
    </section>
    <section class="card">
      <h2>Where November went</h2>
      <canvas id="chart-donut" aria-label="Donut chart of November spending by category"></canvas>
      <p class="note">${esc(ins.top.label)} is the biggest category at ${money(ins.top.spent)}.</p>
    </section>
  </div>

  <section class="card">
    <h2>What November is telling you</h2>
    <ul class="insights">
      <li><strong>${esc(ins.top.label)} takes the biggest bite</strong> — ${money(ins.top.spent)} of ${money(t.spending)} total spending (${Math.round((ins.top.spent / t.spending) * 100)}%). Rent is fixed, so the next lever is groceries.</li>
      <li><strong>${esc(ins.worst.label)} is ${Math.round(ins.worst.pct * 100)}% through its budget</strong> with days left in the month — ${money(Math.max(0, ins.worst.remaining))} remains. A quiet week here keeps the month on track.</li>
      <li><strong>${esc(ins.best.label)} has room to spare</strong> — only ${Math.round(ins.best.pct * 100)}% of its ${money(ins.best.budget)} budget used. That slack covers a surprise without touching savings.</li>
      <li><strong>Savings rate is ${Math.round(ins.rate * 100)}%</strong> — ${money(t.saved)} of ${money(t.income)} income stayed in the household this month, above the family's 20% target.</li>
      <li><strong>Spending is trending down</strong> — November (${money(tr[2].spending)}) is below October (${money(tr[1].spending)}) so far, mostly from lower dining and shopping.</li>
    </ul>
  </section>`;

  drawTrendChart(root.querySelector('#chart-trend'), tr);
  drawDonutChart(root.querySelector('#chart-donut'), slices);
}

// ---------- Bills ----------

export function renderBills(root) {
  const bills = getBills();
  const paid = bills.filter((b) => b.paid);
  const unpaid = bills.filter((b) => !b.paid);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const dueTotal = unpaid.reduce((s, b) => s + b.amount, 0);

  root.innerHTML = `
  <h1>Bills</h1>
  <p class="lede"><strong>${money(paidTotal)}</strong> paid in November, <strong>${money(dueTotal)}</strong> still to pay across ${unpaid.length} bills.</p>

  <section class="card">
    <div class="card-head"><h2>Still to pay (${unpaid.length})</h2></div>
    ${unpaid.length ? unpaid.map((b) => billRow(b)).join('') : '<p class="note">All November bills are paid.</p>'}
  </section>

  <section class="card">
    <div class="card-head"><h2>Paid (${paid.length})</h2></div>
    ${paid.map((b) => billRow(b)).join('')}
  </section>
  <p class="note">Tap “Mark paid” or “Mark unpaid” to flip a bill — the totals above and the dashboard update at once. Autopay bills are marked paid on their due date.</p>`;

  function billRow(b) {
    return `<div class="bill-row ${b.paid ? 'is-paid' : ''}">
      <div>
        <strong>${esc(b.name)}</strong>
        <span class="note">Due ${esc(b.due)}${b.autopay ? ' · Autopay on' : ' · Pay manually'}</span>
      </div>
      <div class="bill-right">
        <strong>${money(b.amount)}</strong>
        <button class="btn btn-small ${b.paid ? 'btn-ghost' : ''}" data-bill="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button>
      </div>
    </div>`;
  }

  root.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBillPaid(btn.dataset.bill);
      renderBills(root);
    });
  });
}

// ---------- footer ----------

export function renderFooter(root) {
  const el = document.createElement('footer');
  el.className = 'site-footer';
  el.innerHTML = `<p>Hearth &amp; Ledger — a fictional household budget for the Alvarez family, November 2026. Figures are examples, stored only in this browser.</p>
  <button class="btn btn-ghost btn-small" id="reset-demo">Reset demo data</button>`;
  el.querySelector('#reset-demo').addEventListener('click', () => {
    resetAll();
    window.location.hash = '#/';
    window.location.reload();
  });
  root.appendChild(el);
}
