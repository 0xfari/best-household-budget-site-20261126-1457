// Hearth Ledger — the seed data for one household's November 2026 budget.
//
// Everything the site shows comes from this file on first load: the household,
// its monthly budgets, every transaction, its savings goals and the bills coming
// up. All figures the pages display are computed from these rows (see store.js),
// so the dashboard, the budget bars and the charts can never disagree with each
// other. Amounts are US dollars. After the first load the visitor's own edits
// live in localStorage; this file stays the reset point.

export const household = {
  name: 'The Alvarez household',
  members: 'Maya & Tom, with Sofia (9) and Leo (6)',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD',
  savingsPlan: 800,
};

export const categories = [
  { id: 'housing', label: 'Housing', color: '#14532d' },
  { id: 'groceries', label: 'Groceries', color: '#2f7d4f' },
  { id: 'transport', label: 'Transport', color: '#2b6cb0' },
  { id: 'utilities', label: 'Utilities', color: '#b7791f' },
  { id: 'dining', label: 'Dining out', color: '#c65d3b' },
  { id: 'entertainment', label: 'Entertainment', color: '#7c4dff' },
  { id: 'health', label: 'Health', color: '#0e7490' },
  { id: 'clothing', label: 'Clothing', color: '#be185d' },
  { id: 'kids', label: 'Kids & school', color: '#d97706' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#475569' },
  { id: 'home', label: 'Home & garden', color: '#65a30d' },
];

// Monthly spending limits. Spent figures are never stored here — store.js adds
// up the transactions below, so a limit and its bar always describe the same rows.
export const budgets = [
  { category: 'housing', limit: 1650 },
  { category: 'groceries', limit: 720 },
  { category: 'transport', limit: 380 },
  { category: 'utilities', limit: 240 },
  { category: 'dining', limit: 210 },
  { category: 'entertainment', limit: 160 },
  { category: 'health', limit: 180 },
  { category: 'clothing', limit: 120 },
  { category: 'kids', limit: 260 },
  { category: 'subscriptions', limit: 95 },
  { category: 'home', limit: 150 },
];

export const seedTransactions = [
  { id: 'i1', date: '2026-11-01', merchant: "Northwind Design — Maya's salary", category: 'income', amount: 3400, kind: 'income' },
  { id: 'i2', date: '2026-11-15', merchant: 'City Transit Authority — Tom’s salary', category: 'income', amount: 2450, kind: 'income' },

  { id: 't01', date: '2026-11-01', merchant: 'Maple Court Apartments', category: 'housing', amount: 1650.0, kind: 'expense', note: 'Monthly rent' },
  { id: 't02', date: '2026-11-01', merchant: 'StreamFlix', category: 'subscriptions', amount: 15.49, kind: 'expense' },
  { id: 't03', date: '2026-11-01', merchant: 'MusicBox', category: 'subscriptions', amount: 11.99, kind: 'expense' },
  { id: 't04', date: '2026-11-02', merchant: 'GreenMart', category: 'groceries', amount: 142.38, kind: 'expense', note: 'Weekly shop' },
  { id: 't05', date: '2026-11-02', merchant: 'School lunch top-up', category: 'kids', amount: 60.0, kind: 'expense' },
  { id: 't06', date: '2026-11-03', merchant: 'Shell — fuel', category: 'transport', amount: 48.2, kind: 'expense' },
  { id: 't07', date: '2026-11-03', merchant: 'CloudDrive 200 GB', category: 'subscriptions', amount: 9.99, kind: 'expense' },
  { id: 't08', date: '2026-11-04', merchant: 'City Power', category: 'utilities', amount: 128.6, kind: 'expense', note: 'October usage' },
  { id: 't09', date: '2026-11-05', merchant: 'Taco truck', category: 'dining', amount: 24.5, kind: 'expense' },
  { id: 't10', date: '2026-11-05', merchant: 'IronWorks Gym', category: 'subscriptions', amount: 29.0, kind: 'expense' },
  { id: 't11', date: '2026-11-06', merchant: 'City Water', category: 'utilities', amount: 47.2, kind: 'expense' },
  { id: 't12', date: '2026-11-06', merchant: 'Hardware Hub', category: 'home', amount: 38.4, kind: 'expense', note: 'Shelf brackets and screws' },
  { id: 't13', date: '2026-11-07', merchant: 'GreenMart', category: 'groceries', amount: 96.2, kind: 'expense' },
  { id: 't14', date: '2026-11-07', merchant: 'Riverside Cinema', category: 'entertainment', amount: 32.0, kind: 'expense', note: 'Family film night' },
  { id: 't15', date: '2026-11-08', merchant: "Luigi's Pizza", category: 'dining', amount: 38.9, kind: 'expense' },
  { id: 't16', date: '2026-11-09', merchant: 'FiberNet internet', category: 'utilities', amount: 59.99, kind: 'expense' },
  { id: 't17', date: '2026-11-09', merchant: 'Piano lessons — Ms. Rivera', category: 'kids', amount: 85.0, kind: 'expense' },
  { id: 't18', date: '2026-11-10', merchant: 'MetroCard top-up', category: 'transport', amount: 34.0, kind: 'expense' },
  { id: 't19', date: '2026-11-10', merchant: 'City Pharmacy', category: 'health', amount: 42.15, kind: 'expense', note: 'Vitamins and plasters' },
  { id: 't20', date: '2026-11-11', merchant: 'Daily Post', category: 'subscriptions', amount: 12.0, kind: 'expense' },
  { id: 't21', date: '2026-11-11', merchant: 'Shell — fuel', category: 'transport', amount: 52.1, kind: 'expense' },
  { id: 't22', date: '2026-11-12', merchant: 'FreshField Market', category: 'groceries', amount: 128.44, kind: 'expense' },
  { id: 't23', date: '2026-11-12', merchant: 'Kids’ shoes — FootLocker', category: 'clothing', amount: 54.99, kind: 'expense' },
  { id: 't24', date: '2026-11-13', merchant: 'Toy Chest — board game', category: 'entertainment', amount: 28.99, kind: 'expense' },
  { id: 't25', date: '2026-11-14', merchant: 'Sakura Sushi', category: 'dining', amount: 52.3, kind: 'expense', note: 'Date night' },
  { id: 't26', date: '2026-11-15', merchant: 'School trip — science museum', category: 'kids', amount: 45.0, kind: 'expense' },
  { id: 't27', date: '2026-11-15', merchant: 'MealPlan app', category: 'subscriptions', amount: 7.99, kind: 'expense' },
  { id: 't28', date: '2026-11-16', merchant: 'GreenMart', category: 'groceries', amount: 87.55, kind: 'expense' },
  { id: 't29', date: '2026-11-17', merchant: 'RideShare — airport run', category: 'transport', amount: 18.4, kind: 'expense' },
  { id: 't30', date: '2026-11-17', merchant: 'Light bulbs & filters', category: 'home', amount: 24.6, kind: 'expense' },
  { id: 't31', date: '2026-11-18', merchant: 'Bright Smile Dental', category: 'health', amount: 110.0, kind: 'expense', note: 'Leo’s check-up' },
  { id: 't32', date: '2026-11-19', merchant: 'Winter jacket — Outfitters', category: 'clothing', amount: 68.0, kind: 'expense' },
  { id: 't33', date: '2026-11-19', merchant: 'Shell — fuel', category: 'transport', amount: 46.75, kind: 'expense' },
  { id: 't34', date: '2026-11-20', merchant: 'Burger Barn', category: 'dining', amount: 31.2, kind: 'expense' },
  { id: 't35', date: '2026-11-21', merchant: 'Bulk Barn Warehouse', category: 'groceries', amount: 154.9, kind: 'expense', note: 'Pantry stock-up' },
  { id: 't36', date: '2026-11-21', merchant: 'Movie rental', category: 'entertainment', amount: 5.99, kind: 'expense' },
  { id: 't37', date: '2026-11-22', merchant: 'Jazz night tickets', category: 'entertainment', amount: 86.0, kind: 'expense', note: 'Two tickets' },
  { id: 't38', date: '2026-11-23', merchant: 'Art supplies', category: 'kids', amount: 22.4, kind: 'expense' },
  { id: 't39', date: '2026-11-23', merchant: 'Corner Café', category: 'dining', amount: 14.8, kind: 'expense' },
  { id: 't40', date: '2026-11-24', merchant: 'MetroCard top-up', category: 'transport', amount: 34.0, kind: 'expense' },
  { id: 't41', date: '2026-11-25', merchant: 'GreenMart', category: 'groceries', amount: 58.3, kind: 'expense' },
];

export const goals = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, monthly: 800, note: 'Three months of essentials, for the month nothing goes to plan.' },
  { id: 'g2', name: 'Summer holiday', target: 1800, saved: 640, monthly: 150, note: 'A week by the coast in July — train tickets and a small cottage.' },
  { id: 'g3', name: 'New washing machine', target: 650, saved: 410, monthly: 100, note: 'The old one leaks. Replacing it beats another repair bill.' },
];

export const upcomingBills = [
  { date: '2026-12-01', merchant: 'Maple Court Apartments', category: 'housing', amount: 1650.0, note: 'Rent' },
  { date: '2026-12-01', merchant: 'StreamFlix', category: 'subscriptions', amount: 15.49, note: 'Monthly' },
  { date: '2026-12-04', merchant: 'City Power', category: 'utilities', amount: 130.0, note: 'Estimated from last month' },
  { date: '2026-12-05', merchant: 'IronWorks Gym', category: 'subscriptions', amount: 29.0, note: 'Monthly' },
  { date: '2026-12-09', merchant: 'FiberNet internet', category: 'utilities', amount: 59.99, note: 'Monthly' },
];
