let chart;
const theme = getChartTheme();

function logFact(n) { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; }
function logComb(n, k) { if (k < 0 || k > n) return -Infinity; return logFact(n) - logFact(k) - logFact(n - k); }
function hgPMF(N, K, n, k) {
  const lp = logComb(K, k) + logComb(N - K, n - k) - logComb(N, n);
  return Math.exp(lp);
}

function update() {
  const N = +document.getElementById('slN').value;
  const K = Math.min(+document.getElementById('slK').value, N);
  const n = Math.min(+document.getElementById('slN2').value, N);

  document.getElementById('vN').textContent = N;
  document.getElementById('vK').textContent = K;
  document.getElementById('vN2').textContent = n;
  document.getElementById('dN').textContent = N;
  document.getElementById('dK').textContent = K;
  document.getElementById('dN2').textContent = n;

  const E = n * (K / N);
  const V = n * (K / N) * (1 - K / N) * ((N - n) / (N - 1));
  const SD = Math.sqrt(V);
  document.getElementById('eDisp').textContent = fmt(E);
  document.getElementById('varDisp').textContent = fmt(V);
  document.getElementById('sdDisp').textContent = fmt(SD);
  document.getElementById('interpText').innerHTML =
    `Em ${n} trabalhadores sorteados, esperamos em média <strong>${fmt(E)}</strong> com carteira assinada (DP ≈ ${fmt(SD)}). O fator (N−n)/(N−1) é a correção por população finita — reduz a variância em relação à Binomial.`;

  const kMin = Math.max(0, n + K - N);
  const kMax = Math.min(n, K);
  const labels = [], data = [];
  for (let k = kMin; k <= kMax; k++) { labels.push(k); data.push(hgPMF(N, K, n, k)); }

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.update();
  }
}

window.addEventListener('load', () => {
  ['slN', 'slK', 'slN2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', update);
  });

  const canvas = document.getElementById('hgChart');
  if (!canvas) return;

  const N = 102, K = 39, n = 10;
  const kMin = Math.max(0, n + K - N), kMax = Math.min(n, K);
  const labels = [], data = [];
  for (let k = kMin; k <= kMax; k++) { labels.push(k); data.push(hgPMF(N, K, n, k)); }

  chart = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: { labels, datasets: [{ label: 'P(X=k)', data, backgroundColor: theme.brandColors.purple, borderRadius: 4, barPercentage: 0.7 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' P = ' + fmt(c.raw, 4) } } },
      scales: {
        y: { min: 0, ticks: { color: theme.textColor, callback: v => fmt(v, 2) }, grid: { color: theme.gridColor } },
        x: { ticks: { color: theme.textColor }, grid: { display: false }, title: { display: true, text: 'k (trabalhadores c/ carteira)', color: theme.textColor, font: { size: 11 } } }
      }
    }
  });
});
