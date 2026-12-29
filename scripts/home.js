let dailyChallenges, sportsSections;

function initHome(challenges, sections) {
  dailyChallenges = challenges.challenges;
  sportsSections = sections.sections;
  const categories = new Set(sportsSections.map(section => section.category));
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.hidden = btn.dataset.filter !== 'all' && !categories.has(btn.dataset.filter);
  });
  document.getElementById('challenge-title').textContent = dailyChallenges[0].title;
  document.getElementById('challenge-desc').textContent = dailyChallenges[0].desc;
  renderSections();
}

let lastChallengeIdx = 0;

function generateChallenge() {
  let nextIdx = Math.floor(Math.random() * dailyChallenges.length);
  if (nextIdx === lastChallengeIdx) nextIdx = (nextIdx + 1) % dailyChallenges.length;
  lastChallengeIdx = nextIdx;
  document.getElementById('challenge-title').textContent = dailyChallenges[nextIdx].title;
  document.getElementById('challenge-desc').textContent = dailyChallenges[nextIdx].desc;
}
let currentSectionFilter = 'all';

function renderSections() {
  const grid = document.getElementById('sections-grid');
  if (!grid) return;
  const filtered = currentSectionFilter === 'all'
    ? sportsSections
    : sportsSections.filter(s => s.category === currentSectionFilter);

  grid.innerHTML = filtered.map(sec => `
    <article class="bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg border border-slate-200/80 hover:border-sportOrange/40 transition-all flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sportBlue/15 text-sportBlue">${escapeText(sec.categoryLabel)}</span>
          <span class="w-2.5 h-2.5 rounded-full bg-sportOrange"></span>
        </div>
        <h3 class="font-heading font-extrabold text-xl text-sportDark mb-2">${escapeText(sec.name)}</h3>
        <p class="text-sm text-slate-600 leading-relaxed mb-4">${escapeText(sec.short)}</p>
      </div>
      <div>
        <button type="button" onclick="toggleSectionDetails('${sec.id}')" class="w-full py-2.5 px-4 rounded-xl bg-sportBg hover:bg-sportOrange hover:text-white text-sportDark font-bold text-xs sm:text-sm flex items-center justify-between transition-all">
          <span>Детальніше про секцію</span>
          <svg id="chevron-${sec.id}" class="w-4 h-4 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        <div id="details-${sec.id}" class="hidden mt-3 pt-3 border-t border-slate-100 space-y-2.5 text-xs sm:text-sm">
          ${sec.leader ? `<div><span class="font-extrabold text-sportDark">Керівник:</span><p class="text-slate-600 mt-0.5">${escapeText(sec.leader)}</p></div>` : ''}
          <div><span class="font-extrabold text-sportBlue">Розклад занять:</span><p class="text-slate-600 mt-0.5">${escapeText(sec.schedule)}</p></div>
          <div><span class="font-extrabold text-sportDark">Що розвиває:</span><p class="text-slate-600 mt-0.5">${escapeText(sec.develops)}</p></div>
          ${sec.join ? `<div><span class="font-extrabold text-sportDark">Як долучитися:</span><p class="text-slate-600 mt-0.5">${escapeText(sec.join)}</p></div>` : ''}
          <div><span class="font-extrabold text-sportLime">Що взяти:</span><p class="text-slate-600 mt-0.5">${escapeText(sec.gear)}</p></div>
        </div>
      </div>
    </article>
  `).join('');
}

function filterSections(category) {
  currentSectionFilter = category;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    const active = btn.getAttribute('data-filter') === category;
    btn.classList.toggle('bg-sportDark', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('bg-white', !active);
    btn.classList.toggle('text-sportDark', !active);
    btn.classList.toggle('border', !active);
    btn.classList.toggle('border-slate-200', !active);
  });
  renderSections();
}

function toggleSectionDetails(id) {
  const box = document.getElementById('details-' + id);
  const chevron = document.getElementById('chevron-' + id);
  if (!box) return;
  const isHidden = box.classList.contains('hidden');
  box.classList.toggle('hidden');
  if (chevron) chevron.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
}
