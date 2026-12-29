const RUFFIER_STORAGE_KEY = 'sporthub_ruffier_last_v1';
const HR_STORAGE_KEY = 'sporthub_hr_last_v1';
const SELFCONTROL_STORAGE_KEY = 'sporthub_selfcontrol_v1';

let stangeGender = 'male';
let stangeInterval = null;
let stangeStartTime = 0;
let stangeElapsedSec = 0;

let scState = {
  ortho: null,   // { p1, p2, diff, level, statusKey }
  stange: null,  // { sec, gender, level, statusKey }
  ratings: { sleep: 4, wellbeing: 4, readiness: 4 },
  note: '',
  name: '',
  group: '',
  date: ''
};

function initSelfControl() {
  const saved = storageGet(SELFCONTROL_STORAGE_KEY, null);
  const todayIso = new Date().toISOString().split('T')[0];

  if (saved) {
    scState = {
      ...scState,
      ...saved,
      ratings: { ...scState.ratings, ...(saved.ratings || {}) }
    };
  }
  if (!scState.date) scState.date = todayIso;

  document.getElementById('sc-student-name').value = scState.name || '';
  document.getElementById('sc-student-group').value = scState.group || '';
  document.getElementById('sc-date').value = scState.date;
  document.getElementById('sc-note').value = scState.note || '';

  if (scState.ortho) {
    document.getElementById('ortho-p1').value = scState.ortho.p1;
    document.getElementById('ortho-p2').value = scState.ortho.p2;
    calculateOrtho(null, true);
  }
  if (scState.stange) {
    setStangeGender(scState.stange.gender || 'male');
    document.getElementById('stange-sec').value = scState.stange.sec;
    calculateStange(null, true);
  } else {
    setStangeGender('male');
  }

  renderSubjectiveRatings();
  updateSelfControlSummary();
}

function fillOrthoExample() {
  document.getElementById('ortho-p1').value = 64;
  document.getElementById('ortho-p2').value = 75;
  calculateOrtho();
  showToast('Підставлено приклад ортостатичної проби');
}

function calculateOrtho(event, silent = false) {
  if (event) event.preventDefault();
  const p1 = parseInt(document.getElementById('ortho-p1').value, 10);
  const p2 = parseInt(document.getElementById('ortho-p2').value, 10);
  if (isNaN(p1) || isNaN(p2)) return;

  const diff = p2 - p1;
  let level = 'Незадовільна', barColor = 'bg-sportRed', badgeClass = 'bg-sportRed/15 text-sportRed', widthPct = 25, statusKey = 'low';
  let advice = 'Виражена реакція серцево-судинної системи на зміну положення тіла. Рекомендується відновлювальний режим або заняття в СМГ.';

  if (diff >= 0 && diff <= 12) {
    level = 'Відмінна реакція';
    barColor = 'bg-sportLime';
    badgeClass = 'bg-sportLime/15 text-sportLime';
    widthPct = 100;
    statusKey = 'high';
    advice = 'Серцево-судинна система чудово адаптується до навантажень. Можна займатися у звичайному режимі.';
  } else if (diff >= 13 && diff <= 18) {
    level = 'Добра / нормальна';
    barColor = 'bg-sportBlue';
    badgeClass = 'bg-sportBlue/15 text-sportBlue';
    widthPct = 78;
    statusKey = 'normal';
    advice = 'Нормальна регуляція пульсу. Підходять планові заняття середньої та високої інтенсивності.';
  } else if (diff >= 19 && diff <= 25) {
    level = 'Задовільна';
    barColor = 'bg-sportOrange';
    badgeClass = 'bg-sportOrange/15 text-sportOrange';
    widthPct = 50;
    statusKey = 'moderate';
    advice = 'Можлива втома або недосипання. Зменш інтенсивність тренування та приділи увагу відновленню.';
  }

  scState.ortho = { p1, p2, diff, level, statusKey };

  document.getElementById('ortho-result').classList.remove('hidden');
  document.getElementById('ortho-diff').textContent = `${diff > 0 ? '+' : ''}${diff} уд/хв`;
  const bar = document.getElementById('ortho-bar');
  bar.className = `h-full rounded-full transition-all duration-500 ${barColor}`;
  bar.style.width = `${widthPct}%`;
  const lvlEl = document.getElementById('ortho-level');
  lvlEl.textContent = level;
  lvlEl.className = `px-2.5 py-1 rounded-lg text-xs font-bold ${badgeClass}`;
  document.getElementById('ortho-advice').textContent = advice;

  updateSelfControlSummary();
  if (!silent) showToast('Ортостатичну пробу розраховано');
}

