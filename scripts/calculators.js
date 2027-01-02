let normsThresholds;

function initCalculators(norms) {
  normsThresholds = norms;
  updateNormsHints();
  renderSavedNormsBanner();
  calculateRuffier();
  calculateHRZones();
  initSelfControl();
  initEnergyCalculator();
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

function initEnergyCalculator() {
  const form = document.getElementById('energy-form');
  if (!form) return;
  const rows = document.getElementById('energy-rows');
  const error = document.getElementById('energy-error');
  const result = document.getElementById('energy-result');
  const breakdown = document.getElementById('energy-breakdown');
  const fmt = n => n.toLocaleString('uk-UA', {maximumFractionDigits: 2});
  const invalidate = () => { result.hidden = true; error.textContent = ''; };
  function refresh() {
    Array.from(rows.children).forEach((row, i) => {
      row.querySelector('legend').textContent = 'Інгредієнт ' + (i + 1);
      const remove = row.querySelector('button');
      remove.setAttribute('aria-label', 'Видалити інгредієнт ' + (i + 1));
      remove.disabled = rows.children.length === 1;
    });
    document.getElementById('energy-add').disabled = rows.children.length >= 20;
  }
  function addRow(data = {}, focus = false) {
    if (rows.children.length >= 20) return;
    const row = document.createElement('fieldset');
    row.className = 'rounded-xl border border-slate-200 p-3 sm:p-4 space-y-3';
    row.innerHTML = '<legend class="font-bold text-sm text-sportDark px-2"></legend>'+
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">'+
      '<label class="block text-sm font-bold text-sportDark">Назва (необов’язково)<input data-name type="text" maxlength="80" autocomplete="off" class="block w-full mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="Назва продукту"></label>'+
      '<label class="block text-sm font-bold text-sportDark">Одиниця<select data-unit class="block w-full mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="г">г (на 100 г)</option><option value="мл">мл (на 100 мл)</option></select></label>'+
      '<label class="block text-sm font-bold text-sportDark">Ккал на 100 <span data-unit-label>г</span><input data-kcal type="number" inputmode="decimal" min="0" max="1000" step="any" required autocomplete="off" class="block w-full mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="З етикетки"></label>'+
      '<label class="block text-sm font-bold text-sportDark">Кількість (<span data-unit-label>г</span>)<input data-amount type="number" inputmode="decimal" min="0.01" max="1000000" step="any" required autocomplete="off" class="block w-full mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5" placeholder="За рецептом"></label></div>'+
      '<button type="button" class="text-sm font-bold text-slate-600 underline">Видалити</button>';
    row.querySelector('[data-name]').value = data.name || '';
    row.querySelector('[data-kcal]').value = data.kcal ?? '';
    row.querySelector('[data-amount]').value = data.amount ?? '';
    row.querySelector('[data-unit]').value = data.unit || 'г';
    function updateUnits() {
      row.querySelectorAll('[data-unit-label]').forEach(e => e.textContent = row.querySelector('[data-unit]').value);
    }
    row.querySelector('[data-unit]').addEventListener('change', updateUnits);
    updateUnits();
    row.querySelector('button').addEventListener('click', () => {
      if (rows.children.length <= 1) return;
      row.remove(); refresh(); invalidate();
      document.getElementById('energy-add').focus();
    });
    rows.append(row); refresh(); invalidate();
    if (focus) row.querySelector('[data-name]').focus();
  }
  document.getElementById('energy-add').addEventListener('click', () => addRow({}, true));
  document.getElementById('energy-clear').addEventListener('click', () => { rows.replaceChildren(); addRow({}, true); });
  document.getElementById('energy-example').addEventListener('click', () => {
    rows.replaceChildren();
    addRow({name:'Умовний продукт А', kcal:180, amount:250});
    addRow({name:'Умовний продукт Б', kcal:60, amount:150, unit:'мл'});
    form.requestSubmit();
  });
  form.addEventListener('input', invalidate);
  form.addEventListener('change', invalidate);
  form.addEventListener('submit', e => {
    e.preventDefault(); invalidate();
    let total = 0;
    breakdown.replaceChildren();
    for (const [i,row] of Array.from(rows.children).entries()) {
      const kcalInput = row.querySelector('[data-kcal]');
      const amountInput = row.querySelector('[data-amount]');
      const invalid = [kcalInput, amountInput].find(input => !input.validity.valid || !Number.isFinite(input.valueAsNumber));
      if (invalid) {
        error.textContent = 'Перевір числові поля інгредієнта ' + (i+1) + ': потрібні невід’ємні ккал на 100 г/мл і додатна кількість.';
        invalid.focus(); return;
      }
      const kcal = kcalInput.valueAsNumber, amount = amountInput.valueAsNumber;
      const val = kcal * amount / 100;
      total += val;
      const name = row.querySelector('[data-name]').value.trim() || 'Інгредієнт ' + (i+1);
      const unit = row.querySelector('[data-unit]').value;
      const line = document.createElement('p');
      line.className='rounded-xl bg-slate-50 p-3';
      line.textContent = name + ': ' + fmt(kcal) + ' × ' + fmt(amount) + ' ' + unit + ' ÷ 100 = ' + fmt(val) + ' ккал';
      breakdown.append(line);
    }
    document.getElementById('energy-total').textContent = fmt(total) + ' ккал';
    result.hidden = false;
  });
  addRow();
}
