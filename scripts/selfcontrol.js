// Лише навчальні обчислення і добровільні спостереження. Старі записи не читаємо.
const legacySelfControlKeys = ['sporthub_ruffier_last_v1','sporthub_hr_last_v1','sporthub_selfcontrol_v1'];
const ratingLabels = {sleep:'Сон', wellbeing:'Самопочуття', readiness:'Бажання рухатися'};

function emptySelfControl() {
  return {ortho:null, stange:null, ratings:{sleep:null,wellbeing:null,readiness:null}};
}
let scState = emptySelfControl();

function initSelfControl() {
  scState = emptySelfControl();
  // Підсумок відповідає поточним числам, навіть якщо поле змінено після розрахунку.
  [['p1',calculateRuffier],['p2',calculateRuffier],['p3',calculateRuffier],['age-input',calculateHRZones],['ortho-p1',calculateOrtho],['ortho-p2',calculateOrtho],['stange-sec',calculateStange]].forEach(([id,fn])=>document.getElementById(id).addEventListener('input',()=>fn()));
  renderSubjectiveRatings();
  updateSelfControlSummary();
}

function fillOrthoExample() {
  document.getElementById('ortho-p1').value = 64;
  document.getElementById('ortho-p2').value = 75;
  calculateOrtho();
}
function calculateOrtho(event) {
  if (event) event.preventDefault();
  const p1 = readExampleNumber('ortho-p1',1,300,true), p2 = readExampleNumber('ortho-p2',1,300,true);
  const panel = document.getElementById('ortho-result');
  if (p1 === null || p2 === null) {
    scState.ortho = null;
    panel.classList.add('hidden');
  } else {
    scState.ortho = {p1,p2,diff:p2-p1};
    document.getElementById('ortho-diff').textContent = signedExample(p2-p1) + ' уд/хв';
    panel.classList.remove('hidden');
  }
  updateSelfControlSummary();
}
function signedExample(value) {
  return (value > 0 ? '+' : '') + value;
}

function fillStangeExample() {
  document.getElementById('stange-sec').value = '48.5';
  calculateStange();
}
function calculateStange(event) {
  if (event) event.preventDefault();
  const sec = readExampleNumber('stange-sec',0.1,300);
  const panel = document.getElementById('stange-result');
  if (sec === null || Math.abs(sec * 10 - Math.round(sec * 10)) > 0.000001) {
    scState.stange = null;
    panel.classList.add('hidden');
  } else {
    // Це перетворення одиниць часу, без оцінки тривалості затримки.
    const tenths = Math.round(sec * 10);
    scState.stange = {sec:tenths/10};
    document.getElementById('stange-val-text').textContent = Math.floor(tenths / 600) + ' хв ' + formatExample((tenths % 600) / 10,1) + ' с';
    panel.classList.remove('hidden');
  }
  updateSelfControlSummary();
}

function setSubjectiveRating(key,val) {
  if (!Object.hasOwn(ratingLabels,key) || !Number.isInteger(val) || val < 1 || val > 5) return;
  scState.ratings[key] = scState.ratings[key] === val ? null : val;
  renderSubjectiveRatings();
  updateSelfControlSummary();
  document.getElementById('sc-rating-' + key + '-' + val)?.focus();
}
function renderSubjectiveRatings() {
  for (const key of Object.keys(ratingLabels)) {
    const container = document.getElementById('sc-rate-' + key);
    const valEl = document.getElementById('sc-val-' + key);
    if (!container || !valEl) continue;
    const current = scState.ratings[key];
    valEl.textContent = current === null ? 'Не обрано' : current + ' / 5';
    container.innerHTML = [1,2,3,4,5].map(num => '<button type="button" id="sc-rating-' + key + '-' + num + '" aria-pressed="' + (num === current) + '" aria-label="' + ratingLabels[key] + ': ' + num + ' з 5" onclick="setSubjectiveRating(\'' + key + '\',' + num + ')" class="py-2 rounded-xl font-heading font-extrabold text-xs transition-all ' + (num === current ? 'bg-sportOrange text-white shadow-sm' : 'bg-white text-sportDark border border-slate-200 hover:border-sportOrange') + '">' + num + '</button>').join('');
  }
}