function setStangeGender(g) {
  stangeGender = g;
  const mBtn = document.getElementById('stange-gender-male');
  const fBtn = document.getElementById('stange-gender-female');
  if (mBtn && fBtn) {
    mBtn.className = g === 'male'
      ? 'py-1.5 px-3 rounded-lg text-xs font-extrabold bg-sportDark text-white shadow-sm transition-all'
      : 'py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-sportDark transition-all';
    fBtn.className = g === 'female'
      ? 'py-1.5 px-3 rounded-lg text-xs font-extrabold bg-sportDark text-white shadow-sm transition-all'
      : 'py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-sportDark transition-all';
  }
  const hintEl = document.getElementById('stange-norm-hint');
  if (hintEl) {
    hintEl.textContent = g === 'male' ? 'Юнаки: ≥55 с високий' : 'Дівчата: ≥50 с високий';
  }
  if (document.getElementById('stange-sec')?.value) {
    calculateStange(null, true);
  }
}

function clearStangeInterval() {
  if (stangeInterval !== null) {
    clearInterval(stangeInterval);
    stangeInterval = null;
  }
}

function startStangeTimer() {
  clearStangeInterval();
  stangeStartTime = performance.now() - stangeElapsedSec * 1000;
  document.getElementById('stange-btn-start').classList.add('hidden');
  document.getElementById('stange-btn-stop').classList.remove('hidden');

  stangeInterval = setInterval(() => {
    stangeElapsedSec = (performance.now() - stangeStartTime) / 1000;
    document.getElementById('stange-timer-display').textContent = `${stangeElapsedSec.toFixed(1)} с`;
  }, 100);
}

function stopStangeTimer() {
  clearStangeInterval();
  document.getElementById('stange-btn-start').classList.remove('hidden');
  document.getElementById('stange-btn-stop').classList.add('hidden');
  const roundedSec = Math.round(stangeElapsedSec * 10) / 10;
  if (roundedSec >= 1) {
    document.getElementById('stange-sec').value = roundedSec.toFixed(1);
    calculateStange();
  }
}

function resetStangeTimer() {
  clearStangeInterval();
  stangeElapsedSec = 0;
  document.getElementById('stange-timer-display').textContent = '0.0 с';
  document.getElementById('stange-btn-start').classList.remove('hidden');
  document.getElementById('stange-btn-stop').classList.add('hidden');
}

function calculateStange(event, silent = false) {
  if (event) event.preventDefault();
  const sec = parseFloat(document.getElementById('stange-sec').value);
  if (isNaN(sec) || sec <= 0) return;

  const lowLim = stangeGender === 'male' ? 40 : 35;
  const highLim = stangeGender === 'male' ? 55 : 50;

  let level = 'Середній рівень', barColor = 'bg-sportBlue', badgeClass = 'bg-sportBlue/15 text-sportBlue', widthPct = 68, statusKey = 'normal';
  let advice = 'Хороша стійкість дихальної системи. Продовжуй регулярні аеробні тренування.';

  if (sec >= highLim) {
    level = 'Високий рівень';
    barColor = 'bg-sportLime';
    badgeClass = 'bg-sportLime/15 text-sportLime';
    widthPct = 100;
    statusKey = 'high';
    advice = 'Відмінний резерв дихальної та серцево-судинної систем!';
  } else if (sec < lowLim) {
    level = 'Низький рівень';
    barColor = 'bg-sportOrange';
    badgeClass = 'bg-sportOrange/15 text-sportOrange';
    widthPct = 35;
    statusKey = 'low';
    advice = 'Додай дихальну гімнастику, прогулянки швидким кроком і поступове кардіо.';
  }

  scState.stange = { sec: Math.round(sec * 10) / 10, gender: stangeGender, level, statusKey };

  document.getElementById('stange-result').classList.remove('hidden');
  document.getElementById('stange-val-text').textContent = `${scState.stange.sec.toFixed(1)} с`;
  const bar = document.getElementById('stange-bar');
  bar.className = `h-full rounded-full transition-all duration-500 ${barColor}`;
  bar.style.width = `${widthPct}%`;
  const lvlEl = document.getElementById('stange-level');
  lvlEl.textContent = level;
  lvlEl.className = `px-2.5 py-1 rounded-lg text-xs font-bold ${badgeClass}`;
  document.getElementById('stange-advice').textContent = advice;

  updateSelfControlSummary();
  if (!silent) showToast('Пробу Штанге оцінено');
}

function setSubjectiveRating(key, val) {
  scState.ratings[key] = val;
  renderSubjectiveRatings();
  updateSelfControlSummary();
}

