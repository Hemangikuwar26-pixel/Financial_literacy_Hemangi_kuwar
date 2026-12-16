# Project memory

## Product intent & audience

- **MoneyWise** — browser-based AI-powered fintech/pocket-money platform for students (financial literacy school project); "premium futuristic" positioning.
- Core: log income/expenses (date, in/out, category, ₹ amount, note), dated savings goals, dashboard totals/charts/smart alerts; all mandatory + bonus features remain.
- **Learn section** with four tabs: Planning, Tips, Quiz, and **Progress** (newest).
  - Progress: XP/level system (XP from tracking entries +10 each, goal savings, no-spend streaks, quiz best score), level ladder (Saver Rookie 🌱 → FinTech Legend 👑, 5 levels), goal journey milestone track (25/50/75/100% checkpoint dots + next-milestone nudge), 30-day GitHub-style consistency calendar (glowing squares on days with logged spending), streak spotlight card (no-spend streak + XP per extra day), badge collection (6 badges).
- Wise robot coach covers Dashboard, History, Goals, Learn, and now Progress (knows about "XP", "levels", "progress").
- No login/backend; localStorage persistence; fictional sample data. Deploy via public Bolt HTTPS link; GitHub-ready README documenting AI tools (contest rules).

## Brand personality & voice

- Friendly, encouraging student money-coach tone ("Wise" chatbot persona); educational positive framing for alerts.
- Premium AI-powered fintech feel — polished, futuristic, playful and characterful.

## Visual design & UX direction

- **Dark fintech theme**: navy background, electric blue/violet/cyan gradients, glassmorphism panels, glow shadows, lucide-react icons, modern typography.
- **Animations (lightweight CSS only, no heavy libraries)**: staggered fade-up entrances, animated number counters, golden coin bursts on income, goal confetti, hover lift + emoji scale on tip cards, ambient drifting orbs + rising rupee coins; Wise robot with pulsing antenna, blink, float, mood states.
- **Progress-specific animations**: animated gradient panning on level card, pulsing glow on current level, shimmering light sweep on XP bar, bounce-in earned levels/pop-in badges, bouncing milestone dots, floating streak fire; locked levels show grey padlock.
- Layout: Progress as tab inside Learn; bottom tab nav on mobile; floating "Ask Wise" button.

## Decisions, constraints & rationale

- Vite + React, JSX, Tailwind, lucide-react only; `@/` path alias; no extra UI packages (per `.bolt/prompt`).
- Learn is its own component with Planning/Tips/Quiz/Progress tabs; best quiz score and XP in localStorage.
- 30-day calendar requires full entry history, not just 7-day stats — uses all logged entries.
- Animations CSS-based and lightweight for phone smoothness.
- Alerts engine: daily-save-needed = remaining ÷ days left; category share %; inactivity nudge.
- Validation: no future dates; positive amounts. ESM only (no `require` in Vite).
- Score weights (saving 40, goal 25, no-spend 15, tracking 20) inferred, reward saving most.
- First-visit sample data; CSV export bonus retained; "animation videos" satisfied via CSS animation.

## Open questions & assumptions

- Bolt publish link is the intended live submission URL.
- localStorage acceptable (entries, goals, best quiz score, XP/level data).
- Fixed category list (pocket money, food & snacks, travel, books, entertainment); custom categories not requested.
- Quiz pool fixed at 8, tips at 10 — confirm if more/rotating content desired.
- Health score weights and XP/level thresholds are inferred, not user-specified — confirm against contest rubric.
- Sample data fictional; user may replace before submission.