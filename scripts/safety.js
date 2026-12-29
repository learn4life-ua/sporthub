let safetyLocations, firstAidProtocols, safetyQuestions;
const SAFETY_CHECK_KEY = 'sporthub_safety_checks_v2';
// Результати самоперевірки не записуються до сховища браузера.
let activeSafetyLocId = 'gym';
let safetyCheckedMap = {}; // { "gym_0": true, ... }
let safetyQIdx = 0;
let safetyQScore = 0;
let safetyQAnswered = false;
let savedSafetyCert = null;

function initSafety(rules, firstAid, test) {
  safetyLocations = rules.locations;
  activeSafetyLocId = safetyLocations[0].id;
  firstAidProtocols = firstAid.protocols;
  safetyQuestions = test.questions;
  safetyCheckedMap = storageGet(SAFETY_CHECK_KEY, {});
  // Не відновлюємо попередню картку з персональними даними й застарілим статусом.
  try { localStorage.removeItem('sporthub_safety_cert_v1'); } catch (e) {}
  savedSafetyCert = null;
  renderSafetyLocations();
  renderSafetyRules();
  renderFirstAidCards();

  renderSafetyQuestion();
}

function renderSafetyLocations() {
  const bar = document.getElementById('safety-locations-bar');
  if (!bar) return;
  bar.innerHTML = safetyLocations.map(loc => {
    const active = loc.id === activeSafetyLocId;
    return `
      <button type="button" onclick="selectSafetyLocation('${loc.id}')" class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
        active ? 'bg-sportDark text-white shadow-sm' : 'bg-sportBg text-sportDark hover:bg-slate-200'
      }">
        ${escapeText(loc.name)}
      </button>
    `;
  }).join('');
}

function selectSafetyLocation(locId) {
  activeSafetyLocId = locId;
  renderSafetyLocations();
  renderSafetyRules();
}

function toggleSafetyRule(key) {
  safetyCheckedMap[key] = !safetyCheckedMap[key];
  storageSet(SAFETY_CHECK_KEY, safetyCheckedMap);
  renderSafetyRules();
}

function resetSafetyChecklist() {
  safetyCheckedMap = {};
  storageSet(SAFETY_CHECK_KEY, safetyCheckedMap);
  renderSafetyRules();
  showToast('Позначки ознайомлення скинуто');
}

function renderSafetyRules() {
  const loc = safetyLocations.find(l => l.id === activeSafetyLocId);
  const list = document.getElementById('safety-rules-list');
  if (!loc || !list) return;

  list.innerHTML = loc.rules.map((rule, idx) => {
    const key = `${loc.id}_${idx}`;
    const checked = Boolean(safetyCheckedMap[key]);
    return `
      <label class="flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
        checked ? 'bg-sportLime/10 border-sportLime' : 'bg-sportBg/70 border-slate-200 hover:border-sportOrange/50'
      }">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleSafetyRule('${key}')" class="w-5 h-5 mt-0.5 rounded accent-sportLime cursor-pointer shrink-0" />
        <span class="text-xs sm:text-sm font-medium ${checked ? 'text-sportDark line-through opacity-80' : 'text-sportDark'}">${escapeText(rule)}</span>
      </label>
    `;
  }).join('');

  // Overall progress across all 4 locations
  const totalRules = safetyLocations.reduce((sum, l) => sum + l.rules.length, 0);
  const doneRules = safetyLocations.reduce((sum, l) => {
    return sum + l.rules.filter((_, i) => safetyCheckedMap[`${l.id}_${i}`]).length;
  }, 0);
  const pct = totalRules > 0 ? Math.round((doneRules / totalRules) * 100) : 0;
  document.getElementById('safety-progress-text').textContent = `${pct}% ознайомлено (${doneRules}/${totalRules})`;
  document.getElementById('safety-progress-bar').style.width = `${pct}%`;
}