function renderSubjectiveRatings() {
  ['sleep', 'wellbeing', 'readiness'].forEach(key => {
    const container = document.getElementById('sc-rate-' + key);
    const valEl = document.getElementById('sc-val-' + key);
    if (!container || !valEl) return;
    const current = scState.ratings[key] || 4;
    valEl.textContent = `${current} / 5`;

    container.innerHTML = [1, 2, 3, 4, 5].map(num => `
      <button type="button" onclick="setSubjectiveRating('${key}', ${num})" class="py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
        num === current
          ? 'bg-sportOrange text-white shadow-sm'
          : 'bg-white text-sportDark border border-slate-200 hover:border-sportOrange'
      }">${num}</button>
    `).join('');
  });
}

function getSelfControlReadiness() {
  const ruffier = storageGet(RUFFIER_STORAGE_KEY, null);
  const avgSubj = (scState.ratings.sleep + scState.ratings.wellbeing + scState.ratings.readiness) / 3;

  let riskPoints = 0;
  if (scState.ortho && scState.ortho.statusKey === 'low') riskPoints += 2;
  else if (scState.ortho && scState.ortho.statusKey === 'moderate') riskPoints += 1;

  if (scState.stange && scState.stange.statusKey === 'low') riskPoints += 1;
  if (ruffier && ruffier.score > 15) riskPoints += 2;
  else if (ruffier && ruffier.score > 10) riskPoints += 1;

  if (avgSubj < 2.7) riskPoints += 2;
  else if (avgSubj < 3.7) riskPoints += 1;

  if (riskPoints >= 3) {
    return {
      status: 'Відновлювальний режим / СМГ',
      badgeClass: 'px-3.5 py-1.5 rounded-xl bg-sportRed text-white font-heading font-black text-sm',
      desc: 'Показники свідчать про втому або знижену адаптацію. Сьогодні обирай легку розминку, дихальні вправи, розтяжку або режим СМГ.'
    };
  }
  if (riskPoints >= 1) {
    return {
      status: 'Помірне навантаження',
      badgeClass: 'px-3.5 py-1.5 rounded-xl bg-sportOrange text-white font-heading font-black text-sm',
      desc: 'Допустимі планові заняття без максимальних прискорень і рекордних ваг. Слідкуй за пульсом і питним режимом.'
    };
  }
  return {
    status: 'Звичайний режим',
    badgeClass: 'px-3.5 py-1.5 rounded-xl bg-sportLime text-sportDark font-heading font-black text-sm',
    desc: 'Твої показники в нормі! Ти готовий до повноцінного тренування або складання контрольних нормативів.'
  };
}

function updateSelfControlSummary() {
  const ruffier = storageGet(RUFFIER_STORAGE_KEY, null);
  const hr = storageGet(HR_STORAGE_KEY, null);
  const avgSubj = ((scState.ratings.sleep + scState.ratings.wellbeing + scState.ratings.readiness) / 3).toFixed(1);

  const rufEl = document.getElementById('sc-summary-ruffier');
  const hrEl = document.getElementById('sc-summary-hr');
  const orthoEl = document.getElementById('sc-summary-ortho');
  const stangeEl = document.getElementById('sc-summary-stange');
  const subjEl = document.getElementById('sc-summary-subj');
  if (!rufEl) return;

  rufEl.textContent = ruffier ? `${ruffier.score.toFixed(1)} (${ruffier.level})` : 'Не розраховано';
  hrEl.textContent = hr ? `Макс ${hr.maxHR} (${hr.aerobicRange})` : 'Не розраховано';
  orthoEl.textContent = scState.ortho ? `${scState.ortho.diff > 0 ? '+' : ''}${scState.ortho.diff} уд/хв (${scState.ortho.level})` : 'Не введено';
  stangeEl.textContent = scState.stange ? `${scState.stange.sec.toFixed(1)} с (${scState.stange.level})` : 'Не введено';
  subjEl.textContent = `${avgSubj} / 5 (Сон ${scState.ratings.sleep}, Стан ${scState.ratings.wellbeing}, Гот. ${scState.ratings.readiness})`;

  const readiness = getSelfControlReadiness();
  const badge = document.getElementById('sc-status-badge');
  const desc = document.getElementById('sc-status-desc');
  if (badge) {
    badge.textContent = readiness.status;
    badge.className = readiness.badgeClass;
  }
  if (desc) desc.textContent = readiness.desc;
}