function observationsText() {
  return Object.keys(ratingLabels).filter(key => scState.ratings[key] !== null).map(key => ratingLabels[key] + ': ' + scState.ratings[key] + '/5').join('; ') || 'Не обрано';
}
function getSelfControlRows() {
  return [
    ['Індекс Руф\'є (умовний приклад)', ruffierExample ? 'P1=' + ruffierExample.p1 + ', P2=' + ruffierExample.p2 + ', P3=' + ruffierExample.p3 + '; результат: ' + formatExample(ruffierExample.score,1) : 'Не розраховано'],
    ['ЧСС дорослого (умовний приклад)', hrExample ? 'Вік ' + hrExample.age + ' р.; орієнтовна максимальна ЧСС за формулою: ' + hrExample.maxHR + ' уд/хв' : 'Не розраховано'],
    ['Ортостатична проба (умовний приклад)', scState.ortho ? 'ЧСС1=' + scState.ortho.p1 + ', ЧСС2=' + scState.ortho.p2 + '; різниця: ' + signedExample(scState.ortho.diff) + ' уд/хв' : 'Не введено'],
    ['Проба Штанге (умовний приклад)', scState.stange ? formatExample(scState.stange.sec,1) + ' с' : 'Не введено'],
    ['Власні спостереження (необов\'язково)', observationsText()],
    ['Примітка',document.getElementById('sc-note').value.trim() || 'Без примітки']
  ];
}

function updateSelfControlSummary() {
  const summaries = {
    ruffier:ruffierExample ? formatExample(ruffierExample.score,1) : 'Не розраховано',
    hr:hrExample ? hrExample.maxHR + ' уд/хв' : 'Не розраховано',
    ortho:scState.ortho ? signedExample(scState.ortho.diff) + ' уд/хв' : 'Не введено',
    stange:scState.stange ? formatExample(scState.stange.sec,1) + ' с' : 'Не введено',
    subj:observationsText()
  };
  for (const [key,text] of Object.entries(summaries)) {
    const el = document.getElementById('sc-summary-' + key);
    if (el) el.textContent = text;
  }
}

function resetSelfControlCard() {
  scState = emptySelfControl();
  ruffierExample = null;
  hrExample = null;
  ['p1','p2','p3','age-input','ortho-p1','ortho-p2','stange-sec','sc-note','sc-date'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  calculateRuffier();
  calculateHRZones();
  calculateOrtho();
  calculateStange();
  renderSubjectiveRatings();
  updateSelfControlSummary();
  const printArea = document.getElementById('print-area');
  if (printArea) printArea.replaceChildren();
  showToast('Дані картки очищено');
}

function clearLegacySelfControl() {
  try {
    legacySelfControlKeys.forEach(key => localStorage.removeItem(key));
    showToast('Старі записи калькуляторів та картки видалено з цього браузера');
  } catch {
    showToast('Не вдалося очистити старі записи. Перевір налаштування браузера.');
  }
}

const scDisclaimer = 'Навчальні обчислення, а не медичний висновок. Картка не встановлює діагноз, режим навантаження, медичну групу або допуск до занять.';
function printSelfControlCard() {
  const date = document.getElementById('sc-date').value || 'Не вказано';
  const rows = getSelfControlRows();
  const html = '<div style="border:2px solid #0F172A;border-radius:14px;padding:22px;max-width:700px;margin:0 auto;"><p style="font-size:11px;text-transform:uppercase;color:#162F48;font-weight:800;">СпортХаб - Фізичне виховання коледжу</p><h1 style="font-size:20px;font-weight:900;margin:0 0 12px 0;color:#0F172A;">Картка навчальних прикладів і самоспостереження</h1><p style="font-size:13px;margin:0 0 14px 0;">Дата: ' + escapeText(date) + '</p><table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px;"><thead><tr style="background:#F1F5F9;"><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Показник</th><th style="padding:8px;border:1px solid #CBD5E1;text-align:left;">Результат</th></tr></thead><tbody>' + rows.map(([label,value])=>'<tr><td style="padding:8px;border:1px solid #CBD5E1;">'+escapeText(label)+'</td><td style="padding:8px;border:1px solid #CBD5E1;overflow-wrap:anywhere;">'+escapeText(value)+'</td></tr>').join('') + '</tbody></table><p style="font-size:12px;color:#475569;">' + escapeText(scDisclaimer) + '</p></div>';
  printCleanDocument(html);
}

async function copySelfControlSummary() {
  const date = document.getElementById('sc-date').value || 'Не вказано';
  const text = ['Картка навчальних прикладів і самоспостереження', 'Дата: ' + date, ...getSelfControlRows().map(([label,value])=>label + ': ' + value), scDisclaimer].join('\n');
  const prior = document.activeElement;
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      let ok = false;
      try {ok = document.execCommand('copy');} finally {ta.remove();}
      if (!ok) throw new Error('Не вдалося копіювати');
    }
    showToast('Підсумок скопійовано');
  } catch { showToast('Не вдалося скопіювати підсумок'); }
  finally { prior?.focus(); }
}
