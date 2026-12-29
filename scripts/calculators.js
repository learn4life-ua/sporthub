let normsThresholds;

function initCalculators(norms) {
  normsThresholds = norms;
  updateNormsHints();
  renderSavedNormsBanner();
  calculateRuffier();
  calculateHRZones();
  initSelfControl();
}

function switchCalcSubtab(subtabId, fromLink = false) {
  if (!fromLink) setAddress('calculators/' + subtabId);
  document.querySelectorAll('.calc-subpanel').forEach(p => p.classList.add('hidden'));
  const activePanel = document.getElementById('calc-panel-' + subtabId);
  if (activePanel) activePanel.classList.remove('hidden');

  document.querySelectorAll('.calc-subtab-btn').forEach(btn => {
    const isActive = btn.getAttribute('data-calc-tab') === subtabId;
    btn.setAttribute('aria-selected', String(isActive));
    btn.classList.toggle('bg-sportOrange', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('bg-white', !isActive);
    btn.classList.toggle('text-sportDark', !isActive);
    btn.classList.toggle('border', !isActive);
    btn.classList.toggle('border-slate-200', !isActive);
  });
}

function openNormsCalculator() {
  switchTab('calculators/norms');
}

// Навчальні числові приклади. Не зберігаються між сеансами і не оцінюють здоров'я.
let ruffierExample = null;
let hrExample = null;

function readExampleNumber(id, min, max, whole = false) {
  const value = String(document.getElementById(id).value).trim();
  if (value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) return null;
  return n;
}

function calculateRuffier(event) {
  if (event) event.preventDefault();
  const p1 = readExampleNumber('p1', 1, 75, true);
  const p2 = readExampleNumber('p2', 1, 75, true);
  const p3 = readExampleNumber('p3', 1, 75, true);
  if ([p1,p2,p3].some(n => n === null)) {
    ruffierExample = null;
    document.getElementById('ruffier-score').textContent = '—';
    document.getElementById('ruffier-advice').textContent = 'Введи три цілі умовні числа.';
    updateSelfControlSummary();
    return;
  }
  const score = Math.round((4 * (p1 + p2 + p3) - 200)) / 10;
  ruffierExample = {p1,p2,p3,score};
  document.getElementById('ruffier-score').textContent = formatExample(score,1);
  document.getElementById('ruffier-advice').textContent = 'Підстановка: (4 × (' + p1 + ' + ' + p2 + ' + ' + p3 + ') − 200) / 10 = ' + formatExample(score,1) + '. Результат не визначає рівень підготовки або допустиму інтенсивність занять.';
  updateSelfControlSummary();
}

function calculateHRZones(event) {
  if (event) event.preventDefault();
  const age = readExampleNumber('age-input', 20, 70, true);
  if (age === null) {
    hrExample = null;
    document.getElementById('max-hr-value').textContent = '—';
    document.getElementById('hr-zones-list').textContent = 'Вибери умовний вік дорослої людини: 20–70 років.';
    updateSelfControlSummary();
    return;
  }
  const maxHR = 220 - age;
  hrExample = {age,maxHR};
  document.getElementById('max-hr-value').textContent = maxHR + ' уд/хв';
  // Відсотки для математичного прикладу; це не персональні цільові зони.
  const percents = [50,60,70,80,85];
  document.getElementById('hr-zones-list').innerHTML = percents.map(pct => 
    '<div class="space-y-1"><div class="flex items-center justify-between text-xs sm:text-sm"><span class="font-bold text-sportDark">' + pct + '% від розрахункової ЧСС</span><span class="font-heading font-extrabold text-sportDark">' + Math.round(maxHR * pct / 100) + ' уд/хв</span></div><div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-sportBlue rounded-full" style="width:' + pct + '%;"></div></div></div>'
  ).join('');
  updateSelfControlSummary();
}

function formatExample(value, digits = 0) {
  return Number(value).toLocaleString('uk-UA', {maximumFractionDigits:digits, minimumFractionDigits:digits});
}
