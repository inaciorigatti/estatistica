let chart;
const theme = getChartTheme();

function update(pPct) {
  const p = pPct / 100;
  const q = 1 - p;
  const E = p;
  const V = p * q;
  const SD = Math.sqrt(V);

  document.getElementById('pVal').textContent = pPct.toFixed(1).replace('.', ',') + '%';
  document.getElementById('pDisplay').textContent = fmt(p);
  document.getElementById('qDisplay').textContent = fmt(q);
  document.getElementById('eDisplay').textContent = fmt(E);
  document.getElementById('varDisplay').textContent = fmt(V, 4);
  document.getElementById('sdDisplay').textContent = fmt(SD);

  if (chart) {
    chart.data.datasets[0].data = [q, p];
    chart.update();
  }
}

window.addEventListener('load', () => {
  const pSlider = document.getElementById('pSlider');
  if (pSlider) {
    pSlider.addEventListener('input', e => update(Number(e.target.value)));
  }

  const canvas = document.getElementById('bernChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const p = 0.061;

  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['X = 0 (ocupado)', 'X = 1 (desocupado)'],
      datasets: [{
        label: 'Probabilidade',
        data: [1 - p, p],
        backgroundColor: [theme.brandColors.green, theme.brandColors.orange],
        borderRadius: 6,
        barPercentage: 0.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ' P = ' + fmt(ctx.raw, 4)
          }
        }
      },
      scales: {
        y: {
          min: 0, max: 1,
          ticks: { color: theme.textColor, callback: v => fmt(v, 1) },
          grid: { color: theme.gridColor }
        },
        x: { ticks: { color: theme.textColor }, grid: { display: false } }
      }
    }
  });
});
