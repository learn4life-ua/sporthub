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

function calculateRuffier(event) {
  if (event) event.preventDefault();
  const p1 = parseFloat(document.getElementById('p1').value);
  const p2 = parseFloat(document.getElementById('p2').value);
  const p3 = parseFloat(document.getElementById('p3').value);
  if (isNaN(p1) || isNaN(p2) || isNaN(p3)) return;

  const rounded = Math.round(((4 * (p1 + p2 + p3) - 200) / 10) * 10) / 10;
  let level = 'Низький', barColor = 'bg-sportRed', badgeClass = 'bg-sportRed/15 text-sportRed', widthPct = 18, advice = 'Рекомендується щадний режим: дихальні вправи, легка розминка та консультація з викладачем.';
  if (rounded <= 3) { level = 'Високий'; barColor = 'bg-sportLime'; badgeClass = 'bg-sportLime/15 text-sportLime'; widthPct = 100; advice = 'Відмінна адаптація серця до навантажень! Підтримуй форму регулярними тренуваннями.'; }
  else if (rounded <= 6) { level = 'Добрий'; barColor = 'bg-sportLimeBright'; badgeClass = 'bg-sportLimeBright/20 text-sportDark'; widthPct = 80; advice = 'Добрий рівень фізичної підготовки. Підходять тренування середньої та високої інтенсивності.'; }
  else if (rounded <= 10) { level = 'Середній'; barColor = 'bg-sportBlue'; badgeClass = 'bg-sportBlue/15 text-sportBlue'; widthPct = 58; advice = 'Хороша база. Додавай помірні аеробні тренування 2-3 рази на тиждень.'; }
  else if (rounded <= 15) { level = 'Задовільний'; barColor = 'bg-sportOrange'; badgeClass = 'bg-sportOrange/15 text-sportOrange'; widthPct = 35; advice = 'Починай із легких навантажень: ходьба, суглобова розминка, гнучкість.'; }

  document.getElementById('ruffier-score').textContent = rounded.toFixed(1);
  const bar = document.getElementById('ruffier-bar');
  bar.className = `h-full rounded-full transition-all duration-500 ${barColor}`;
  bar.style.width = `${widthPct}%`;
  const levelEl = document.getElementById('ruffier-level');
  levelEl.textContent = `Рівень: ${level}`;
  levelEl.className = `px-2.5 py-1 rounded-lg text-xs font-bold ${badgeClass}`;
  document.getElementById('ruffier-advice').textContent = advice;

  // Auto-save latest Ruffier result for Self-Control Card
  storageSet(RUFFIER_STORAGE_KEY, { score: rounded, level });
  updateSelfControlSummary();
}

function calculateHRZones(event) {
  if (event) event.preventDefault();
  let age = parseInt(document.getElementById('age-input').value, 10);
  if (isNaN(age)) age = 17;
  age = Math.max(14, Math.min(70, age));
  document.getElementById('age-input').value = age;
  const maxHR = 220 - age;
  document.getElementById('max-hr-value').textContent = `${maxHR} уд/хв`;

  const zones = [
    { name: 'Відновлення', pct: '50-60%', min: 0.5, max: 0.6, color: 'bg-sportBlue', width: '40%' },
    { name: 'Легка аеробна', pct: '60-70%', min: 0.6, max: 0.7, color: 'bg-sportLime', width: '55%' },
    { name: 'Витривалість', pct: '70-80%', min: 0.7, max: 0.8, color: 'bg-sportLimeBright', width: '70%' },
    { name: 'Інтенсивна', pct: '80-90%', min: 0.8, max: 0.9, color: 'bg-sportOrange', width: '85%' },
    { name: 'Максимальна', pct: '90-100%', min: 0.9, max: 1.0, color: 'bg-sportRed', width: '100%' }
  ];

  document.getElementById('hr-zones-list').innerHTML = zones.map(z => `
    <div class="space-y-1">
      <div class="flex items-center justify-between text-xs sm:text-sm">
        <span class="font-bold text-sportDark">${z.name} <span class="text-slate-400 font-medium">(${z.pct})</span></span>
        <span class="font-heading font-extrabold text-sportDark">${Math.round(maxHR * z.min)} - ${Math.round(maxHR * z.max)} уд/хв</span>
      </div>
      <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full ${z.color} rounded-full" style="width:${z.width};"></div></div>
    </div>
  `).join('');

  // Auto-save latest HR zones result for Self-Control Card
  const aerobicRange = `${Math.round(maxHR * 0.6)}-${Math.round(maxHR * 0.8)} уд/хв`;
  storageSet(HR_STORAGE_KEY, { age, maxHR, aerobicRange });
  updateSelfControlSummary();
}
