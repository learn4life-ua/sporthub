const NORMS_STORAGE_KEY = 'sporthub_norms_last_v1';
let normsGender = 'male';
let normsCourse = '1';
let lastCalculatedNorms = null;
let lastEvaluatedItems = [];

const normsConfig = [
  { key: 'run100', inputId: 'norm-run100', hintId: 'hint-run100', name: 'Біг 100 м', quality: 'Швидкість', unit: 'с', lowerIsBetter: true, tip: 'Додай 2 рази на тиждень прискорення по 30-40 м та високе піднімання стегна.' },
  { key: 'jump', inputId: 'norm-jump', hintId: 'hint-jump', name: 'Стрибок у довжину з місця', quality: 'Вибухова сила ніг', unit: 'см', lowerIsBetter: false, tip: 'Виконуй вистрибування з напівприсіду, випади та активний мах руками.' },
  { key: 'pushups', inputId: 'norm-pushups', hintId: 'hint-pushups', name: 'Згинання-розгинання рук', quality: 'Сила рук та грудей', unit: 'разів', lowerIsBetter: false, tip: 'Роби 3 підходи віджимань через день та зміцнюй планку.' },
  { key: 'abs', inputId: 'norm-abs', hintId: 'hint-abs', name: 'Піднімання тулуба за 1 хв', quality: 'Силова витривалість пресу', unit: 'разів', lowerIsBetter: false, tip: 'Включи у тижневий план комплекс «Табата-інтенсив»: планка та скручування.' },
  { key: 'flex', inputId: 'norm-flex', hintId: 'hint-flex', name: 'Нахил тулуба вперед сидячи', quality: 'Гнучкість', unit: 'см', lowerIsBetter: false, tip: 'Роби 5 хвилин м\'якої розтяжки задньої поверхні стегна після розминки.' }
];
function setNormsGender(g) {
  normsGender = g;
  const mBtn = document.getElementById('norms-gender-male');
  const fBtn = document.getElementById('norms-gender-female');
  mBtn.className = g === 'male'
    ? 'py-2 px-3 rounded-lg text-xs font-extrabold bg-sportDark text-white shadow-sm transition-all'
    : 'py-2 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-sportDark transition-all';
  fBtn.className = g === 'female'
    ? 'py-2 px-3 rounded-lg text-xs font-extrabold bg-sportDark text-white shadow-sm transition-all'
    : 'py-2 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-sportDark transition-all';
  updateNormsHints();
}

function setNormsCourse(c) {
  normsCourse = c;
  document.querySelectorAll('.norms-course-btn').forEach(btn => {
    const active = btn.getAttribute('data-course') === c;
    btn.className = active
      ? 'norms-course-btn py-2 px-2 rounded-lg text-xs font-extrabold bg-sportBlue text-white shadow-sm transition-all'
      : 'norms-course-btn py-2 px-2 rounded-lg text-xs font-bold text-slate-600 hover:text-sportDark transition-all';
  });
  updateNormsHints();
}

function updateNormsHints() {
  const th = normsThresholds[normsGender][normsCourse];
  normsConfig.forEach(cfg => {
    const el = document.getElementById(cfg.hintId);
    if (!el) return;
    const [t5, t4, t3] = th[cfg.key];
    const sign = cfg.lowerIsBetter ? '≤' : '≥';
    el.textContent = `5б: ${sign}${t5} | 4б: ${sign}${t4} | 3б: ${sign}${t3}`;
  });
}

function fillNormsExample() {
  const th = normsThresholds[normsGender][normsCourse];
  document.getElementById('norm-run100').value = (th.run100[1] - 0.1).toFixed(1);
  document.getElementById('norm-jump').value = th.jump[1] + 5;
  document.getElementById('norm-pushups').value = th.pushups[1] + 2;
  document.getElementById('norm-abs').value = th.abs[0] + 1;
  document.getElementById('norm-flex').value = th.flex[2] + 2;
  calculateNorms();
  showToast('Підставлено приклад результатів');
}

