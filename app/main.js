// main.js — boots Hearth & Ledger: a tiny hash router that renders one of
// the six pages from views.js into #view and marks the matching nav link.

import {
  renderDashboard,
  renderTransactions,
  renderBudgets,
  renderGoals,
  renderReports,
  renderBills,
  renderFooter,
} from './views.js';

const ROUTES = {
  '': renderDashboard,
  transactions: renderTransactions,
  budgets: renderBudgets,
  goals: renderGoals,
  reports: renderReports,
  bills: renderBills,
};

const view = document.getElementById('view');

function route() {
  const path = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  const render = ROUTES[path] || ROUTES[''];
  render(view);
  renderFooter(view);
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === path);
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
