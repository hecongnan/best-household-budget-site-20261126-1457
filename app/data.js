// Seed data for Hearth & Ledger — the Alvarez household, November 2026.
// All figures are fictional and in US dollars. This file only holds data;
// store.js owns state, charts.js owns drawing, views.js owns rendering.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  month: 'November 2026',
  monthLabel: 'Nov 2026',
  checking: 3842.18,
  savings: 12750.0,
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f5e', budget: 1850 },
  { id: 'groceries', label: 'Groceries', color: '#7a9e3f', budget: 720 },
  { id: 'utilities', label: 'Utilities', color: '#4a7fa5', budget: 310 },
  { id: 'transport', label: 'Transport', color: '#c07a2a', budget: 380 },
  { id: 'dining', label: 'Dining Out', color: '#b5543f', budget: 260 },
  { id: 'subscriptions', label: 'Subscriptions', color: '#7d6aa8', budget: 95 },
  { id: 'health', label: 'Health', color: '#3f8f7b', budget: 220 },
  { id: 'entertainment', label: 'Entertainment', color: '#a85d8a', budget: 180 },
  { id: 'shopping', label: 'Shopping', color: '#8a6d4b', budget: 300 },
  { id: 'income', label: 'Income', color: '#2f6f5e', budget: 0 },
];

export const MONTHLY_TREND = [
  { month: 'Sep', income: 6840, spending: 4210 },
  { month: 'Oct', income: 6840, spending: 4485 },
  { month: 'Nov', income: 6840, spending: 0 }, // filled in live from transactions
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency Fund', target: 12000, saved: 8450, note: '6 months of essentials' },
  { id: 'vacation', name: 'Family Vacation — Oregon Coast', target: 3200, saved: 1980, note: 'Trip in July 2027' },
  { id: 'car', name: 'New Car Down Payment', target: 8000, saved: 2310, note: 'Replace the 2014 Civic' },
];

export const BILLS = [
  { id: 'rent', name: 'Rent — Maple Court Apt 4B', amount: 1650, due: 'Nov 1', autopay: true, paid: true },
  { id: 'electric', name: 'City Power & Light', amount: 142.6, due: 'Nov 8', autopay: true, paid: true },
  { id: 'internet', name: 'Northwind Internet 500 Mbps', amount: 79.99, due: 'Nov 12', autopay: true, paid: true },
  { id: 'water', name: 'City Water & Sewer', amount: 68.4, due: 'Nov 15', autopay: false, paid: true },
  { id: 'phone', name: 'Mobile — 2 lines', amount: 118.0, due: 'Nov 18', autopay: true, paid: false },
  { id: 'insurance', name: 'Auto Insurance — Alvarez', amount: 132.5, due: 'Nov 21', autopay: true, paid: false },
  { id: 'gym', name: 'Riverside Gym — Family', amount: 54.0, due: 'Nov 25', autopay: false, paid: false },
  { id: 'streaming', name: 'StreamBox + Music', amount: 27.98, due: 'Nov 27', autopay: true, paid: false },
];

