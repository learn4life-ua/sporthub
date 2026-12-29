let trackerPlans;

function initTracker(plans) {
  trackerPlans = plans;
  loadTrackerState();
  renderTracker();
}

const TRACKER_STORAGE_KEY = 'sporthub_tracker_v1';
let trackerState = { goal: 'endurance', completed: [false, false, false, false, false] };

function loadTrackerState() {
  const saved = storageGet(TRACKER_STORAGE_KEY, null);
  if (saved && trackerPlans[saved.goal] && Array.isArray(saved.completed)) {
    trackerState = saved;
  }
}

function selectTrackerGoal(goalKey) {
  trackerState.goal = goalKey;
  storageSet(TRACKER_STORAGE_KEY, trackerState);
  renderTracker();
}

function toggleTrackerDay(index) {
  trackerState.completed[index] = !trackerState.completed[index];
  storageSet(TRACKER_STORAGE_KEY, trackerState);
  renderTracker();
}

function resetTrackerProgress() {
  trackerState.completed = [false, false, false, false, false];
  storageSet(TRACKER_STORAGE_KEY, trackerState);
  renderTracker();
  showToast('Прогрес тижня скинуто');
}

function renderTracker() {
  document.querySelectorAll('.goal-btn').forEach(btn => {
    const active = btn.getAttribute('data-goal') === trackerState.goal;
    btn.classList.toggle('bg-sportOrange', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('bg-white', !active);
    btn.classList.toggle('text-sportDark', !active);
    btn.classList.toggle('border', !active);
    btn.classList.toggle('border-slate-200', !active);
  });

  const plan = trackerPlans[trackerState.goal];
  document.getElementById('tracker-days-list').innerHTML = plan.map((item, idx) => {
    const done = trackerState.completed[idx];
    return `
      <label class="flex items-center justify-between gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
        done ? 'bg-sportLime/10 border-sportLime' : 'bg-sportBg/70 border-slate-200 hover:border-sportOrange/50'
      }">
        <div class="flex items-center gap-3.5">
          <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleTrackerDay(${idx})" class="w-5 h-5 rounded accent-sportLime cursor-pointer shrink-0" />
          <div>
            <div class="font-heading font-extrabold text-sm text-sportDark ${done ? 'line-through opacity-75' : ''}">${escapeText(item.day)}</div>
            <p class="text-xs sm:text-sm text-slate-600 mt-0.5">${escapeText(item.task)}</p>
          </div>
        </div>
        <span class="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-lg ${done ? 'bg-sportLime text-sportDark' : 'bg-white text-slate-600 border border-slate-200'}">${escapeText(item.time)}</span>
      </label>
    `;
  }).join('');

  const doneCount = trackerState.completed.filter(Boolean).length;
  const pct = Math.round((doneCount / 5) * 100);
  document.getElementById('tracker-percent').textContent = `${pct}% (${doneCount}/5)`;
  document.getElementById('tracker-progress-bar').style.width = `${pct}%`;

  updateBadgeState('badge-first', doneCount >= 1);
  updateBadgeState('badge-half', doneCount >= 3);
  updateBadgeState('badge-champ', doneCount === 5);
}

function updateBadgeState(id, unlocked) {
  const el = document.getElementById(id);
  if (!el) return;
  const iconBox = el.querySelector('div');
  const iconSvg = el.querySelector('svg');
  el.classList.toggle('opacity-55', !unlocked);
  el.classList.toggle('opacity-100', unlocked);
  el.classList.toggle('bg-sportLime/15', unlocked);
  el.classList.toggle('border-sportLime', unlocked);
  iconBox.classList.toggle('bg-sportLime', unlocked);
  iconBox.classList.toggle('bg-slate-200', !unlocked);
  iconSvg.classList.toggle('text-sportDark', unlocked);
  iconSvg.classList.toggle('text-slate-500', !unlocked);
}
