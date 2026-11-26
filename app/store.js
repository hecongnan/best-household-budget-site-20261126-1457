// store.js — the single source of truth for Hearth & Ledger.
// Holds the household's transactions, budgets, goals and bills, persists
// edits to localStorage (with a silent in-memory fallback when storage is
// unavailable), and computes every total the views show.

import { CATEGORIES, TRANSACTIONS, GOALS, BILLS, HOUSEHOLD, MONTHLY_TREND } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

// Deep-copy the seed so edits never mutate the imported constants.
function freshState() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
  };
}

let memoryOnly = false;
let state = freshState();

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && Array.isArray(saved.transactions)) state = { ...freshState(), ...saved };
  } catch {
    memoryOnly = true; // private mode, quota, or disabled storage: keep working in memory
  }
}

function save() {
  if (memoryOnly) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    memoryOnly = true;
  }
}

loadSaved();

// ---------- derived figures ----------

export function money(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: '#888888', budget: 0 };
}

export function totals() {
  const income = state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const spending = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  return { income, spending, saved: income - spending, balance: HOUSEHOLD.checking + income - spending };
}

export function spentByCategory() {
  const spent = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.type === 'expense' && t.category in spent) spent[t.category] += t.amount;
  }
  return spent;
}

export function budgetRows() {
  const spent = spentByCategory();
  return CATEGORIES.filter((c) => c.id !== 'income').map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const used = spent[c.id] || 0;
    return { ...c, budget, spent: used, remaining: budget - used, pct: budget > 0 ? used / budget : 0 };
  });
}

export function totalBudget() {
  return budgetRows().reduce((sum, r) => sum + r.budget, 0);
}

export function trend() {
  const { spending } = totals();
  return MONTHLY_TREND.map((m) => (m.month === 'Nov' ? { ...m, spending } : m));
}

export function upcomingBills() {
  return state.bills.filter((b) => !b.paid);
}

export function billsDueTotal() {
  return upcomingBills().reduce((sum, b) => sum + b.amount, 0);
}

// ---------- accessors & mutations ----------

export function getTransactions() {
  return state.transactions;
}

export function getGoals() {
  return state.goals;
}

export function getBills() {
  return state.bills;
}

export function getHousehold() {
  return HOUSEHOLD;
}

export function addTransaction(tx) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.unshift({ id, ...tx });
  save();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  save();
}

export function setBudget(categoryId, amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  state.budgets[categoryId] = value;
  save();
  return value;
}

export function contributeToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  const value = Math.max(0, Number(amount) || 0);
  goal.saved = Math.min(goal.target, Math.round((goal.saved + value) * 100) / 100);
  save();
  return goal;
}

export function toggleBillPaid(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return null;
  bill.paid = !bill.paid;
  save();
  return bill;
}

export function resetAll() {
  state = freshState();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    memoryOnly = true;
  }
}