function clearNormsForm() {
  normsConfig.forEach(cfg => {
    const inp = document.getElementById(cfg.inputId);
    if (inp) inp.value = '';
  });
  lastCalculatedNorms = null;
  lastEvaluatedItems = [];
  document.getElementById('norms-results-box').classList.add('hidden');
  document.getElementById('norms-empty-state').classList.remove('hidden');
  renderSavedNormsBanner();
}

function evaluateSingleNorm(cfg, val, thresholds) {
  const [t5, t4, t3] = thresholds;
  let score = 2, pct = 30, nextHint = '';
  if (cfg.lowerIsBetter) {
    if (val <= t5) { score = 5; pct = 100; nextHint = 'Максимальний результат!'; }
    else if (val <= t4) { score = 4; pct = 80; nextHint = `До 5 балів не вистачає ${(val - t5).toFixed(1)} ${cfg.unit}.`; }
    else if (val <= t3) { score = 3; pct = 58; nextHint = `До 4 балів не вистачає ${(val - t4).toFixed(1)} ${cfg.unit}.`; }
    else { score = 2; pct = 32; nextHint = `До базового рівня (3 бали) не вистачає ${(val - t3).toFixed(1)} ${cfg.unit}.`; }
  } else {
    if (val >= t5) { score = 5; pct = 100; nextHint = 'Максимальний результат!'; }
    else if (val >= t4) { score = 4; pct = 80; nextHint = `До 5 балів не вистачає ${Math.round((t5 - val) * 10) / 10} ${cfg.unit}.`; }
    else if (val >= t3) { score = 3; pct = 58; nextHint = `До 4 балів не вистачає ${Math.round((t4 - val) * 10) / 10} ${cfg.unit}.`; }
    else { score = 2; pct = 32; nextHint = `До базового рівня (3 бали) не вистачає ${Math.round((t3 - val) * 10) / 10} ${cfg.unit}.`; }
  }
  return { ...cfg, value: val, score, pct, nextHint };
}

function calculateNorms(event) {
  if (event) event.preventDefault();
  const th = normsThresholds[normsGender][normsCourse];
  const evaluated = [];
  normsConfig.forEach(cfg => {
    const raw = document.getElementById(cfg.inputId).value.trim();
    if (raw !== '') {
      const num = parseFloat(raw);
      if (!isNaN(num)) evaluated.push(evaluateSingleNorm(cfg, num, th[cfg.key]));
    }
  });

  if (evaluated.length === 0) {
    showToast('Введи хоча б один норматив');
    return;
  }

  lastEvaluatedItems = evaluated;
  const avg5 = Math.round((evaluated.reduce((s, i) => s + i.score, 0) / evaluated.length) * 10) / 10;
  const avg12 = Math.max(2, Math.min(12, Math.round((avg5 / 5) * 12)));
  let statusText = 'Потрібна підготовка';
  if (avg5 >= 4.5) statusText = 'Високий рівень - впевнений залік';
  else if (avg5 >= 3.7) statusText = 'Достатній рівень';
  else if (avg5 >= 3.0) statusText = 'Базовий рівень';

  const genderLabel = normsGender === 'male' ? 'Юнаки' : 'Дівчата';
  lastCalculatedNorms = {
    avg5,
    avg12,
    count: evaluated.length,
    profile: `${genderLabel} - ${normsCourse} курс`,
    date: new Date().toLocaleDateString('uk-UA')
  };

  document.getElementById('norms-empty-state').classList.add('hidden');
  document.getElementById('norms-results-box').classList.remove('hidden');
  document.getElementById('norms-profile-tag').textContent = `${lastCalculatedNorms.profile} (враховано ${evaluated.length} з 5)`;
  document.getElementById('norms-status-title').textContent = statusText;
  document.getElementById('norms-avg-5').textContent = avg5.toFixed(1);
  document.getElementById('norms-avg-12').textContent = avg12;

  document.getElementById('norms-breakdown-list').innerHTML = evaluated.map(item => {
    const badgeStyle = item.score === 5 ? 'bg-sportLime text-sportDark' : item.score === 4 ? 'bg-sportBlue text-white' : item.score === 3 ? 'bg-sportOrange text-white' : 'bg-sportRed text-white';
    const barStyle = item.score === 5 ? 'bg-sportLime' : item.score === 4 ? 'bg-sportBlue' : item.score === 3 ? 'bg-sportOrange' : 'bg-sportRed';
    return `
      <div class="p-3.5 rounded-2xl bg-sportBg/70 border border-slate-200 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div><span class="font-heading font-extrabold text-sm text-sportDark">${item.name}</span> <span class="text-xs font-bold text-slate-500">(${item.value} ${item.unit})</span></div>
          <span class="shrink-0 text-xs font-black px-2.5 py-1 rounded-lg ${badgeStyle}">${item.score} балів</span>
        </div>
        <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"><div class="h-full ${barStyle} rounded-full" style="width:${item.pct}%;"></div></div>
        <p class="text-xs text-slate-600 font-medium">${item.nextHint}</p>
      </div>
    `;
  }).join('');

  const weak = [...evaluated].filter(i => i.score < 5).sort((a, b) => a.score - b.score).slice(0, 2);
  document.getElementById('norms-improve-list').innerHTML = weak.length === 0
    ? `<p class="text-sportLime font-bold">Усі введені нормативи виконано на максимум (5 балів)!</p>`
    : weak.map(w => `<div class="p-3 rounded-xl bg-sportBg border border-slate-200"><div class="font-heading font-extrabold text-xs sm:text-sm text-sportDark mb-0.5">${w.quality} (${w.name})</div><p class="text-xs sm:text-sm text-slate-600">${w.tip}</p></div>`).join('');

  renderSavedNormsBanner();
}