function renderFirstAidCards() {
  const grid = document.getElementById('first-aid-grid');
  if (!grid) return;
  grid.innerHTML = firstAidProtocols.map(p => `
    <article class="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 hover:border-sportOrange/50 transition-all flex flex-col justify-between gap-3">
      <div>
        <span class="inline-block text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-sportOrange/15 text-sportOrange mb-2">${escapeText(p.tag)}</span>
        <h4 class="font-heading font-extrabold text-base sm:text-lg text-sportDark leading-snug">${escapeText(p.title)}</h4>
      </div>
      <div>
        <button type="button" onclick="toggleFirstAid('${p.id}')" class="w-full py-2.5 px-4 rounded-xl bg-sportBg hover:bg-sportDark hover:text-white text-sportDark font-bold text-xs sm:text-sm flex items-center justify-between transition-all">
          <span>Відкрити алгоритм дій</span>
          <svg id="fa-arrow-${p.id}" class="w-4 h-4 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        <div id="fa-body-${p.id}" class="hidden mt-3 pt-3 border-t border-slate-100 space-y-3 text-xs sm:text-sm">
          <div class="p-3 rounded-xl bg-sportLime/10 border border-sportLime/30 space-y-1.5">
            <div class="font-heading font-extrabold text-sportLime">Що робити крок за кроком:</div>
            <ul class="list-disc pl-4 space-y-1 text-sportDark">
              ${p.doSteps.map(s => `<li>${escapeText(s)}</li>`).join('')}
            </ul>
          </div>
          <div class="p-3 rounded-xl bg-sportRed/10 border border-sportRed/30 space-y-1.5">
            <div class="font-heading font-extrabold text-sportRed">Чого робити НЕ МОЖНА:</div>
            <ul class="list-disc pl-4 space-y-1 text-sportDark">
              ${p.dontSteps.map(s => `<li>${escapeText(s)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </article>
  `).join('');
}

function toggleFirstAid(id) {
  const body = document.getElementById('fa-body-' + id);
  const arrow = document.getElementById('fa-arrow-' + id);
  if (!body) return;
  const hidden = body.classList.contains('hidden');
  body.classList.toggle('hidden');
  if (arrow) arrow.style.transform = hidden ? 'rotate(180deg)' : 'rotate(0deg)';
}

function renderSafetyQuestion() {
  const item = safetyQuestions[safetyQIdx];
  safetyQAnswered = false;

  document.getElementById('safety-test-active').classList.remove('hidden');
  document.getElementById('safety-test-result').classList.add('hidden');
  document.getElementById('safety-q-progress').textContent = `Запитання ${safetyQIdx + 1} з ${safetyQuestions.length}`;
  document.getElementById('safety-q-score').textContent = `Правильних: ${safetyQScore}`;
  document.getElementById('safety-q-bar').style.width = `${((safetyQIdx + 1) / safetyQuestions.length) * 100}%`;
  document.getElementById('safety-q-text').textContent = item.q;
  document.getElementById('safety-q-feedback').classList.add('hidden');
  document.getElementById('safety-q-next-btn').classList.add('hidden');

  document.getElementById('safety-q-options').innerHTML = item.options.map((opt, idx) => `
    <button type="button" onclick="selectSafetyOption(${idx})" class="safety-opt-btn w-full text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-sportOrange bg-white font-semibold text-sm text-sportDark transition-all flex items-center gap-3">
      <span class="w-7 h-7 rounded-xl bg-sportBg text-sportDark font-heading font-extrabold text-xs flex items-center justify-center shrink-0">${idx + 1}</span>
      <span>${escapeText(opt)}</span>
    </button>
  `).join('');
}

function selectSafetyOption(selectedIdx) {
  if (safetyQAnswered) return;
  safetyQAnswered = true;
  const item = safetyQuestions[safetyQIdx];
  const isCorrect = selectedIdx === (item.answer - 1);
  if (isCorrect) safetyQScore++;

  document.getElementById('safety-q-score').textContent = `Правильних: ${safetyQScore}`;
  document.querySelectorAll('.safety-opt-btn').forEach((btn, idx) => {
    btn.disabled = true;
    btn.classList.remove('hover:border-sportOrange');
    if (idx === (item.answer - 1)) {
      btn.classList.add('border-sportLime', 'bg-sportLime/15');
    } else if (idx === selectedIdx && !isCorrect) {
      btn.classList.add('border-sportRed', 'bg-sportRed/10');
    } else {
      btn.classList.add('opacity-60');
    }
  });

  const fb = document.getElementById('safety-q-feedback');
  const fbTitle = document.getElementById('safety-q-feedback-title');
  const fbText = document.getElementById('safety-q-feedback-text');
  fb.classList.remove('hidden', 'bg-sportLime/15', 'border-sportLime', 'bg-sportRed/10', 'border-sportRed');
  if (isCorrect) {
    fb.classList.add('bg-sportLime/15', 'border-sportLime');
    fbTitle.textContent = 'Правильно!';
    fbTitle.className = 'font-heading font-extrabold mb-1 text-sportLime';
  } else {
    fb.classList.add('bg-sportRed/10', 'border-sportRed');
    fbTitle.textContent = 'Помилка';
    fbTitle.className = 'font-heading font-extrabold mb-1 text-sportRed';
  }
  fbText.textContent = item.explanation;

  const nextBtn = document.getElementById('safety-q-next-btn');
  nextBtn.textContent = safetyQIdx === safetyQuestions.length - 1 ? 'Завершити тест' : 'Наступне запитання';
  nextBtn.classList.remove('hidden');
}

function nextSafetyQuestion() {
  if (safetyQIdx < safetyQuestions.length - 1) {
    safetyQIdx++;
    renderSafetyQuestion();
  } else {
    finishSafetyTest();
  }
}

function finishSafetyTest() {
  document.getElementById('safety-test-active').classList.add('hidden');
  document.getElementById('safety-test-result').classList.remove('hidden');

  const passed = safetyQScore >= 4;
  const banner = document.getElementById('safety-result-banner');
  const title = document.getElementById('safety-result-title');
  const desc = document.getElementById('safety-result-desc');

  banner.className = passed
    ? 'rounded-2xl p-5 border text-center space-y-2 bg-sportLime/15 border-sportLime text-sportDark'
    : 'rounded-2xl p-5 border text-center space-y-2 bg-sportOrange/15 border-sportOrange text-sportDark';

  title.textContent = passed
    ? `Тест успішно складено! (${safetyQScore} з ${safetyQuestions.length})`
    : `Потрібно повторити правила (${safetyQScore} з ${safetyQuestions.length})`;
  desc.textContent = passed
    ? 'За бажанням сформуй довідковий лист самоперевірки (не офіційний інструктаж).'
    : 'Ще раз ознайомся з правилами та спробуй повторити тест. Лист доступний за 4 правильних відповідей із 5.';

  document.getElementById('safety-cert-form').classList.toggle('hidden', !passed);
  document.getElementById('safety-cert-card').classList.add('hidden');
  document.getElementById('safety-retry-wrap').classList.toggle('hidden', passed);
}

function generateSafetyCertificate(event) {
  event.preventDefault();
  const name = document.getElementById('safety-student-name').value.trim();
  const group = document.getElementById('safety-student-group').value.trim();
  if (safetyQScore < 4) return;

  savedSafetyCert = {
    name: name || 'Не зазначено',
    group: group || 'Не зазначено',
    score: `${safetyQScore} / ${safetyQuestions.length}`,
    date: new Date().toLocaleDateString('uk-UA')
  };
  showSavedSafetyCertificate(savedSafetyCert);
  showToast('Лист самоперевірки сформовано!');
}

function showSavedSafetyCertificate(cert) {
  document.getElementById('safety-test-active').classList.add('hidden');
  document.getElementById('safety-test-result').classList.remove('hidden');
  document.getElementById('safety-result-banner').classList.add('hidden');
  document.getElementById('safety-cert-form').classList.add('hidden');
  document.getElementById('safety-retry-wrap').classList.add('hidden');
  document.getElementById('safety-cert-card').classList.remove('hidden');
  document.getElementById('safety-cert-status-badge').classList.remove('hidden');

  document.getElementById('cert-name').textContent = cert.name;
  document.getElementById('cert-group').textContent = cert.group;
  document.getElementById('cert-score').textContent = cert.score;
  document.getElementById('cert-date').textContent = cert.date;
}

function restartSafetyTest() {
  savedSafetyCert = null;
  safetyQIdx = 0;
  safetyQScore = 0;
  document.getElementById('safety-student-name').value = '';
  document.getElementById('safety-student-group').value = '';
  document.getElementById('safety-cert-status-badge').classList.add('hidden');
  document.getElementById('safety-cert-card').classList.add('hidden');
  document.getElementById('safety-result-banner').classList.remove('hidden');
  renderSafetyQuestion();
}

function printSafetyCertificate() {
  if (!savedSafetyCert) return;
  const html = `
    <div style="border:2px solid #0F172A;border-radius:16px;padding:24px;max-width:680px;margin:0 auto;">
      <p style="font-size:12px;text-transform:uppercase;color:#22C55E;font-weight:800;margin:0 0 6px 0;">СпортХаб - Фізичне виховання коледжу</p>
      <h1 style="font-size:22px;font-weight:900;margin:0 0 16px 0;color:#0F172A;">ЛИСТ САМОПЕРЕВІРКИ ЗНАНЬ З БЕЗПЕКИ</h1>
      <p style="font-size:14px;line-height:1.6;">Учасник: <strong>${escapeText(savedSafetyCert.name)}</strong> (група: <strong>${escapeText(savedSafetyCert.group)}</strong>). Результат навчального тесту із загальних правил безпеки та домедичної допомоги.</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:14px;">
        <tr><td style="padding:8px;border:1px solid #CBD5E1;"><strong>Результат тесту:</strong></td><td style="padding:8px;border:1px solid #CBD5E1;">${escapeText(savedSafetyCert.score)}</td></tr>
        <tr><td style="padding:8px;border:1px solid #CBD5E1;"><strong>Дата самоперевірки:</strong></td><td style="padding:8px;border:1px solid #CBD5E1;">${escapeText(savedSafetyCert.date)}</td></tr>
      </table>
      <p style="font-size:12px;color:#64748B;margin-top:20px;">Лист створено в інтерактивному просторі «СпортХаб» для особистої самоперевірки. Він не підтверджує проходження офіційного інструктажу, професійну підготовку або допуск до фізичних занять.</p>
    </div>
  `;
  printCleanDocument(html);
}
