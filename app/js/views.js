// Page renderers. Each function fills #view with one section of the ledger.
// They only read state through model.js and draw charts through charts.js.
import { categoryChart, goalRing, trendChart } from './charts.js';
import {
  addContribution, budgetProgress, categoryColor, categoryName, escapeHtml, formatDate,
  formatFullDate, formatMoney, formatPct, goalProgress, ledgerDate, overBudget,
  state, totals, trend, filteredTransactions,
} from './model.js';

const esc = escapeHtml;
const money = formatMoney;

function head(eyebrow, title, lede, stampTop, stampBottom) {
  return `<div class="page-head">
    <div>
      <div class="eyebrow">${esc(eyebrow)}</div>
      <h1>${esc(title)}</h1>
      <p class="lede">${esc(lede)}</p>
    </div>
    <div class="page-stamp"><strong>${esc(stampTop)}</strong>${esc(stampBottom)}</div>
  </div>`;
}

function kpi(label, value, note, tone = '') {
  return `<div class="kpi ${tone}">
    <div class="label">${esc(label)}</div>
    <div class="value">${esc(value)}</div>
    <div class="note">${esc(note)}</div>
  </div>`;
}

function panel(title, hint, body) {
  return `<section class="panel">
    <div class="panel-head"><h2>${esc(title)}</h2><span class="hint">${esc(hint)}</span></div>
    ${body}
  </section>`;
}

function cell(label, content, cls = '') {
  return `<td data-label="${esc(label)}" class="${cls}">${content}</td>`;
}

function signed(t) {
  const prefix = t.type === 'income' ? '+' : '−';
  return `${prefix}${money(t.amount)}`;
}

export function renderOverview(root) {
  const t = totals();
  const budgets = budgetProgress();
  const goals = goalProgress();
  const over = overBudget();
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || Number(b.id.slice(1)) - Number(a.id.slice(1)))
    .slice(0, 5);

  const overText = over.length
    ? over.map((b) => `${b.name} is ${money(b.spent - b.limit)} past its ${money(b.limit)} limit`).join('; ') + '.'
    : 'Every category is inside its limit.';

  root.innerHTML = head(
    `${state.household.family} · ${state.household.month}`,
    'A clear view of the month',
    state.household.note,
    `${money(t.spent)} spent`,
    `from ${money(t.income)} received`,
  ) + `
  <section class="kpis" aria-label="This month at a glance">
    ${kpi('Income received', money(t.income), 'Two paydays, one invoice, interest', 'pine')}
    ${kpi('Money spent', money(t.spent), `${formatPct((t.spent / t.income) * 100)} of income`, 'clay')}
    ${kpi('Left to direct', money(t.left), `After the ${money(t.plannedSpend)} plan and ${money(t.saved)} saved`, 'gold')}
    ${kpi('Saved this month', money(t.saved), `${formatPct(t.savingsRate)} savings rate`, '')}
  </section>

  <div class="grid-2">
    ${panel('Where the money went', 'Spent against each category limit', `
      <div class="chart-box">${categoryChart(budgets.map((b) => ({
        label: b.name, value: b.spent, max: b.limit, color: b.color,
      })))}</div>
      <div class="legend"><span><i style="background:#56775f"></i>Inside the plan</span>
      <span><i style="background:#b45f3f"></i>Over the limit</span>
      <span>Bars are capped at each limit; figures show actual spend.</span></div>
    `)}
    <div class="stack">
      <section class="panel note-card">
        <h3>Before the 30th</h3>
        <p>${esc(overText)}</p>
        <p>There is ${money(t.left)} beyond this month's plan and savings. Covering the overages takes ${money(over.reduce((s, b) => s + Math.max(0, b.spent - b.limit), 0))}; the rest can go to the emergency fund.</p>
      </section>
      ${panel('Savings goals', `${money(t.saved)} put away in November`, `
        ${goals.map((g) => `<div class="bar-row">
          <span class="name">${esc(g.name)}</span>
          <span class="track"><span class="fill" style="width:${g.pct.toFixed(1)}%"></span></span>
          <span class="amt"><strong>${money(g.saved)}</strong> / ${money(g.target)}</span>
        </div>`).join('')}
        <p class="form-note"><a href="#/goals">Open the goals page to add a contribution →</a></p>
      `)}
    </div>
  </div>

  <div class="grid-2">
    ${panel('Twelve months of money', 'Income and spending on the same scale', `
      <div class="chart-box">${trendChart(trend())}</div>
      <div class="legend"><span><i style="background:#56775f"></i>Income</span>
      <span><i style="background:#b45f3f"></i>Spending</span>
      <span>November uses the live register.</span></div>
    `)}
    ${panel('Recent entries', 'Newest first, across all accounts', `
      <div class="activity-list">${recent.map((r) => `
        <div class="activity">
          <span class="date">${esc(formatDate(r.date))}</span>
          <span><span class="desc">${esc(r.description)}</span><br><span class="cat">${esc(categoryName(r.category))}</span></span>
          <span class="amount" style="color:${r.type === 'income' ? '#56775f' : '#20302b'}">${esc(signed(r))}</span>
        </div>`).join('')}</div>
      <p class="form-note"><a href="#/transactions">See all ${state.transactions.length} entries →</a></p>
    `)}
  </div>`;
}

