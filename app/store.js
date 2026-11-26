// Hearth Ledger — the store. One job: hold the household's state, persist it,
// and answer every "how much?" question the pages ask.
//
// First load seeds from data.js. After that the visitor's own transactions and
// goal progress live in localStorage (the hosting blocks cookies and service
// workers, so localStorage is the only storage that works). Every total is
// computed from the transaction rows, never stored, so adding, editing or
// deleting a row updates the dashboard, the budget bars and the charts together.

import { budgets, categories, goals, seedTransactions, upcomingBills } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function freshState() {
  return {
    transactions: seedTransactions.map((t) => ({ ...t })),
    goals: goals.map((g) => ({ ...g })),
  };
}

export const state = loadStored() ?? freshState();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
}

export function resetDemo() {
  const fresh = freshState();
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  save();
}

export function categoryById(id) {
  return categories.find((c) => c.id === id);
}

export function listTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
}

export function addTransaction(tx) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  state.transactions.push({ id, ...tx });
  save();
  return id;
}

export function updateTransaction(id, patch) {
  const found = state.transactions.find((t) => t.id === id);
  if (!found) return false;
  Object.assign(found, patch);
  save();
  return true;
}

export function deleteTransaction(id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  state.transactions.splice(index, 1);
  save();
  return true;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  save();
  return true;
}

// --- Computed totals: the single source of truth for every figure on screen ---

export function incomeTotal() {
  return state.transactions.filter((t) => t.kind === 'income').reduce((sum, t) => sum + t.amount, 0);
}

export function spentTotal() {
  return state.transactions.filter((t) => t.kind === 'expense').reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory() {
  const out = new Map(categories.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.kind === 'expense' && out.has(t.category)) out.set(t.category, out.get(t.category) + t.amount);
  }
  return out;
}

// Budget rows with spent, left and percent used, richest first.
export function budgetRows() {
  const spent = spentByCategory();
  return budgets
    .map((b) => {
      const used = spent.get(b.category) ?? 0;
      return {
        category: b.category,
        label: categoryById(b.category)?.label ?? b.category,
        color: categoryById(b.category)?.color ?? '#475569',
        limit: b.limit,
        spent: used,
        left: b.limit - used,
        pct: b.limit ? (used / b.limit) * 100 : 0,
        over: used > b.limit,
      };
    })
    .sort((a, b) => b.spent - a.spent);
}

// Cumulative spending per day of the month, for the trend chart.
export function dailyCumulative() {
  const days = [];
  const byDay = new Map();
  for (const t of state.transactions) {
    if (t.kind !== 'expense') continue;
    const day = Number(t.date.slice(8, 10));
    byDay.set(day, (byDay.get(day) ?? 0) + t.amount);
  }
  let running = 0;
  const lastDay = 26; // the seed data runs to Nov 25; the chart shows the month so far
  for (let d = 1; d <= lastDay; d += 1) {
    running += byDay.get(d) ?? 0;
    days.push({ day: d, total: running, added: byDay.get(d) ?? 0 });
  }
  return days;
}

// How many days had a single purchase over $100 — a useful warning sign.
export function bigSpendDays() {
  const byDay = new Map();
  for (const t of state.transactions) {
    if (t.kind !== 'expense') continue;
    const day = Number(t.date.slice(8, 10));
    byDay.set(day, Math.max(byDay.get(day) ?? 0, t.amount));
  }
  return [...byDay.values()].filter((m) => m >= 100).length;
}

export function topMerchants(limit = 5) {
  const byMerchant = new Map();
  for (const t of state.transactions) {
    if (t.kind !== 'expense') continue;
    byMerchant.set(t.merchant, (byMerchant.get(t.merchant) ?? 0) + t.amount);
  }
  return [...byMerchant.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

export function listGoals() {
  return state.goals;
}

export function listBills() {
  return upcomingBills;
}
