let chart;
const theme = getChartTheme();

function getMu() { return +document.getElementById('slMu').value / 100; }
function getSig() { return +document.getElementById('slSig').value / 100; }

function lnPDF(x, mu, sig) { 
  if (x <= 0) return 0; 
  return Math.exp(-Math.pow(Math.log(x) - mu, 2) / (2 * sig * sig)) / (x * sig * Math.sqrt(2 * Math.PI)); 
}

function update() {
  const mu = getMu(), sig = getSig();
  const med = Math.exp(mu);
  const E = Math.exp(mu + sig * sig / 2);
  const V = (Math.exp(sig * sig) - 1) * Math.exp(2 * mu + sig * sig);
  const SD = Math.sqrt(V);
  const Mo = Math.exp(mu - sig * sig);

  document.getElementById('vMu').textContent = fmt(mu);
  document.getElementById('vSig').textContent = fmt(sig);
  document.getElementById('dMu').textContent = fmt(mu);
  document.getElementById('dSig').textContent = fmt(sig);
  document.getElementById('dMed').textContent = fmtR(med);
  document.getElementById('eDisp').textContent = fmtR(E);
  document.getElementById('modDisp').textContent = fmtR(Mo);
  document.getElementById('sdDisp').textContent = fmtR(SD);
  document.getElementById('interpText').innerHTML =
    `Moda (${fmtR(Mo)}) < Mediana (${fmtR(med)}) < Média (${fmtR(E)}): a cauda direita (altos salários) puxa a média para cima, deixando-a bem acima do salário recebido pela maioria.`;

  const xMax = Math.min(20000, E * 4);
  const pts = 80;
  const xs = Array.from({ length: pts }, (_, i) => (i + 1) * xMax / pts);
  const dens = xs.map(x => lnPDF(x, mu, sig));
  const labels = xs.map(x => 'R$' + Math.round(x / 1000) + 'k');

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = dens;
    chart.update();
  }

  const legend = document.getElementById('legend');
  if (legend) {
    legend.innerHTML = `
      <span style="display:flex;align-items:center;gap:4px;"><span style="width:10px;height:3px;background:${theme.brandColors.purple};display:inline-block;border-radius:2px;"></span>f(x) — densidade</span>
      <span style="display:flex;align-items:center;gap:4px;"><span style="width:2px;height:12px;background:${theme.brandColors.orange};display:inline-block;"></span>Moda = ${fmtR(Mo)}</span>
      <span style="display:flex;align-items:center;gap:4px;"><span style="width:2px;height:12px;background:${theme.brandColors.green};display:inline-block;"></span>Mediana = ${fmtR(med)}</span>
      <span style="display:flex;align-items:center;gap:4px;"><span style="width:2px;height:12px;background:${theme.brandColors.gold};display:inline-block;"></span>Média = ${fmtR(E)}</span>`;
  }
}

window.addEventListener('load', () => {
  ['slMu', 'slSig'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', update);
  });

  const canvas = document.getElementById('lnChart');
  if (!canvas) return;

  const mu = 7.70, sig = 0.70;
  const xMax = 18000; const pts = 80;
  const xs = Array.from({ length: pts }, (_, i) => (i + 1) * xMax / pts);
  const dens = xs.map(x => lnPDF(x, mu, sig));

  chart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: xs.map(x => 'R$' + Math.round(x / 1000) + 'k'),
      datasets: [
        { label: 'f(x)', data: dens, borderColor: theme.brandColors.purple, backgroundColor: 'rgba(83,74,183,0.1)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => ' f(x) = ' + fmt(c.raw, 6) } }
      },
      scales: {
        y: { min: 0, ticks: { color: theme.textColor, callback: v => v === 0 ? '0' : v.toExponential(0) }, grid: { color: theme.gridColor } },
        x: { ticks: { color: theme.textColor, maxTicksLimit: 8 }, grid: { display: false }, title: { display: true, text: 'Rendimento mensal (R$)', color: theme.textColor, font: { size: 11 } } }
      }
    }
  });

  update();
});
