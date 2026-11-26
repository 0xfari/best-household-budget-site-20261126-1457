// Hearth Ledger — main. One job: route between pages and wire up every control
// the views print. The pages are hash routes, so each one has a link and the
// browser's back button works:
//
//   #/                dashboard
//   #/transactions    the ledger, with add / edit / delete
//   #/budgets         the eleven envelopes
//   #/reports         charts and facts
//   #/goals           savings goals
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { budgetsPage, dashboard, goalsPage, missingPage, reportsPage, transactionRows, transactionSummary, transactionsPage } from './views.js';
import { addToGoal, addTransaction, deleteTransaction, listTransactions, resetDemo, updateTransaction } from './store.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('nav a')];

// Page-local state: what the transactions page is filtering, and which row (if
// any) is being edited. Kept here, not in the store, because it is view state.
const filter = { category: '', q: '' };
let editingId = null;

function currentRoute() {
  const hash = location.hash || '#/';
  if (hash === '#/' || hash === '#') return 'dashboard';
  const match = hash.match(/^#\/(transactions|budgets|reports|goals)/);
  return match ? match[1] : 'missing';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  if (route === 'dashboard') {
    document.title = 'Hearth Ledger — November 2026 budget';
    app.innerHTML = dashboard();
  } else if (route === 'transactions') {
    document.title = 'Transactions | Hearth Ledger';
    const editing = editingId ? listTransactions().find((t) => t.id === editingId) ?? null : null;
    app.innerHTML = transactionsPage(filter, editing);
    wireTransactionFilters();
  } else if (route === 'budgets') {
    document.title = 'Budgets | Hearth Ledger';
    app.innerHTML = budgetsPage();
  } else if (route === 'reports') {
    document.title = 'Reports | Hearth Ledger';
    app.innerHTML = reportsPage();
  } else if (route === 'goals') {
    document.title = 'Savings goals | Hearth Ledger';
    app.innerHTML = goalsPage();
  } else {
    document.title = 'Not found | Hearth Ledger';
    app.innerHTML = missingPage();
  }
  for (const a of navLinks) {
    const href = a.getAttribute('href');
    a.classList.toggle('active', href === `#/${route === 'dashboard' ? '' : route}`);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// The filter inputs re-render only the table and its summary, never the whole
// page — otherwise typing in the search box would lose focus on every keystroke.
function wireTransactionFilters() {
  const cat = document.getElementById('filter-category');
  const q = document.getElementById('filter-q');
  if (!cat || !q) return;
  const refresh = () => {
    const rows = document.getElementById('tx-rows');
    const summary = document.getElementById('tx-summary');
    const list = applyFilter();
    if (rows) rows.innerHTML = transactionRows(list);
    if (summary) summary.textContent = transactionSummary(list);
  };
  cat.addEventListener('change', () => {
    filter.category = cat.value;
    refresh();
  });
  q.addEventListener('input', () => {
    filter.q = q.value;
    refresh();
  });
}

function applyFilter() {
  return listTransactions().filter((t) => {
    const byCat = !filter.category || t.category === filter.category || (filter.category === 'income' && t.kind === 'income');
    const byQ = !filter.q || t.merchant.toLowerCase().includes(filter.q.toLowerCase());
    return byCat && byQ;
  });
}

function readForm(form) {
  const data = new FormData(form);
  const kind = data.get('kind');
  return {
    date: String(data.get('date')),
    merchant: String(data.get('merchant')).trim(),
    kind,
    category: kind === 'income' ? 'income' : String(data.get('category')),
    amount: Math.round(Number(data.get('amount')) * 100) / 100,
    note: String(data.get('note') ?? '').trim(),
  };
}

app.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || form.id !== 'tx-form') return;
  event.preventDefault();
  const tx = readForm(form);
  if (!tx.merchant || !(tx.amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(tx.date)) return;
  const editing = form.getAttribute('data-editing');
  if (editing) {
    updateTransaction(editing, tx);
    editingId = null;
  } else {
    addTransaction(tx);
    form.reset();
  }
  render();
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.getAttribute('data-action');
  const id = button.getAttribute('data-id');
  if (action === 'edit' && id) {
    editingId = id;
    render();
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  } else if (action === 'delete' && id) {
    const row = listTransactions().find((t) => t.id === id);
    if (row && window.confirm(`Delete “${row.merchant}” (${row.date})? This cannot be undone.`)) {
      deleteTransaction(id);
      render();
    }
  } else if (action === 'goal-add' && id) {
    addToGoal(id, Number(button.getAttribute('data-amount') ?? 0));
    render();
  }
});

// Reset link in the footer: back to the seed month, exactly as first loaded.
document.getElementById('reset-demo')?.addEventListener('click', (event) => {
  event.preventDefault();
  if (window.confirm('Reset the demo data? Your added, edited and deleted transactions will be lost.')) {
    resetDemo();
    filter.category = '';
    filter.q = '';
    editingId = null;
    render();
  }
});

window.addEventListener('hashchange', render);
render();
