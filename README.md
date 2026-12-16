# MoneyWise — Pocket Money & Savings Tracker

MoneyWise is a browser-based personal finance tracker built for students. It helps you record pocket money received and expenses, understand where your money goes with charts, and make progress toward a savings goal with a target date.

**No login or sign-up is required. All data is saved in your browser (localStorage), so entries survive refreshes and reopenings.**

## Features

### Mandatory features (all six)

- **F1 — Add an entry:** Form with date, money in/out, category, amount (₹) and an optional note. Validates required fields and rejects blank values, negative/zero amounts and impossible (future or invalid) dates.
- **F2 — Saved history:** All records are shown newest first and persist in the browser after refresh or reopening.
- **F3 — Edit and delete:** Every record can be edited or deleted (with confirmation). Dashboard totals, charts, progress and alerts update immediately.
- **F4 — Filter or search:** Filter by category and date range, plus a text search across notes and categories.
- **F5 — Goal and dashboard:** Set a savings goal with a target amount and date. Dashboard shows total money received, total spent, current balance, spending-by-category donut chart, 7-day and 6-month bar charts, and a goal progress bar.
- **F6 — Smart alerts:** Dynamic alerts including "Save ₹55 a day to reach your goal in 20 days" (calculated from remaining amount and days remaining) and "Snacks are 45% of your spending" (category share of recorded expenses), plus weekly spending comparison, inactivity detection and budget warnings.

### Bonus features

- Monthly spending budget with "amount left" tracking
- No-spend streak counter
- Savings milestones and badges
- AI-style money coach chatbot ("Ask Wise") that answers questions about the app's features and gives personal suggestions based on the user's own spending and savings data
- CSV export of all entries
- Sample data on first visit so the dashboard is alive immediately (can be reset)

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser.

## Building for production

```bash
npm run build
npm run preview
```

## AI tools and libraries used

- **Bolt (bolt.new)** — AI app builder used to generate and develop the project
- **React 18** with TypeScript
- **Vite** — build tool and dev server
- **Tailwind CSS** — styling
- **lucide-react** — icons
- All data storage is browser localStorage; no backend, no accounts, no secrets.

## Privacy

Use sample or fictional data only — do not enter anyone's real personal details. No passwords, API keys or secrets are stored in this repository.
