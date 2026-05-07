let chart;
const theme = getChartTheme();

function geoPMF(p, k) { return Math.pow(1 - p, k - 1) * p; }

function update(pPct) {
  const p = pPct / 100;
  const q = 1 - p;
  const E = 1 / p;
  const V = q / (p * p);
  const SD = Math.sqrt(V);

  document.getElementById('pVal').textContent = pPct.toFixed(1).replace('.', ',') + ' %';
  document.getElementById('pDisp').textContent = fmt(p);
  document.getElementById('qDisp').textContent = fmt(q);
  document.getElementById('eDisp').textContent = fmt(E, 1);
  document.getElementById('varDisp').textContent = fmt(V, 1);
  document.getElementById('sdDisp').textContent = fmt(SD, 1);
  document.getElementById('eText').textContent = fmt(E, 1);

  const data = Array.from({ length: 20 }, (_, i) => geoPMF(p, i + 1));
  if (chart) {
    chart.data.datasets[0].data = data;
    chart.update();
  }
}

window.addEventListener('load', () => {
  const pSlider = document.getElementById('pSlider');
  if (pSlider) {
    pSlider.addEventListener('input', e => update(+e.target.value));
  }

  const canvas = document.getElementById('geoChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const p = 0.061;
  const data = Array.from({ length: 20 }, (_, i) => geoPMF(p, i + 1));
  const labels = Array.from({ length: 20 }, (_, i) => i + 1);

  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'P(X = k)',
        data,
        backgroundColor: theme.brandColors.green,
        borderRadius: 3,
        barPercentage: 0.8,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => ' P = ' + fmt(c.raw, 4) } }
      },
      scales: {
        y: {
          min: 0,
          ticks: { color: theme.textColor, callback: v => fmt(v, 3) },
          grid: { color: theme.gridColor }
        },
        x: {
          ticks: { color: theme.textColor },
          grid: { display: false },
          title: { display: true, text: 'k (número de tentativas)', color: theme.textColor, font: { size: 11 } }
        }
      }
    }
  });
});
