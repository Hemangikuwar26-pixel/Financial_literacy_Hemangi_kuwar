import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutDashboard, History as HistoryIcon, Target, Wallet, GraduationCap, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { pageFade, spring, tapScale } from '@/lib/motion';
import { Entry, Goal, Category } from '@/lib/types';
import { clearAllData, loadBudget, loadChat, loadEntries, loadGoal, maybeSeed, saveBudget, saveChat, saveEntries, saveGoal } from '@/lib/store';
import { computeStats } from '@/lib/insights';
import { todayISO } from '@/lib/format';
import { Dashboard } from '@/components/Dashboard';
import { Confetti } from '@/components/Confetti';
import { History } from '@/components/History';
import { GoalPanel } from '@/components/GoalPanel';
import { EntryForm, EntryDraft } from '@/components/EntryForm';
import { CoachChat } from '@/components/CoachChat';
import { WiseAvatar } from '@/components/WiseAvatar';
import { MoneyBurst, Burst } from '@/components/MoneyBurst';
import { FloatingCoins } from '@/components/FloatingCoins';
import { Learn } from '@/components/Learn';
import { Aurora } from '@/components/Aurora';
import { BadgeToast } from '@/components/BadgeToast';

const BEST_KEY = 'moneywise.quizbest.v1';

type Tab = 'dashboard' | 'history' | 'goal' | 'learn';

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'history', label: 'History', icon: HistoryIcon },
  { id: 'goal', label: 'Goal', icon: Target },
  { id: 'learn', label: 'Learn', icon: GraduationCap },
];