export function renderTransactions(root) {
  const rows = filteredTransactions();
  const visibleIncome = rows.filter((r) => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const visibleSpend = rows.filter((r) => r.type === 'expense').reduce((s, r) => s + r.amount, 0);

  root.innerHTML = head(
    'Register · November 2026',
    'Every entry, in one place',
    'Search a payee, narrow by category or type, then add the receipt you just found. Totals and charts follow the register.',
    `${rows.length} of ${state.transactions.length}`,
    'entries shown',
  ) + `
  <section class="panel">
    <div class="panel-head"><h2>Find an entry</h2><span class="hint">November 2026 only</span></div>
    <div class="filters">
      <div class="field"><label for="tx-search">Search</label>
        <input id="tx-search" type="search" placeholder="Search a payee or category" value="${esc(state.filter.query)}"></div>
      <div class="field"><label for="tx-category">Category</label>
        <select id="tx-category"><option value="all">All categories</option>
        ${state.categories.map((c) => `<option value="${c.id}"${state.filter.category === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
        <option value="income"${state.filter.category === 'income' ? ' selected' : ''}>Income</option></select></div>
      <div class="field tight"><label for="tx-type">Type</label>
        <select id="tx-type"><option value="all">All types</option>
        <option value="expense"${state.filter.type === 'expense' ? ' selected' : ''}>Spending</option>
        <option value="income"${state.filter.type === 'income' ? ' selected' : ''}>Income</option></select></div>
      <button class="btn secondary" id="tx-reset" type="button">Reset filters</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th class="num">Amount</th></tr></thead>
      <tbody>${rows.length ? rows.map((r) => `<tr>
        ${cell('Date', esc(formatFullDate(r.date)))}
        ${cell('Description', esc(r.description))}
        ${cell('Category', `<span style="color:${categoryColor(r.category)}">●</span> ${esc(categoryName(r.category))}`)}
        ${cell('Type', `<span class="pill ${r.type === 'income' ? 'ok' : 'neutral'}">${r.type === 'income' ? 'Income' : 'Spending'}</span>`)}
        ${cell('Amount', esc(signed(r)), `num ${r.type === 'income' ? '' : ''}`)}
      </tr>`).join('') : `<tr><td colspan="5">No entries match these filters.</td></tr>`}</tbody>
      <tfoot><tr>
        ${cell('Date', 'Shown')}
        ${cell('Description', `${rows.length} entries`)}
        ${cell('Category', '')}
        ${cell('Type', 'Net')}
        ${cell('Amount', `${money(visibleIncome)} in · ${money(visibleSpend)} out`, 'num')}
      </tr></tfoot>
    </table></div>
  </section>

  <section class="panel" style="margin-top:16px">
    <div class="panel-head"><h2>Add an entry</h2><span class="hint">Dated in November 2026</span></div>
    <form id="add-entry-form" class="form-grid">
      <div><label for="entry-date">Date</label><input id="entry-date" name="date" type="date" value="${ledgerDate}" min="2026-11-01" max="2026-11-30" required></div>
      <div class="wide"><label for="entry-description">Description</label><input id="entry-description" name="description" type="text" placeholder="e.g. Hardware store · shelf brackets" required></div>
      <div><label for="entry-category">Category</label><select id="entry-category" name="category">
        ${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
      <div><label for="entry-amount">Amount</label><input id="entry-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div><label for="entry-type">Type</label><select id="entry-type" name="type">
        <option value="expense">Spending</option><option value="income">Income</option></select></div>
      <div><button class="btn" type="submit">Add entry</button></div>
    </form>
    <p class="form-note" id="tx-status" aria-live="polite"></p>
    <p class="form-note">Income entries are filed under Income whatever the category. A new entry changes the overview totals, the category bars and the twelve-month trend at once.</p>
  </section>`;
}

export function renderBudgets(root) {
  const budgets = budgetProgress();
  const t = totals();
  const over = overBudget();
  const overAmount = over.reduce((s, b) => s + Math.max(0, b.spent - b.limit), 0);

  root.innerHTML = head(
    'Plan · eight categories',
    'Limits you can change',
    'Each limit has a real figure behind it. Edit one and the bar, the remaining amount and the over-limit note all move with it.',
    `${money(t.plannedSpend)} planned`,
    `${money(t.spent)} committed so far`,
  ) + `
  <section class="kpis" aria-label="Budget summary">
    ${kpi('Plan total', money(t.plannedSpend), 'Eight monthly limits', 'pine')}
    ${kpi('Spent so far', money(t.spent), 'From the November register', 'clay')}
    ${kpi('Still available', money(t.plannedSpend - t.spent), 'Across all categories', '')}
    ${kpi('Over limit by', money(overAmount), `${over.length} categories over`, 'gold')}
  </section>

  <div class="grid-2">
    ${panel('Budget by category', 'Spend, limit and what is left', `
      <div class="table-wrap"><table>
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Limit</th><th class="num">Left</th><th>Progress</th></tr></thead>
        <tbody>${budgets.map((b) => `<tr>
          ${cell('Category', `<strong>${esc(b.name)}</strong>`)}
          ${cell('Spent', money(b.spent), 'num')}
          ${cell('Limit', money(b.limit), 'num')}
          ${cell('Left', `<span style="color:${b.remaining < 0 ? '#a44337' : '#56775f'}">${money(b.remaining)}</span>`, 'num')}
          ${cell('Progress', `<span class="track"><span class="fill ${b.status === 'over' ? 'over' : b.status === 'near' ? 'near' : ''}" style="width:${Math.min(100, b.pct).toFixed(1)}%"></span></span> <span class="hint">${formatPct(b.pct)}</span>`)}
        </tr>`).join('')}</tbody>
      </table></div>
    `)}
    <div class="stack">
      ${panel('Change a limit', 'Applies to November at once', `
        <form id="edit-budget-form" class="form-grid three">
          <div class="wide"><label for="budget-category">Category</label><select id="budget-category" name="category">
            ${budgets.map((b) => `<option value="${b.id}">${esc(b.name)} · ${money(b.limit)}</option>`).join('')}</select></div>
          <div><label for="budget-limit">New limit</label><input id="budget-limit" name="limit" type="number" min="1" step="0.01" required></div>
          <div><button class="btn" type="submit">Save limit</button></div>
        </form>
        <p class="form-note" id="budget-status" aria-live="polite"></p>
        <p class="form-note">Pick a category to see its current limit, then type the new figure.</p>
      `)}
      <section class="panel note-card">
        <h3>${over.length ? `${over.length} categories need a look` : 'All categories inside the plan'}</h3>
        <p>${over.length
          ? over.map((b) => `${b.name}: ${money(b.spent)} against ${money(b.limit)}`).join('; ') + `. Together that is ${money(overAmount)} above plan.`
          : `Nothing is over its limit. ${money(t.plannedSpend - t.spent)} of the plan is still available.`}</p>
        <p>A limit is a plan, not a verdict. Move money between categories here and the register keeps its own history.</p>
      </section>
    </div>
  </div>

  ${panel('Spend against plan', 'Exact amounts, limits as bar lengths', `
    <div class="chart-box">${categoryChart(budgets.map((b) => ({
      label: b.name, value: b.spent, max: b.limit, color: b.color,
    })))}</div>
  `)}`;
}

export function renderGoals(root) {
  const goals = goalProgress();
  const t = totals();
  const targetTotal = goals.reduce((s, g) => s + g.target, 0);
  const savedTotal = goals.reduce((s, g) => s + g.saved, 0);
  const monthlyTotal = goals.reduce((s, g) => s + g.monthly, 0);

  root.innerHTML = head(
    'Savings · three goals',
    'Goals with a date and a number',
    'Every goal has a target, a monthly habit and a contribution list. Add money to one and its dial, this month’s savings and the overview all update.',
    `${money(savedTotal)} saved`,
    `toward ${money(targetTotal)}`,
  ) + `
  <section class="kpis" aria-label="Savings summary">
    ${kpi('Total saved', money(savedTotal), 'Across the three goals', 'pine')}
    ${kpi('Saved in November', money(t.saved), `${formatPct(t.savingsRate)} of income`, '')}
    ${kpi('Monthly habit', money(monthlyTotal), 'The three planned deposits', 'gold')}
    ${kpi('Still to go', money(targetTotal - savedTotal), 'Until every goal is funded', 'clay')}
  </section>

  <div class="goal-grid" style="margin-top:16px">${goals.map((g) => `
    <section class="goal-card">
      <div class="goal-top">
        ${goalRing(g.pct, categoryColor(g.id === 'emergency' ? 'groceries' : g.id === 'kitchen' ? 'housing' : 'transport'))}
        <div><h3>${esc(g.name)}</h3><div class="target">${esc(g.why)}</div>
        <div class="saved">${money(g.saved)}</div><div class="target">of ${money(g.target)} · ${money(g.remaining)} to go</div></div>
      </div>
      <div class="foot"><span>${money(g.monthly)} planned this month</span><span>${money(g.contributed)} added</span></div>
      <div class="activity-list" style="margin-top:6px">${g.contributions.slice(-2).reverse().map((c) => `
        <div class="activity"><span class="date">${esc(formatDate(c.date))}</span>
        <span class="desc">${esc(c.label)}</span><span class="amount">+${money(c.amount)}</span></div>`).join('')}</div>
    </section>`).join('')}</div>

  <section class="panel" style="margin-top:16px">
    <div class="panel-head"><h2>Add a contribution</h2><span class="hint">Recorded on ${esc(formatFullDate(ledgerDate))}</span></div>
    <form id="add-goal-form" class="form-grid three">
      <div><label for="goal-choice">Goal</label><select id="goal-choice" name="goal">
        ${goals.map((g) => `<option value="${g.id}">${esc(g.name)} · ${money(g.remaining)} to go</option>`).join('')}</select></div>
      <div><label for="goal-amount">Amount</label><input id="goal-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div><button class="btn" type="submit">Add to goal</button></div>
    </form>
    <p class="form-note" id="goal-status" aria-live="polite"></p>
    <p class="form-note">The contribution is added to the goal's saved total and to November's savings. It does not move spending figures.</p>
  </section>`;
}

export function renderReports(root) {
  const points = trend();
  const totalIncome = points.reduce((s, p) => s + p.income, 0);
  const totalSpend = points.reduce((s, p) => s + p.spend, 0);
  const spends = points.map((p) => p.spend);
  const lowest = points[spends.indexOf(Math.min(...spends))];
  const highest = points[spends.indexOf(Math.max(...spends))];
  const averageSpend = totalSpend / points.length;
  const budgets = budgetProgress();
  const metric = state.reportMetric || 'both';
  const t = totals();

  root.innerHTML = head(
    'Reports · twelve months',
    'The year in figures',
    'Twelve months of income and spending, then the same categories broken down to cents. November comes from the live register.',
    `${money(totalIncome - totalSpend)} kept`,
    `across twelve months`,
  ) + `
  <section class="kpis" aria-label="Twelve month summary">
    ${kpi('Income, twelve months', money(totalIncome), 'Dec 2025 through Nov 2026', 'pine')}
    ${kpi('Spending, twelve months', money(totalSpend), `Average ${money(averageSpend)} a month`, 'clay')}
    ${kpi('Kept', money(totalIncome - totalSpend), `${formatPct(((totalIncome - totalSpend) / totalIncome) * 100)} of income`, '')}
    ${kpi('November savings rate', formatPct(t.savingsRate), `${money(t.saved)} into goals`, 'gold')}
  </section>

  <div class="grid-2">
    ${panel('Income and spending, month by month', 'December 2025 to November 2026', `
      <div class="chart-box">${trendChart(points, metric)}</div>
      <div class="legend">
        <button class="btn secondary" type="button" data-metric="both" ${metric === 'both' ? 'style="border-color:#b45f3f;color:#8d452d"' : ''}>Both lines</button>
        <button class="btn secondary" type="button" data-metric="income" ${metric === 'income' ? 'style="border-color:#56775f;color:#56775f"' : ''}>Income only</button>
        <button class="btn secondary" type="button" data-metric="spend" ${metric === 'spend' ? 'style="border-color:#b45f3f;color:#a44337"' : ''}>Spending only</button>
      </div>
      <div class="legend"><span><i style="background:#56775f"></i>Income</span><span><i style="background:#b45f3f"></i>Spending</span></div>
    `)}
    ${panel('What the year says', 'Read from the figures above', `
      <div class="note-card">
        <h3>Spending swings</h3>
        <p>${esc(lowest.label)} was the quietest month at ${money(lowest.spend)}. ${esc(highest.label)} was the heaviest at ${money(highest.spend)}, a difference of ${money(highest.spend - lowest.spend)}.</p>
        <p>Average spending across the twelve months is ${money(averageSpend)}. November is ${money(t.spent)}, ${t.spent <= averageSpend ? 'below' : 'above'} that average by ${money(Math.abs(t.spent - averageSpend))}.</p>
      </div>
      <p class="form-note">The gap between the two lines is what stayed in the household. This November it is ${money(t.income - t.spent)} before savings transfers.</p>
    `)}
  </div>

  ${panel('November spending by category', 'Share of the money that went out', `
    <div class="chart-box">${categoryChart(budgets.map((b) => ({
      label: b.name, value: b.spent, max: Math.max(...budgets.map((x) => x.spent)), color: b.color,
    })))}</div>
    <div class="legend">${budgets.map((b) => `<span><i style="background:${b.color}"></i>${esc(b.name)} ${formatPct((b.spent / t.spent) * 100)}</span>`).join('')}</div>
  `)}`;
}
