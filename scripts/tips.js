let studentTips, tipsOfDay;
const tipCategories = [
  { id: 'all', label: 'Усі' },
  { id: 'warmup', label: 'Розминка' },
  { id: 'nutrition', label: 'Харчування' },
  { id: 'recovery', label: 'Відновлення' },
  { id: 'posture', label: 'Постава' },
  { id: 'motivation', label: 'Мотивація' },
  { id: 'smg', label: 'Адаптована активність' }
];
let lastTipOfDayIdx = 0;
const TIPS_FAV_KEY = 'sporthub_tips_fav_v1';
let activeTipCategory = 'all';
let showOnlyFavTips = false;
let favoriteTipIds = [];

function initTips(daily, entries) {
  tipsOfDay = daily.tips;
  studentTips = entries.tips;
  document.getElementById('tip-of-day-title').textContent = tipsOfDay[0].title;
  document.getElementById('tip-of-day-text').textContent = tipsOfDay[0].text;
  favoriteTipIds = storageGet(TIPS_FAV_KEY, []);
  renderTipCategories();
  updateTipsFavButton();
  renderTipsGrid();
}

function generateTipOfDay() {
  let next = Math.floor(Math.random() * tipsOfDay.length);
  if (next === lastTipOfDayIdx) next = (next + 1) % tipsOfDay.length;
  lastTipOfDayIdx = next;
  document.getElementById('tip-of-day-title').textContent = tipsOfDay[next].title;
  document.getElementById('tip-of-day-text').textContent = tipsOfDay[next].text;
}

function selectTipCategory(catId) {
  activeTipCategory = catId;
  renderTipCategories();
  renderTipsGrid();
}

function toggleTipsFavoritesFilter() {
  showOnlyFavTips = !showOnlyFavTips;
  updateTipsFavButton();
  renderTipsGrid();
}

function updateTipsFavButton() {
  const btn = document.getElementById('tips-fav-filter-btn');
  const label = document.getElementById('tips-fav-filter-label');
  const icon = document.getElementById('tips-fav-filter-icon');
  if (!btn) return;
  label.textContent = `Тільки обрані (${favoriteTipIds.length})`;
  btn.classList.toggle('bg-sportOrange', showOnlyFavTips);
  btn.classList.toggle('text-white', showOnlyFavTips);
  btn.classList.toggle('bg-white', !showOnlyFavTips);
  btn.classList.toggle('text-sportDark', !showOnlyFavTips);
  icon.setAttribute('fill', showOnlyFavTips ? 'currentColor' : 'none');
  icon.classList.toggle('text-white', showOnlyFavTips);
  icon.classList.toggle('text-sportOrange', !showOnlyFavTips);
}

function toggleFavoriteTip(tipId) {
  const idx = favoriteTipIds.indexOf(tipId);
  if (idx >= 0) {
    favoriteTipIds.splice(idx, 1);
    showToast('Прибрано з обраного');
  } else {
    favoriteTipIds.push(tipId);
    showToast('Збережено в обране!');
  }
  storageSet(TIPS_FAV_KEY, favoriteTipIds);
  updateTipsFavButton();
  renderTipsGrid();
}

function toggleTipChecklist(tipId) {
  const box = document.getElementById('tip-steps-' + tipId);
  const arrow = document.getElementById('tip-arrow-' + tipId);
  if (!box) return;
  const hidden = box.classList.contains('hidden');
  box.classList.toggle('hidden');
  if (arrow) arrow.style.transform = hidden ? 'rotate(180deg)' : 'rotate(0deg)';
}

function renderTipCategories() {
  const wrap = document.getElementById('tips-categories');
  if (!wrap) return;
  wrap.innerHTML = tipCategories.map(cat => {
    const active = cat.id === activeTipCategory;
    return `
      <button type="button" onclick="selectTipCategory('${cat.id}')" class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
        active ? 'bg-sportDark text-white shadow-sm' : 'bg-white text-sportDark border border-slate-200 hover:border-sportOrange'
      }">${cat.label}</button>
    `;
  }).join('');
}

function renderTipsGrid() {
  const grid = document.getElementById('tips-grid');
  if (!grid) return;
  const filtered = studentTips.filter(t => (activeTipCategory === 'all' || t.category === activeTipCategory) && (!showOnlyFavTips || favoriteTipIds.includes(t.id)));
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500">Порад за обраним фільтром не знайдено.</div>`;
    return;
  }
  grid.innerHTML = filtered.map(tip => {
    const isFav = favoriteTipIds.includes(tip.id);
    return `
      <article class="bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg border border-slate-200/80 transition-all flex flex-col justify-between gap-4">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sportLime/15 text-sportLime">${escapeText(tip.categoryLabel)}</span>
            <button type="button" onclick="toggleFavoriteTip('${tip.id}')" aria-label="Зберегти в обране" class="p-1.5 rounded-lg hover:bg-sportBg">
              <svg class="w-5 h-5 ${isFav ? 'text-sportOrange' : 'text-slate-300 hover:text-sportOrange'}" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            </button>
          </div>
          <h3 class="font-heading font-extrabold text-lg text-sportDark mb-2">${escapeText(tip.title)}</h3>
          <p class="text-sm text-slate-600 leading-relaxed">${escapeText(tip.summary)}</p>
        </div>
        <div>
          <button type="button" onclick="toggleTipChecklist('${tip.id}')" class="w-full py-2.5 px-4 rounded-xl bg-sportBg hover:bg-sportDark hover:text-white text-sportDark font-bold text-xs sm:text-sm flex items-center justify-between transition-all">
            <span>Покроковий чеклист</span>
            <svg id="tip-arrow-${tip.id}" class="w-4 h-4 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <ul id="tip-steps-${tip.id}" class="hidden mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-700">
            ${tip.steps.map(st => `<li class="flex items-start gap-2"><span class="text-sportLime font-black">✓</span><span>${escapeText(st)}</span></li>`).join('')}
          </ul>
        </div>
      </article>
    `;
  }).join('');
}
