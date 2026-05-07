let chart;
const theme = getChartTheme();

function getL() { return +document.getElementById('slL').value / 100; }

function updateProb() {
  const lam = getL();
  const t = +document.getElementById('slT').value;
  const p = 1 - Math.exp(-lam * t);
  document.getElementById('vT').textContent = t + ' meses';
  document.getElementById('probText').innerHTML =
    `P(duração ≤ ${t} meses) = 1 − e<sup>−${fmt(lam, 2)}×${t}</sup> ≈ ${fmt(p, 3)} → <strong>${(p * 100).toFixed(1).replace('.', ',')}%</strong> dos desempregados saem em até ${t} meses.`;
}

function update() {
  const lam = getL();
  const mu = 1 / lam;
  const v = 1 / (lam * lam);
  document.getElementById('vL').textContent = fmt(lam, 2);
  document.getElementById('dL').textContent = fmt(lam, 2);
  document.getElementById('d1L').textContent = fmt(mu, 1);
  document.getElementById('eDisp').textContent = fmt(mu, 1);
  document.getElementById('varDisp').textContent = fmt(v, 1);
  document.getElementById('sdDisp').textContent = fmt(mu, 1);

  const xMax = Math.min(36, mu * 5);
  const pts = 60;
  const xs = Array.from({ length: pts }, (_, i) => i * xMax / pts);
  const dens = xs.map(x => lam * Math.exp(-lam * x));
  const cdf = xs.map(x => 1 - Math.exp(-lam * x));

  if (chart) {
    chart.data.labels = xs.map(x => x.toFixed(1));
    chart.data.datasets[0].data = dens;
    chart.data.datasets[1].data = cdf;
    chart.update();
  }
  updateProb();
}

window.addEventListener('load', () => {
  const slL = document.getElementById('slL');
  const slT = document.getElementById('slT');
  if (slL) slL.addEventListener('input', update);
  if (slT) slT.addEventListener('input', updateProb);

  const canvas = document.getElementById('expChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const lam = 0.18;
  const xMax = 30; const pts = 60;
  const xs = Array.from({ length: pts }, (_, i) => i * xMax / pts);
  const dens = xs.map(x => lam * Math.exp(-lam * x));
  const cdf = xs.map(x => 1 - Math.exp(-lam * x));

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: xs.map(x => x.toFixed(1)),
      datasets: [
        { label: 'f(x) - densidade', data: dens, borderColor: theme.brandColors.green, backgroundColor: 'rgba(29,158,117,0.12)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 },
        { label: 'F(x) - acumulada', data: cdf, borderColor: theme.brandColors.orange, fill: false, tension: 0.4, pointRadius: 0, borderWidth: 2, borderDash: [5, 4] }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => ' ' + c.dataset.label.split(' ')[0] + ' = ' + fmt(c.raw, 3) } }
      },
      scales: {
        y: { min: 0, max: 1, ticks: { color: theme.textColor, callback: v => fmt(v, 1) }, grid: { color: theme.gridColor } },
        x: { ticks: { color: theme.textColor, maxTicksLimit: 8 }, grid: { display: false }, title: { display: true, text: 'x (meses)', color: theme.textColor, font: { size: 11 } } }
      }
    }
  });
});
