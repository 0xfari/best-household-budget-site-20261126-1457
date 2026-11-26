// Hearth Ledger — money and date formatting, one small job: every number the
// site prints goes through here, so $1,234.56 always looks the same.

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdShort = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

// $3,738.69
export function money(n) {
  return usd.format(n);
}

// $3,739 (for chart labels and tight spaces)
export function moneyShort(n) {
  return usdShort.format(n);
}

// Signed amount for a transaction row: −$42.15 for spending, +$3,400.00 for income.
export function signedMoney(tx) {
  const sign = tx.kind === 'income' ? '+' : '−';
  return `${sign}${usd.format(tx.amount)}`;
}

// "Nov 4" from "2026-11-04". No Date object: the seed dates are plain calendar
// days and must never shift with the viewer's timezone.
export function shortDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const [, m, d] = iso.split('-').map(Number);
  return `${months[m - 1]} ${d}`;
}

// "Nov 4, 2026"
export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${months[m - 1]} ${d}, ${y}`;
}

// Whole percent, rounded: 71 from saved 4250 of 6000.
export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}
