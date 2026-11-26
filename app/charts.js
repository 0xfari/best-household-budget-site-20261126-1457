// Hearth Ledger — charts, drawn by hand as inline SVG. One job: turn numbers
// into pictures the household can read at a glance. No chart library: the whole
// app stays a few kilobytes and the first load stays small.

import { moneyShort } from './format.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Horizontal bars: one row per category, longest bar = biggest spend.
// rows: [{ label, value, color }], width in px.
export function barChart(rows, width = 640) {
  const top = rows.slice(0, 8);
  const max = Math.max(...top.map((r) => r.value), 1);
  const rowH = 34;
  const labelW = 118;
  const valueW = 64;
  const height = top.length * rowH + 8;
  const barMax = width - labelW - valueW - 8;
  const bars = top
    .map((r, i) => {
      const y = 8 + i * rowH;
      const w = Math.max(3, (r.value / max) * barMax);
      return `<text x="0" y="${y + 15}" class="chart-label">${esc(r.label)}</text>
<rect x="${labelW}" y="${y}" width="${w.toFixed(1)}" height="20" rx="4" fill="${r.color}" />
<text x="${labelW + w + 8}" y="${y + 15}" class="chart-value">${moneyShort(r.value)}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Spending by category">
${bars}
</svg>`;
}

// Line chart: cumulative spending across the days of the month, with a soft fill
// under the line and a dot on the last day. points: [{ day, total }].
export function lineChart(points, width = 640, height = 220) {
  const padL = 52;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const max = Math.max(...points.map((p) => p.total), 1);
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const x = (d) => padL + ((d - 1) / (points.length - 1)) * innerW;
  const y = (v) => padT + innerH - (v / max) * innerH;
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.day).toFixed(1)},${y(p.total).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points[points.length - 1].day).toFixed(1)},${padT + innerH} L${x(1).toFixed(1)},${padT + innerH} Z`;
  const last = points[points.length - 1];
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" class="chart-grid" />
<text x="${padL - 8}" y="${gy + 4}" class="chart-axis" text-anchor="end">${moneyShort(max * f)}</text>`;
  }).join('');
  const ticks = [1, 7, 14, 21, 26].map((d) => `<text x="${x(d)}" y="${height - 8}" class="chart-axis" text-anchor="middle">Nov ${d}</text>`).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Cumulative spending through the month">
${grid}
<path d="${area}" fill="#1f6f4a" opacity="0.12" />
<path d="${line}" fill="none" stroke="#1f6f4a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
<circle cx="${x(last.day)}" cy="${y(last.total)}" r="4.5" fill="#c65d3b" stroke="#fff" stroke-width="2" />
<text x="${x(last.day) - 6}" y="${y(last.total) - 10}" class="chart-value" text-anchor="end">${moneyShort(last.total)}</text>
${ticks}
</svg>`;
}
