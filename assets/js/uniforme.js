let chart;
const theme = getChartTheme();

function getA() { return +document.getElementById('slA').value; }
function getB() { return +document.getElementById('slB').value; }

function updateProb() {
  const a = getA(), b = getB();
  const pct = +document.getElementById('slT').value / 100;
  const t = a + pct * (b - a);
  const p = (t - a) / (b - a);
  document.getElementById('vT').textContent = fmtR(t);
  document.getElementById('probText').innerHTML =
    `P(salário ≤ ${fmtR(t)}) = <strong>${fmt(p, 3)}</strong> → ${(p * 100).toFixed(1).replace('.', ',')}% dos valores da faixa estão abaixo deste ponto.`;

  if (chart) {
    const xVals = chart.data.labels.map(l => +l);
    chart.data.datasets[1].data = xVals.map(x => (x >= a && x <= t) ? (1 / (b - a)) : null);
    chart.update();
  }
}

function update() {
  const a = getA(), b = Math.max(getB(), a + 500);
  const amp = b - a;
  const E = (a + b) / 2;
  const V = amp * amp / 12;
  const SD = Math.sqrt(V);

  document.getElementById('vA').textContent = fmtR(a);
  document.getElementById('vB').textContent = fmtR(b);
  document.getElementById('dA').textContent = fmtR(a);
  document.getElementById('dB').textContent = fmtR(b);
  document.getElementById('dAmp').textContent = fmtR(amp);
  document.getElementById('eDisp').textContent = fmtR(E);
  document.getElementById('varDisp').textContent = Math.round(V).toLocaleString('pt-BR');
  document.getElementById('sdDisp').textContent = fmtR(SD);
  document.getElementById('interpText').innerHTML =
    `O salário médio esperado é exatamente o ponto médio da faixa (<strong>${fmtR(E)}</strong>). A variância depende apenas da amplitude — amplitude de ${fmtR(amp)} gera DP de ${fmtR(SD)}.`;

  const margin = (b - a) * 0.15;
  const xMin = a - margin, xMax = b + margin;
  const pts = 60;
  const xs = Array.from({ length: pts }, (_, i) => xMin + i * (xMax - xMin) / (pts - 1));
  const dens = xs.map(x => x >= a && x <= b ? 1 / amp : 0);
  const labels = xs.map(x => Math.round(x));
  const pct = +document.getElementById('slT').value / 100;
  const t = a + pct * (b - a);
  const highlight = xs.map(x => x >= a && x <= t ? 1 / amp : null);

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = dens;
    chart.data.datasets[1].data = highlight;
    chart.update();
  }
  updateProb();
}

window.addEventListener('load', () => {
  ['slA', 'slB', 'slT'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', id === 'slT' ? updateProb : update);
  });

  const canvas = document.getElementById('unifChart');
  if (!canvas) return;

  const a = 1412, b = 5559, amp = b - a;
  const margin = amp * 0.15;
  const xMin = a - margin, xMax = b + margin;
  const pts = 60;
  const xs = Array.from({ length: pts }, (_, i) => xMin + i * (xMax - xMin) / (pts - 1));
  const dens = xs.map(x => x >= a && x <= b ? 1 / amp : 0);
  const t = (a + b) / 2;
  const highlight = xs.map(x => x >= a && x <= t ? 1 / amp : null);

  chart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: xs.map(x => Math.round(x)),
      datasets: [
        { label: 'f(x)', data: dens, borderColor: theme.brandColors.gold, backgroundColor: 'rgba(186,117,23,0.08)', fill: true, tension: 0, pointRadius: 0, borderWidth: 2 },
        { label: 'P(X ≤ t)', data: highlight, borderColor: 'transparent', backgroundColor: 'rgba(186,117,23,0.35)', fill: true, tension: 0, pointRadius: 0, borderWidth: 0 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.datasetIndex === 0 ? ' f(x) = ' + fmt(c.raw, 6) : '' } } },
      scales: {
        y: { min: 0, ticks: { color: theme.textColor, callback: v => v === 0 ? '0' : v.toExponential(1) }, grid: { color: theme.gridColor } },
        x: { ticks: { color: theme.textColor, maxTicksLimit: 7, callback: (_, i, arr) => { const v = arr[i]?.value; return v !== undefined ? 'R$' + Math.round(+v / 1000) + 'k' : ''; } }, grid: { display: false }, title: { display: true, text: 'Salário (R$)', color: theme.textColor, font: { size: 11 } } }
      }
    }
  });

  update();
});
