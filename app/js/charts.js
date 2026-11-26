// Hand-built SVG charts. No library, no canvas, no network: each chart is a
// string of SVG elements drawn from the figures given to it by a view.
import { escapeHtml, formatCompact, formatMoney, formatPct } from './model.js';

// Horizontal bars for category spending. A bar is capped at its own limit, so
// an over-budget category reads as a full clay bar with a red figure.
export function categoryChart(rows) {
  const rowH = 30;
  const height = rows.length * rowH + 12;
  const barX = 136;
  const barW = 404;
  let body = '';
  rows.forEach((row, i) => {
    const y = i * rowH + 16;
    const ratio = row.max > 0 ? row.value / row.max : 0;
    const width = Math.max(2, Math.min(1, ratio) * barW);
    body += `<text x="0" y="${y}" font-size="12" fill="#20302b">${escapeHtml(row.label)}</text>`;
    body += `<rect x="${barX}" y="${y - 10}" width="${barW}" height="12" rx="6" fill="#e9e4d6"/>`;
    body += `<rect x="${barX}" y="${y - 10}" width="${width.toFixed(1)}" height="12" rx="6" fill="${row.color}"/>`;
    body += `<text x="640" y="${y}" font-size="12" text-anchor="end" fill="${ratio > 1 ? '#a44337' : '#66746c'}">${formatMoney(row.value)}</text>`;
  });
  return `<svg viewBox="0 0 640 ${height}" role="img" aria-label="Spending by category with exact amounts">${body}</svg>`;
}

// Twelve-month line chart. Income and spending use the same scale so the gap
// between them is honest. `metric` lets the reports page isolate one series.
export function trendChart(points, metric = 'both') {
  const width = 640;
  const height = 250;
  const left = 48;
  const right = 14;
  const top = 16;
  const bottom = 32;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const values = points.flatMap((p) => (metric === 'income' ? [p.income] : metric === 'spend' ? [p.spend] : [p.income, p.spend]));
  const rawMax = Math.max(...values, 1000);
  const max = Math.ceil(rawMax / 1000) * 1000;
  const x = (i) => left + (i * plotW) / (points.length - 1);
  const y = (v) => top + plotH - (v / max) * plotH;
  let body = '';

  for (let g = 0; g <= 4; g++) {
    const gy = top + (g * plotH) / 4;
    const gv = max - (g * max) / 4;
    body += `<line x1="${left}" y1="${gy}" x2="${width - right}" y2="${gy}" stroke="#e4dece" stroke-width="1"/>`;
    body += `<text x="${left - 7}" y="${gy + 4}" font-size="10" text-anchor="end" fill="#66746c">${formatCompact(gv)}</text>`;
  }

  points.forEach((p, i) => {
    body += `<text x="${x(i).toFixed(1)}" y="${height - 9}" font-size="10" text-anchor="middle" fill="#66746c">${escapeHtml(p.short)}</text>`;
  });

  const series = (key, color) => {
    const coords = points.map((p, i) => `${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
    let out = `<polyline points="${coords}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    points.forEach((p, i) => {
      out += `<circle cx="${x(i).toFixed(1)}" cy="${y(p[key]).toFixed(1)}" r="${i === points.length - 1 ? 4 : 2.6}" fill="${color}"/>`;
    });
    return out;
  };

  if (metric !== 'spend') body += series('income', '#56775f');
  if (metric !== 'income') body += series('spend', '#b45f3f');

  const last = points[points.length - 1];
  body += `<text x="${(width - right).toFixed(1)}" y="${(y(last.spend) - 10).toFixed(1)}" font-size="11" text-anchor="end" fill="#b45f3f">${formatMoney(last.spend)}</text>`;
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Twelve month income and spending trend, latest spending ${formatMoney(last.spend)}">${body}</svg>`;
}

// Goal dial with the percentage printed in the middle.
export function goalRing(pct, color) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const shown = Math.max(0, Math.min(100, pct));
  const dash = (circumference * shown) / 100;
  return `<svg class="goal-ring" viewBox="0 0 76 76" role="img" aria-label="${formatPct(pct)} of goal saved">
    <circle cx="38" cy="38" r="${radius}" fill="none" stroke="#e9e4d6" stroke-width="8"/>
    <circle cx="38" cy="38" r="${radius}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
      stroke-dasharray="${dash.toFixed(1)} ${circumference.toFixed(1)}" transform="rotate(-90 38 38)"/>
    <text x="38" y="43" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#20302b">${formatPct(pct)}</text>
  </svg>`;
}
