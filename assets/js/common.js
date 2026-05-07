const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

/**
 * Formats a number to a specific number of decimal places, replacing . with ,
 * @param {number} v Value to format
 * @param {number} dec Number of decimals
 * @returns {string} Formatted string
 */

function fmt(v, dec = 3) {
  if (typeof v !== 'number') return v;
  return v.toFixed(dec).replace('.', ',');
}

/**
 * Formats a number as Brazilian Real (R$)
 * @param {number} v Value to format
 * @returns {string} Formatted string
 */
function fmtR(v) {
  if (typeof v !== 'number') return v;
  return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
}

function getChartTheme() {
  const textColor = isDark ? '#a1a19f' : '#5e5e5b';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  
  return {
    textColor,
    gridColor,
    brandColors: {
      green: '#1D9E75',
      orange: '#E85D24',
      purple: '#534AB7',
      gold: '#BA7517'
    }
  };
}

window.fmt = fmt;
window.fmtR = fmtR;
window.getChartTheme = getChartTheme;
window.isDark = isDark;
