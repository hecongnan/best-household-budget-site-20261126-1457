[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hecongnan/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hecongnan/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Hearth & Ledger — a household budget site

A working household budget site for a fictional family — the Alvarez household, November 2026, in US dollars. It runs entirely from static files in a browser, on desktop and on a phone, with no network requests: every figure, chart and control is local.

## Pages

- **Dashboard** — the month at a glance: income, spending, saved and checking balance, budget-vs-actual bars, recent transactions, upcoming bills and savings-goal progress.
- **Transactions** — all 48 November transactions with working search, category filter and sorting, an add-transaction form (new rows update every total), and delete per row.
- **Budgets** — one card per spending category with a progress bar, spent and remaining amounts, and a working edit-budget control.
- **Goals** — savings goals (emergency fund, family vacation, new car down payment) with progress and a working "add money" contribution form.
- **Reports** — income vs. spending bar chart for Sep/Oct/Nov and a category donut chart, both drawn on canvas from the same data, plus plain-language insights about the month.
- **Bills** — recurring bills with due dates and amounts; "Mark paid" / "Mark unpaid" toggles that work and update the totals.

Edits are saved in the browser (localStorage, with an in-memory fallback) and a "Reset demo data" button in the footer restores the original figures.

## How to run it

```sh
node serve.ts
```

Then open http://localhost:8080.

To build the hand-in output (copies `app/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `app/index.html` — the shell: header, navigation, and the `#view` mount point
- `app/style.css` — all styling, including the phone layout
- `app/data.js` — seed data: household, categories, transactions, goals, bills
- `app/store.js` — state, persistence, and every derived total
- `app/charts.js` — canvas bar chart and donut chart
- `app/views.js` — one render function per page, plus the footer
- `app/main.js` — hash router and boot
- `main.ts` — copies the site and writes `dossier.json` (Node 22, stdlib only)
- `serve.ts` — tiny static server for local testing
- `screenshots/` — real renders of the site
- `vendor/makefun-frontend.ts` — the make.fun dossier library, copied unchanged from the kit

## Owner

- Owner: hecongnan
- Repository: best-household-budget-site-20261126-1457