export default function App() {
  const [entries, setEntries] = useState<Entry[]>(() => maybeSeed(loadEntries()));
  const [goal, setGoal] = useState<Goal | null>(() => loadGoal());
  const [budget, setBudget] = useState<number>(() => loadBudget());
  const [chat, setChat] = useState(() => loadChat());
  const [tab, setTab] = useState<Tab>('dashboard');
  const [formOpen, setFormOpen] = useState(false);
  const [editDraft, setEditDraft] = useState<EntryDraft | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [budgetEditing, setBudgetEditing] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [burst, setBurst] = useState<Burst | null>(null);
  const [bestScore, setBestScore] = useState<number>(() => Number(localStorage.getItem(BEST_KEY)) || 0);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevProgressRef = useRef<number | null>(null);
  const prevBalanceRef = useRef<number | null>(null);

  const showBurst = useCallback((direction: 'in' | 'out', amount: number) => {
    if (burstTimer.current) clearTimeout(burstTimer.current);
    setBurst({ amount, direction, key: Date.now() });
    burstTimer.current = setTimeout(() => setBurst(null), 2600);
  }, []);

  const handleScore = useCallback((n: number) => {
    setBestScore(prev => {
      if (n > prev) {
        try { localStorage.setItem(BEST_KEY, String(n)); } catch { /* ignore */ }
        return n;
      }
      return prev;
    });
  }, []);

  useEffect(() => saveEntries(entries), [entries]);
  useEffect(() => saveGoal(goal), [goal]);
  useEffect(() => saveBudget(budget), [budget]);
  useEffect(() => saveChat(chat), [chat]);

  const stats = useMemo(() => computeStats(entries, goal, budget), [entries, goal, budget]);

  // Money burst when balance moves (credit = coins fly up)
  useEffect(() => {
    if (prevBalanceRef.current === null) {
      prevBalanceRef.current = stats.balance;
      return;
    }
    const delta = Math.round(stats.balance - prevBalanceRef.current);
    prevBalanceRef.current = stats.balance;
    if (delta !== 0) showBurst(delta > 0 ? 'in' : 'out', Math.abs(delta));
  }, [stats.balance, showBurst]);

  useEffect(() => {
    if (prevProgressRef.current === null) {
      prevProgressRef.current = stats.goalProgress;
      return;
    }
    if (prevProgressRef.current < 1 && stats.goalProgress >= 1) {
      setCelebrate(true);
      const t = setTimeout(() => setCelebrate(false), 4500);
      prevProgressRef.current = stats.goalProgress;
      return () => clearTimeout(t);
    }
    prevProgressRef.current = stats.goalProgress;
  }, [stats.goalProgress]);

  const handleSaveEntry = useCallback((draft: EntryDraft) => {
    const amount = Math.round(Number(draft.amount) * 100) / 100;
    setEntries(prev => {
      if (draft.id) {
        return prev.map(e =>
          e.id === draft.id
            ? { ...e, date: draft.date, direction: draft.direction, category: draft.category, amount, note: draft.note.trim() }
            : e,
        );
      }
      return [
        ...prev,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, date: draft.date, direction: draft.direction, category: draft.category, amount, note: draft.note.trim(), createdAt: Date.now() },
      ];
    });
    setFormOpen(false);
    setEditDraft(null);
  }, []);

  const handleDelete = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  const openAdd = () => {
    setEditDraft(null);
    setFormOpen(true);
  };

  const openEdit = (draft: EntryDraft) => {
    setEditDraft(draft);
    setFormOpen(true);
  };

  const handleQuickAdd = useCallback(
    (category: Category, direction: 'in' | 'out') => {
      setEditDraft({ date: todayISO(), direction, category, amount: '', note: '' });
      setFormOpen(true);
    },
    [],
  );

  const handleExport = useCallback(() => {
    const header = 'Date,Type,Category,Amount,Note\n';
    const rows = [...entries]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .map(e => [e.date, e.direction === 'in' ? 'In' : 'Out', e.category, e.amount, `"${e.note.replace(/"/g, '""')}"`].join(','))
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneywise-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  const handleReset = () => {
    if (window.confirm('Reset all data? This clears every entry, your goal and budget. This cannot be undone.')) {
      clearAllData();
      setEntries([]);
      setGoal(null);
      setBudget(0);
      setChat([]);
      setTab('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased">
      {/* Animated background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="orb -left-24 -top-24 h-96 w-96 bg-indigo-600/20" />
        <div className="orb top-1/3 -right-24 h-[28rem] w-[28rem] bg-cyan-500/10" style={{ animationDelay: '-5s' }} />
        <div className="orb bottom-0 left-1/4 h-80 w-80 bg-violet-600/15" style={{ animationDelay: '-9s' }} />
      </div>
      <Aurora />
      <FloatingCoins />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="shimmer-text text-lg font-extrabold leading-tight tracking-tight">MoneyWise</h1>
              <p className="text-[11px] font-medium text-slate-500">Pocket money & savings tracker</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30 sm:block">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
            <motion.button
              onClick={openAdd}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
            >
              <Plus className="h-4 w-4" /> Add
            </motion.button>
          </div>
        </div>

        {/* Desktop tabs */}
        <nav className="mx-auto hidden max-w-5xl gap-1 px-6 pb-2 sm:flex">
          {TABS.map(t => (
            <motion.button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                tab === t.id ? 'text-indigo-300' : 'text-slate-400 hover:text-slate-200'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-xl bg-indigo-500/15 ring-1 ring-indigo-500/30"
                  transition={spring}
                />
              )}
              <t.icon className="relative h-4 w-4" />
              <span className="relative">{t.label}</span>
            </motion.button>
          ))}
          {/* Inline budget setter on dashboard tab */}
          {tab === 'dashboard' && !budgetEditing && (
            <button onClick={() => setBudgetEditing(true)} className="ml-auto rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition hover:bg-white/5 hover:text-indigo-300">
              Monthly budget: {budget > 0 ? `₹${budget}` : 'not set'}
            </button>
          )}
        </nav>
      </header>

      <main className="relative mx-auto max-w-5xl px-4 pb-28 pt-5 sm:px-6 sm:pb-12">
        <AnimatePresence mode="wait">
          {budgetEditing && (
            <motion.div
              key="budget"
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-indigo-500/20 bg-slate-900/70 p-4 shadow-sm backdrop-blur">
                <span className="text-sm font-semibold text-slate-200">Monthly spending budget (₹)</span>
                <input
                  type="number"
                  min="0"
                  value={budget || ''}
                  placeholder="e.g. 1000"
                  onChange={e => setBudget(Math.max(0, Number(e.target.value) || 0))}
                  className="w-28 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                />
                <button onClick={() => setBudgetEditing(false)} className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/30 transition hover:brightness-110">
                  Done
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div key={tab} variants={pageFade} initial="hidden" animate="show" exit="exit">
            {tab === 'dashboard' && (
              <Dashboard
                stats={stats}
                goal={goal}
                entryCount={entries.length}
                entries={entries}
                onReset={handleReset}
                onGoHistory={() => setTab('history')}
                onQuickAdd={handleQuickAdd}
                onExport={handleExport}
              />
            )}
            {tab === 'history' && <History entries={entries} onEdit={openEdit} onDelete={handleDelete} onAdd={openAdd} onQuickAdd={handleQuickAdd} />}
            {tab === 'goal' && <GoalPanel goal={goal} savedTowardGoal={stats.savedTowardGoal} onSave={setGoal} />}
            {tab === 'learn' && <Learn stats={stats} entryCount={entries.length} bestScore={bestScore} onScore={handleScore} entries={entries} goal={goal} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom tabs */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-white/10 bg-slate-950/90 backdrop-blur-md sm:hidden">
        {TABS.map(t => (
          <motion.button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
              tab === t.id ? 'text-indigo-300' : 'text-slate-500'
            }`}
            whileTap={{ scale: 0.9 }}
          >
            {tab === t.id && (
              <motion.span
                layoutId="mobile-tab-pill"
                className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400"
                transition={spring}
              />
            )}
            <t.icon className="h-5 w-5" />
            {t.label}
          </motion.button>
        ))}
      </nav>

      <Confetti show={celebrate} />

      <MoneyBurst burst={burst} />

      <BadgeToast entries={entries} stats={stats} />

      <EntryForm open={formOpen} initial={editDraft} onClose={() => { setFormOpen(false); setEditDraft(null); }} onSave={handleSaveEntry} />

      <CoachChat
        open={chatOpen}
        onToggle={() => setChatOpen(o => !o)}
        messages={chat}
        onMessages={setChat}
        stats={stats}
        goal={goal}
        entries={entries}
        bestScore={bestScore}
      />
    </div>
  );
}
