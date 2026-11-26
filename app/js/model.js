// State container, derived figures and formatters. Views never recompute money
// by hand: they ask this module, so a change in one place reaches every page.
import { categories, goals, history, household, transactions } from './data.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A fixed ledger date keeps the seeded month and every screenshot deterministic.
export const ledgerDate = '2026-11-26';

export const state = {
  household: { ...household },
  categories: categories.map((c) => ({ ...c })),
  transactions: transactions.map((t) => ({ ...t })),
  goals: goals.map((g) => ({ ...g, contributions: g.contributions.map((c) => ({ ...c })) })),
  history: history.map((h) => ({ ...h })),
  filter: { query: '', category: 'all', type: 'all' },
  nextId: transactions.length + 1,
};

const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0,
});
const withCents = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export function formatMoney(value) {
  // Whole figures read cleanly; a figure with cents keeps both digits, so
  // $260.30 never turns into $260.3 on a chart label or in the register.
  return Number.isInteger(value) ? wholeDollars.format(value) : withCents.format(value);
}

export function formatCompact(value) {
  return `$${(value / 1000).toFixed(1)}k`;
}

export function formatPct(value) {
  return `${Math.round(value)}%`;
}

export function formatDate(iso) {
  const parts = iso.split('-');
  return `${MONTHS[Number(parts[1]) - 1]} ${Number(parts[2])}`;
}

export function formatFullDate(iso) {
  const parts = iso.split('-');
  return `${MONTHS[Number(parts[1]) - 1]} ${Number(parts[2])}, ${parts[0]}`;
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

export function categoryName(id) {
  if (id === 'income') return 'Income';
  const found = state.categories.find((c) => c.id === id);
  return found ? found.name : id;
}

export function categoryColor(id) {
  const found = state.categories.find((c) => c.id === id);
  return found ? found.color : '#66746c';
}

export function monthEntries() {
  return state.transactions.filter((t) => t.date.startsWith(state.household.monthKey));
}

export function contributionsTotal() {
  return state.goals.reduce((sum, g) => sum + g.contributions.reduce((s, c) => s + c.amount, 0), 0);
}

export function totals() {
  let income = 0;
  let spent = 0;
  for (const t of monthEntries()) {
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  const plannedSpend = state.categories.reduce((sum, c) => sum + c.limit, 0);
  const saved = contributionsTotal();
  return {
    income,
    spent,
    saved,
    plannedSpend,
    left: income - plannedSpend - saved,
    cashLeft: income - spent,
    savingsRate: income ? (saved / income) * 100 : 0,
  };
}

export function categoryRollups() {
  const roll = {};
  for (const c of state.categories) roll[c.id] = 0;
  for (const t of monthEntries()) {
    if (t.type === 'expense' && Object.prototype.hasOwnProperty.call(roll, t.category)) {
      roll[t.category] += t.amount;
    }
  }
  return roll;
}

export function budgetProgress() {
  const roll = categoryRollups();
  return state.categories.map((c) => {
    const spent = roll[c.id] || 0;
    const pct = c.limit > 0 ? (spent / c.limit) * 100 : 0;
    return {
      ...c,
      spent,
      pct,
      remaining: c.limit - spent,
      status: pct > 100 ? 'over' : pct >= 85 ? 'near' : 'ok',
    };
  });
}

export function goalProgress() {
  return state.goals.map((g) => {
    const contributed = g.contributions.reduce((sum, c) => sum + c.amount, 0);
    return {
      ...g,
      contributed,
      pct: g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0,
      remaining: Math.max(0, g.target - g.saved),
    };
  });
}

export function trend() {
  const t = totals();
  return [...state.history, { label: state.household.month, short: 'Nov', income: t.income, spend: t.spent }];
}

export function overBudget() {
  return budgetProgress().filter((b) => b.status === 'over');
}

export function filteredTransactions() {
  const { query, category, type } = state.filter;
  const q = query.trim().toLowerCase();
  return monthEntries()
    .filter((t) => {
      if (type !== 'all' && t.type !== type) return false;
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return t.description.toLowerCase().includes(q) || categoryName(t.category).toLowerCase().includes(q);
    })
    .sort((a, b) => b.date.localeCompare(a.date) || Number(b.id.slice(1)) - Number(a.id.slice(1)));
}

// Mutations. Each one changes state only; app.js decides which view to redraw.
export function addTransaction({ date, description, category, amount, type }) {
  const value = Number(amount);
  if (!description.trim() || !Number.isFinite(value) || value <= 0) return false;
  state.transactions.push({
    id: `t${state.nextId++}`,
    date,
    description: description.trim(),
    category: type === 'income' ? 'income' : category,
    amount: Math.round(value * 100) / 100,
    type,
  });
  return true;
}

export function setBudgetLimit(id, amount) {
  const value = Number(amount);
  const category = state.categories.find((c) => c.id === id);
  if (!category || !Number.isFinite(value) || value <= 0) return false;
  category.limit = Math.round(value * 100) / 100;
  return true;
}

export function addContribution(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  const value = Number(amount);
  if (!goal || !Number.isFinite(value) || value <= 0) return false;
  goal.saved = Math.round((goal.saved + value) * 100) / 100;
  goal.contributions.push({ date: ledgerDate, amount: value, label: 'Added from ledger' });
  return true;
}