// November 2026 transactions, newest first. type: 'expense' | 'income'.
// Amounts are positive numbers; expenses subtract, income adds.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-25', desc: 'Whole Foods Market', category: 'groceries', amount: 86.42, type: 'expense' },
  { id: 't02', date: '2026-11-25', desc: 'Shell — gas', category: 'transport', amount: 41.2, type: 'expense' },
  { id: 't03', date: '2026-11-24', desc: 'Paycheck — Maria Alvarez (City Schools)', category: 'income', amount: 3420.0, type: 'income' },
  { id: 't04', date: '2026-11-24', desc: 'Blue Bottle Coffee', category: 'dining', amount: 12.75, type: 'expense' },
  { id: 't05', date: '2026-11-23', desc: 'Amazon — kids winter coats', category: 'shopping', amount: 94.99, type: 'expense' },
  { id: 't06', date: '2026-11-23', desc: 'Trader Joe\u2019s', category: 'groceries', amount: 112.58, type: 'expense' },
  { id: 't07', date: '2026-11-22', desc: 'Cinema — family movie night', category: 'entertainment', amount: 48.5, type: 'expense' },
  { id: 't08', date: '2026-11-21', desc: 'CVS Pharmacy — prescriptions', category: 'health', amount: 38.2, type: 'expense' },
  { id: 't09', date: '2026-11-21', desc: 'Uber — airport run', category: 'transport', amount: 27.4, type: 'expense' },
  { id: 't10', date: '2026-11-20', desc: 'Chipotle — lunch', category: 'dining', amount: 31.6, type: 'expense' },
  { id: 't11', date: '2026-11-20', desc: 'Spotify Family', category: 'subscriptions', amount: 16.99, type: 'expense' },
  { id: 't12', date: '2026-11-19', desc: 'Costco — bulk groceries', category: 'groceries', amount: 178.34, type: 'expense' },
  { id: 't13', date: '2026-11-19', desc: 'Paycheck — Diego Alvarez (Riverside Clinic)', category: 'income', amount: 3420.0, type: 'income' },
  { id: 't14', date: '2026-11-18', desc: 'Mobile — 2 lines', category: 'utilities', amount: 118.0, type: 'expense' },
  { id: 't15', date: '2026-11-18', desc: 'Target — household supplies', category: 'shopping', amount: 62.15, type: 'expense' },
  { id: 't16', date: '2026-11-17', desc: 'Farmers market — Saturday', category: 'groceries', amount: 44.9, type: 'expense' },
  { id: 't17', date: '2026-11-17', desc: 'Dentist — Sofia checkup', category: 'health', amount: 85.0, type: 'expense' },
  { id: 't18', date: '2026-11-16', desc: 'Olive Garden — family dinner', category: 'dining', amount: 68.4, type: 'expense' },
  { id: 't19', date: '2026-11-15', desc: 'City Water & Sewer', category: 'utilities', amount: 68.4, type: 'expense' },
  { id: 't20', date: '2026-11-15', desc: 'Netflix', category: 'subscriptions', amount: 15.49, type: 'expense' },
  { id: 't21', date: '2026-11-14', desc: 'REI — hiking boots (Diego)', category: 'shopping', amount: 129.95, type: 'expense' },
  { id: 't22', date: '2026-11-14', desc: 'Safeway', category: 'groceries', amount: 97.21, type: 'expense' },
  { id: 't23', date: '2026-11-13', desc: 'Metro transit pass — Maria', category: 'transport', amount: 98.0, type: 'expense' },
  { id: 't24', date: '2026-11-13', desc: 'Pizza night — Domino\u2019s', category: 'dining', amount: 28.9, type: 'expense' },
  { id: 't25', date: '2026-11-12', desc: 'Northwind Internet', category: 'utilities', amount: 79.99, type: 'expense' },
  { id: 't26', date: '2026-11-12', desc: 'Bookshop — Sofia\u2019s birthday books', category: 'shopping', amount: 42.6, type: 'expense' },
  { id: 't27', date: '2026-11-11', desc: 'Whole Foods Market', category: 'groceries', amount: 74.18, type: 'expense' },
  { id: 't28', date: '2026-11-11', desc: 'Vet — Milo checkup', category: 'health', amount: 64.5, type: 'expense' },
  { id: 't30', date: '2026-11-10', desc: 'Shell — gas', category: 'transport', amount: 38.75, type: 'expense' },
  { id: 't31', date: '2026-11-09', desc: 'Trader Joe\u2019s', category: 'groceries', amount: 89.63, type: 'expense' },
  { id: 't32', date: '2026-11-09', desc: 'Movie rental — StreamBox', category: 'entertainment', amount: 5.99, type: 'expense' },
  { id: 't33', date: '2026-11-08', desc: 'City Power & Light', category: 'utilities', amount: 142.6, type: 'expense' },
  { id: 't34', date: '2026-11-08', desc: 'Costco — bulk groceries', category: 'groceries', amount: 154.72, type: 'expense' },
  { id: 't35', date: '2026-11-07', desc: 'Sushi dinner — Sakura', category: 'dining', amount: 57.3, type: 'expense' },
  { id: 't36', date: '2026-11-07', desc: 'iCloud+ storage', category: 'subscriptions', amount: 2.99, type: 'expense' },
  { id: 't37', date: '2026-11-06', desc: 'Home Depot — furnace filter', category: 'shopping', amount: 34.87, type: 'expense' },
  { id: 't38', date: '2026-11-06', desc: 'Gym — drop-in class', category: 'health', amount: 22.0, type: 'expense' },
  { id: 't39', date: '2026-11-05', desc: 'Uber — downtown', category: 'transport', amount: 18.6, type: 'expense' },
  { id: 't40', date: '2026-11-05', desc: 'Safeway', category: 'groceries', amount: 103.45, type: 'expense' },
  { id: 't41', date: '2026-11-04', desc: 'Kids\u2019 art class — November', category: 'entertainment', amount: 65.0, type: 'expense' },
  { id: 't42', date: '2026-11-04', desc: 'Starbucks', category: 'dining', amount: 9.4, type: 'expense' },
  { id: 't43', date: '2026-11-03', desc: 'Trader Joe\u2019s', category: 'groceries', amount: 71.08, type: 'expense' },
  { id: 't44', date: '2026-11-03', desc: 'Shell — gas', category: 'transport', amount: 44.1, type: 'expense' },
  { id: 't45', date: '2026-11-02', desc: 'Whole Foods Market', category: 'groceries', amount: 68.9, type: 'expense' },
  { id: 't46', date: '2026-11-02', desc: 'YouTube Premium', category: 'subscriptions', amount: 13.99, type: 'expense' },
  { id: 't47', date: '2026-11-01', desc: 'Rent — Maple Court Apt 4B', category: 'housing', amount: 1650.0, type: 'expense' },
  { id: 't48', date: '2026-11-01', desc: 'Farmers market — Saturday', category: 'groceries', amount: 39.75, type: 'expense' },
  { id: 't50', date: '2026-11-01', desc: 'Coffee beans — local roaster', category: 'dining', amount: 18.5, type: 'expense' },
];