function saveNormsRecord() {
  if (!lastCalculatedNorms) return;
  if (storageSet(NORMS_STORAGE_KEY, lastCalculatedNorms)) {
    renderSavedNormsBanner();
    showToast('Твій замір збережено!');
  }
}

function renderSavedNormsBanner() {
  const banner = document.getElementById('norms-saved-banner');
  const textEl = document.getElementById('norms-saved-text');
  const dynEl = document.getElementById('norms-dynamics-badge');
  const saved = storageGet(NORMS_STORAGE_KEY, null);
  if (!saved) {
    banner.classList.add('hidden');
    return;
  }
  banner.classList.remove('hidden');
  textEl.textContent = `${saved.avg5.toFixed(1)} / 5 (${saved.avg12} за 12-б.) - ${saved.profile}, ${saved.date}`;
  if (lastCalculatedNorms) {
    const diff = Math.round((lastCalculatedNorms.avg5 - saved.avg5) * 10) / 10;
    if (diff !== 0) {
      dynEl.classList.remove('hidden');
      dynEl.textContent = `${diff > 0 ? '+' : ''}${diff.toFixed(1)} бала до минулого`;
      dynEl.className = diff > 0
        ? 'self-start sm:self-auto text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sportLime/20 text-sportLime'
        : 'self-start sm:self-auto text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sportOrange/15 text-sportOrange';
    } else {
      dynEl.classList.add('hidden');
    }
  } else {
    dynEl.classList.add('hidden');
  }
}

function printNormsProtocol() {
  if (!lastCalculatedNorms || lastEvaluatedItems.length === 0) return;
  const html = `
    <h1 style="font-size:20px;font-weight:800;margin-bottom:4px;">Протокол самоперевірки залікових нормативів</h1>
    <p style="color:#475569;font-size:13px;margin-bottom:14px;">Профіль: ${lastCalculatedNorms.profile} | Дата: ${lastCalculatedNorms.date}</p>
    <p style="font-size:15px;font-weight:700;margin-bottom:12px;">Середній бал: ${lastCalculatedNorms.avg5.toFixed(1)} / 5 (${lastCalculatedNorms.avg12} за 12-бальною шкалою)</p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead><tr style="background:#F1F5F9;"><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Норматив</th><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Результат</th><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Оцінка</th></tr></thead>
      <tbody>
        ${lastEvaluatedItems.map(i => `<tr><td style="padding:8px;border:1px solid #CBD5E1;">${i.name}</td><td style="padding:8px;border:1px solid #CBD5E1;">${i.value} ${i.unit}</td><td style="padding:8px;border:1px solid #CBD5E1;"><strong>${i.score} б.</strong></td></tr>`).join('')}
      </tbody>
    </table>
  `;
  printCleanDocument(html);
}
