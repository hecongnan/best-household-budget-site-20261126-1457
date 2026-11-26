// charts.js — draws the site's two canvas charts with plain 2D canvas calls:
// a grouped bar chart (income vs spending by month) and a donut chart
// (spending by category). No library, no network, no fonts to load.

function setupCanvas(canvas, heightCss) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, widthCss, heightCss);
  return { ctx, w: widthCss, h: heightCss };
}

function moneyShort(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + Math.round(n);
}

export function drawTrendChart(canvas, months) {
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const pad = { top: 28, right: 12, bottom: 30, left: 48 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending])) * 1.1;

  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#6b6257';
  ctx.strokeStyle = '#e3ddd2';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    const value = max * (1 - i / 4);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(moneyShort(value), pad.left - 8, y + 4);
  }

  const groupW = plotW / months.length;
  const barW = Math.min(30, groupW / 3.4);
  months.forEach((m, i) => {
    const cx = pad.left + groupW * i + groupW / 2;
    const incomeH = (m.income / max) * plotH;
    const spendH = (m.spending / max) * plotH;
    ctx.fillStyle = '#2f6f5e';
    ctx.fillRect(cx - barW - 3, pad.top + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c07a2a';
    ctx.fillRect(cx + 3, pad.top + plotH - spendH, barW, spendH);
    ctx.fillStyle = '#2e2a25';
    ctx.textAlign = 'center';
    ctx.fillText(m.month, cx, h - 10);
    ctx.fillStyle = '#6b6257';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(moneyShort(m.income), cx - barW / 2 - 3, pad.top + plotH - incomeH - 6);
    ctx.fillText(moneyShort(m.spending), cx + barW / 2 + 3, pad.top + plotH - spendH - 6);
    ctx.font = '12px system-ui, sans-serif';
  });

  // Legend
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2f6f5e';
  ctx.fillRect(pad.left, 6, 12, 12);
  ctx.fillStyle = '#2e2a25';
  ctx.fillText('Income', pad.left + 18, 16);
  ctx.fillStyle = '#c07a2a';
  ctx.fillRect(pad.left + 82, 6, 12, 12);
  ctx.fillStyle = '#2e2a25';
  ctx.fillText('Spending', pad.left + 100, 16);
}

export function drawDonutChart(canvas, slices) {
  if (!canvas) return;
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const cx = w / 2;
  const cy = h / 2 - 6;
  const radius = Math.min(w, h) / 2 - 34;
  const inner = radius * 0.62;

  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }

  // Hole + centre label
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fdfbf7';
  ctx.fill();
  ctx.fillStyle = '#2e2a25';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#6b6257';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 18);

  // Labels for the biggest slices, placed outside the ring
  angle = -Math.PI / 2;
  const big = slices.filter((s) => s.value / total >= 0.05);
  ctx.font = '12px system-ui, sans-serif';
  for (const s of big) {
    const sweep = (s.value / total) * Math.PI * 2;
    const mid = angle + sweep / 2;
    const lx = cx + Math.cos(mid) * (radius + 16);
    const ly = cy + Math.sin(mid) * (radius + 16);
    ctx.fillStyle = '#2e2a25';
    ctx.textAlign = lx < cx ? 'right' : 'left';
    ctx.fillText(s.label + ' ' + Math.round((s.value / total) * 100) + '%', lx, ly);
    angle += sweep;
  }
}