function saveSelfControlCard() {
  scState.name = document.getElementById('sc-student-name').value.trim();
  scState.group = document.getElementById('sc-student-group').value.trim();
  scState.date = document.getElementById('sc-date').value || new Date().toISOString().split('T')[0];
  scState.note = document.getElementById('sc-note').value.trim();

  if (storageSet(SELFCONTROL_STORAGE_KEY, scState)) {
    updateSelfControlSummary();
    showToast('Картку самоконтролю збережено!');
  }
}
function printSelfControlCard() {
  const name = document.getElementById('sc-student-name').value.trim() || 'Не вказано';
  const group = document.getElementById('sc-student-group').value.trim() || 'Не вказано';
  const date = document.getElementById('sc-date').value || new Date().toLocaleDateString('uk-UA');
  const note = document.getElementById('sc-note').value.trim() || 'Без приміток';
  const ruffier = storageGet(RUFFIER_STORAGE_KEY, null);
  const hr = storageGet(HR_STORAGE_KEY, null);
  const readiness = getSelfControlReadiness();

  const html = `
    <div style="border:2px solid #0F172A;border-radius:14px;padding:22px;max-width:700px;margin:0 auto;">
      <p style="font-size:11px;text-transform:uppercase;color:#FF5722;font-weight:800;margin:0 0 4px 0;">СпортХаб - Фізичне виховання коледжу</p>
      <h1 style="font-size:20px;font-weight:900;margin:0 0 12px 0;color:#0F172A;">КАРТКА САМОКОНТРОЛЮ СТУДЕНТА</h1>
      <p style="font-size:13px;margin:0 0 14px 0;"><strong>Студент:</strong> ${escapeText(name)} &nbsp;|&nbsp; <strong>Група:</strong> ${escapeText(group)} &nbsp;|&nbsp; <strong>Дата:</strong> ${escapeText(date)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px;">
        <thead><tr style="background:#F1F5F9;"><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Показник</th><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Результат</th></tr></thead>
        <tbody>
          <tr><td style="padding:8px;border:1px solid #CBD5E1;">Індекс Руф'є</td><td style="padding:8px;border:1px solid #CBD5E1;">${ruffier ? `${ruffier.score.toFixed(1)} (${ruffier.level})` : 'Не розраховано'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #CBD5E1;">Пульсові зони</td><td style="padding:8px;border:1px solid #CBD5E1;">${hr ? `Макс ЧСС: ${hr.maxHR} уд/хв, робоча зона: ${hr.aerobicRange}` : 'Не розраховано'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #CBD5E1;">Ортостатична проба</td><td style="padding:8px;border:1px solid #CBD5E1;">${scState.ortho ? `ЧСС1=${scState.ortho.p1}, ЧСС2=${scState.ortho.p2}, різниця ${scState.ortho.diff} уд/хв (${scState.ortho.level})` : 'Не введено'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #CBD5E1;">Проба Штанге</td><td style="padding:8px;border:1px solid #CBD5E1;">${scState.stange ? `${scState.stange.sec.toFixed(1)} с (${scState.stange.level})` : 'Не введено'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #CBD5E1;">Суб'єктивна оцінка</td><td style="padding:8px;border:1px solid #CBD5E1;">Сон: ${scState.ratings.sleep}/5, Самопочуття: ${scState.ratings.wellbeing}/5, Готовність: ${scState.ratings.readiness}/5</td></tr>
          <tr><td style="padding:8px;border:1px solid #CBD5E1;">Примітка</td><td style="padding:8px;border:1px solid #CBD5E1;">${escapeText(note)}</td></tr>
        </tbody>
      </table>
      <p style="font-size:14px;font-weight:800;margin:0 0 6px 0;">Рекомендований режим занять: ${readiness.status}</p>
      <p style="font-size:12px;color:#475569;margin:0;">${readiness.desc}</p>
    </div>
  `;
  printCleanDocument(html);
}
function copySelfControlSummary() {
  const name = document.getElementById('sc-student-name').value.trim() || 'Студент';
  const group = document.getElementById('sc-student-group').value.trim() || '-';
  const date = document.getElementById('sc-date').value || new Date().toLocaleDateString('uk-UA');
  const ruffier = storageGet(RUFFIER_STORAGE_KEY, null);
  const hr = storageGet(HR_STORAGE_KEY, null);
  const readiness = getSelfControlReadiness();

  const text = [
    `Картка самоконтролю студента (${date})`,
    `Студент: ${name} | Група: ${group}`,
    `Індекс Руф'є: ${ruffier ? `${ruffier.score.toFixed(1)} (${ruffier.level})` : 'не розраховано'}`,
    `Пульс: ${hr ? `Макс ${hr.maxHR} уд/хв (${hr.aerobicRange})` : 'не розраховано'}`,
    `Ортостатична проба: ${scState.ortho ? `${scState.ortho.diff} уд/хв (${scState.ortho.level})` : 'не введено'}`,
    `Проба Штанге: ${scState.stange ? `${scState.stange.sec.toFixed(1)} с (${scState.stange.level})` : 'не введено'}`,
    `Суб'єктивно: Сон ${scState.ratings.sleep}/5, Самопочуття ${scState.ratings.wellbeing}/5, Готовність ${scState.ratings.readiness}/5`,
    `Статус готовності: ${readiness.status}`
  ].join('\n');

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Підсумок картки скопійовано!');
  } catch (e) {
    showToast('Не вдалося скопіювати підсумок');
  }
}
