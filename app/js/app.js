// Hash router and one delegated event listener. Forms and filters are redrawn
// with their view, so the listener lives on the document and survives renders.
import {
  addContribution, addTransaction, budgetProgress, formatMoney, goalProgress,
  setBudgetLimit, state, totals,
} from './model.js';
import {
  renderBudgets, renderGoals, renderOverview, renderReports, renderTransactions,
} from './views.js';

const routes = {
  overview: renderOverview,
  transactions: renderTransactions,
  budgets: renderBudgets,
  goals: renderGoals,
  reports: renderReports,
};

const view = document.getElementById('view');
const headerStat = document.getElementById('header-stat');

function routeName() {
  const name = location.hash.replace(/^#\/?/, '').split('/')[0];
  return Object.prototype.hasOwnProperty.call(routes, name) ? name : 'overview';
}

function render() {
  const name = routeName();
  routes[name](view);
  document.querySelectorAll('.nav a[data-route]').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === name);
  });
  const t = totals();
  headerStat.textContent = `${state.household.month} · ${formatMoney(t.spent)} spent`;
  document.title = `Ledger & Loam · ${name.charAt(0).toUpperCase() + name.slice(1)}`;
}

function status(id, text) {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
}

// Search keeps focus and the caret at the end while the table is redrawn.
function renderSearch() {
  render();
  const input = document.getElementById('tx-search');
  if (input) {
    input.focus();
    const end = input.value.length;
    input.setSelectionRange(end, end);
  }
}

document.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    state.filter.query = event.target.value;
    renderSearch();
  }
});

document.addEventListener('change', (event) => {
  const id = event.target.id;
  if (id === 'tx-category') {
    state.filter.category = event.target.value;
    render();
  } else if (id === 'tx-type') {
    state.filter.type = event.target.value;
    render();
  } else if (id === 'budget-category') {
    const chosen = budgetProgress().find((b) => b.id === event.target.value);
    if (chosen) document.getElementById('budget-limit').value = chosen.limit;
  } else if (id === 'goal-choice') {
    const chosen = goalProgress().find((g) => g.id === event.target.value);
    if (chosen) document.getElementById('goal-amount').value = chosen.monthly;
  }
});

document.addEventListener('click', (event) => {
  if (event.target.closest('#tx-reset')) {
    state.filter = { query: '', category: 'all', type: 'all' };
    render();
    return;
  }
  const metricButton = event.target.closest('[data-metric]');
  if (metricButton) {
    state.reportMetric = metricButton.dataset.metric;
    render();
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!form.id) return;

  if (form.id === 'add-entry-form') {
    event.preventDefault();
    const data = new FormData(form);
    const description = String(data.get('description') || '');
    const amount = Number(data.get('amount'));
    const ok = addTransaction({
      date: String(data.get('date')),
      description,
      category: String(data.get('category')),
      amount,
      type: String(data.get('type')),
    });
    if (!ok) {
      status('tx-status', 'Add a description and an amount greater than zero.');
      return;
    }
    state.filter = { query: '', category: 'all', type: 'all' };
    render();
    status('tx-status', `Added ${description} for ${formatMoney(amount)}. The register, totals and charts now include it.`);
    form.reset();
    document.getElementById('entry-date').value = '2026-11-26';
    return;
  }

  if (form.id === 'edit-budget-form') {
    event.preventDefault();
    const data = new FormData(form);
    const id = String(data.get('category'));
    const amount = Number(data.get('limit'));
    if (setBudgetLimit(id, amount)) {
      const chosen = budgetProgress().find((b) => b.id === id);
      render();
      status('budget-status', `${chosen.name} limit set to ${formatMoney(chosen.limit)}. Progress and the over-limit note are updated.`);
    } else {
      status('budget-status', 'Enter a limit greater than zero.');
    }
    return;
  }

  if (form.id === 'add-goal-form') {
    event.preventDefault();
    const data = new FormData(form);
    const id = String(data.get('goal'));
    const amount = Number(data.get('amount'));
    if (addContribution(id, amount)) {
      const chosen = goalProgress().find((g) => g.id === id);
      render();
      status('goal-status', `Added ${formatMoney(amount)} to ${chosen.name}. It now holds ${formatMoney(chosen.saved)}.`);
    } else {
      status('goal-status', 'Enter an amount greater than zero.');
    }
  }
});

window.addEventListener('hashchange', render);
render();
