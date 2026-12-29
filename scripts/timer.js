let timerPresets;

function initTimer(presets) {
  timerPresets = presets;
  for (const button of document.querySelectorAll('[data-preset]')) {
    const preset = timerPresets[button.dataset.preset];
    const [title, interval] = button.querySelectorAll('span');
    title.textContent = preset.title;
    interval.textContent = `${preset.work}/${preset.rest} с`;
    button.querySelector('p').textContent = preset.description;
  }
  resetTimer();
  // Не залишаємо активний звуковий відлік у прихованому розділі.
  const panel = document.getElementById('tab-timer');
  new MutationObserver(() => { if (timerRunning && !panel.classList.contains('active')) pauseTimer(); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden && timerRunning) pauseTimer(); });
}

const RING_CIRCUMFERENCE = 2 * Math.PI * 96;
let activePresetKey = 'warmup';
let timerInterval = null;
let timerRunning = false;
let timerPhase = 'ready';
let currentExIndex = 0;
let secondsLeft = 30;
let totalPhaseSeconds = 30;
let soundEnabled = true;
let audioCtx = null;

function playBeep(freq = 660, duration = 0.12) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function toggleTimerSound() {
  soundEnabled = !soundEnabled;
  document.getElementById('sound-label').textContent = soundEnabled ? 'Звук: Увімкнено' : 'Звук: Вимкнено';
  if (soundEnabled) playBeep(700, 0.1);
}

function clearTimerInterval() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
}

function selectTimerPreset(key) {
  clearTimerInterval();
  activePresetKey = key;
  document.querySelectorAll('.preset-btn').forEach(btn => {
    const isSelected = btn.getAttribute('data-preset') === key;
    btn.classList.toggle('border-sportOrange', isSelected);
    btn.classList.toggle('border-transparent', !isSelected);
  });
  resetTimer();
}

function resetTimer() {
  clearTimerInterval();
  const preset = timerPresets[activePresetKey];
  currentExIndex = 0;
  timerPhase = 'ready';
  secondsLeft = preset.work;
  totalPhaseSeconds = preset.work;
  updateTimerUI();
}

function startTimer() {
  const preset = timerPresets[activePresetKey];
  if (timerPhase === 'done') resetTimer();
  if (timerPhase === 'ready') {
    timerPhase = 'work';
    secondsLeft = preset.work;
    totalPhaseSeconds = preset.work;
    playBeep(880, 0.15);
  }
  if (timerRunning) return;
  timerRunning = true;
  updateTimerUI();

  timerInterval = setInterval(() => {
    secondsLeft--;
    if (secondsLeft > 0 && secondsLeft <= 3) playBeep(520, 0.08);
    if (secondsLeft <= 0) handlePhaseTransition();
    else updateTimerUI();
  }, 1000);
}

function pauseTimer() {
  clearTimerInterval();
  updateTimerUI();
}

function handlePhaseTransition() {
  const preset = timerPresets[activePresetKey];
  if (timerPhase === 'work') {
    if (currentExIndex < preset.exercises.length - 1) {
      timerPhase = 'rest';
      secondsLeft = preset.rest;
      totalPhaseSeconds = preset.rest;
      playBeep(440, 0.18);
    } else {
      clearTimerInterval();
      timerPhase = 'done';
      secondsLeft = 0;
      playBeep(980, 0.25);
      showToast('Запланований відлік завершився');
    }
  } else if (timerPhase === 'rest') {
    currentExIndex++;
    timerPhase = 'work';
    secondsLeft = preset.work;
    totalPhaseSeconds = preset.work;
    playBeep(880, 0.18);
  }
  updateTimerUI();
}

function nextTimerExercise() {
  const preset = timerPresets[activePresetKey];
  if (currentExIndex < preset.exercises.length - 1) {
    currentExIndex++;
    timerPhase = timerRunning ? 'work' : 'ready';
    secondsLeft = preset.work;
    totalPhaseSeconds = preset.work;
    playBeep(760, 0.1);
  } else {
    clearTimerInterval();
    timerPhase = 'done';
    secondsLeft = 0;
    playBeep(980, 0.2);
  }
  updateTimerUI();
}

function updateTimerUI() {
  const preset = timerPresets[activePresetKey];
  const ex = preset.exercises[currentExIndex];
  const digitsEl = document.getElementById('timer-digits');
  if (!digitsEl) return;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  digitsEl.textContent = `${mins}:${secs}`;
  document.getElementById('timer-step-counter').textContent = `Вправа ${currentExIndex + 1} з ${preset.exercises.length}`;

  const badgeEl = document.getElementById('timer-phase-badge');
  const ringEl = document.getElementById('timer-ring');
  const nameEl = document.getElementById('timer-exercise-name');
  const tipEl = document.getElementById('timer-exercise-tip');

  if (timerPhase === 'work') {
    badgeEl.textContent = 'Робота';
    badgeEl.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-sportOrange text-white';
    ringEl.setAttribute('stroke', '#FF5722');
    nameEl.textContent = ex.name;
    tipEl.textContent = ex.tip;
  } else if (timerPhase === 'rest') {
    badgeEl.textContent = 'Відпочинок';
    badgeEl.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-sportLime text-sportDark';
    ringEl.setAttribute('stroke', '#22C55E');
    const nextEx = preset.exercises[currentExIndex + 1];
    nameEl.textContent = 'Перепочинок';
    tipEl.textContent = nextEx ? `Наступна вправа: ${nextEx.name}. Віднови дихання.` : 'Віднови дихання.';
  } else if (timerPhase === 'done') {
    badgeEl.textContent = 'Готово';
    badgeEl.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-sportBlue text-white';
    ringEl.setAttribute('stroke', '#0EA5E9');
    nameEl.textContent = 'Відлік завершено';
    tipEl.textContent = 'Відлік завершено або етапи пропущено. Він не вимірює фактично виконані вправи. Відпочинь у зручному положенні.';
  } else {
    badgeEl.textContent = 'Відлік не запущено';
    badgeEl.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-sportOrange/20 text-sportOrange border border-sportOrange/40';
    ringEl.setAttribute('stroke', '#FF5722');
    nameEl.textContent = ex.name;
    tipEl.textContent = ex.tip;
  }

  const ratio = totalPhaseSeconds > 0 ? secondsLeft / totalPhaseSeconds : 0;
  ringEl.style.strokeDashoffset = timerPhase === 'done' ? RING_CIRCUMFERENCE : RING_CIRCUMFERENCE * (1 - ratio);

  const btnStart = document.getElementById('btn-timer-start');
  const btnPause = document.getElementById('btn-timer-pause');
  btnStart.classList.toggle('hidden', timerRunning);
  btnPause.classList.toggle('hidden', !timerRunning);
  if (!timerRunning) btnStart.textContent = timerPhase === 'done' ? 'Почати знову' : 'Старт';

  document.getElementById('timer-queue-list').innerHTML = preset.exercises.map((item, idx) => {
    const isCurrent = idx === currentExIndex && timerPhase !== 'done';
    const isPast = idx < currentExIndex || timerPhase === 'done';
    return `
      <li class="p-3 rounded-2xl border flex items-center justify-between gap-3 ${
        isCurrent ? 'border-sportOrange bg-sportOrange/10' : isPast ? 'border-sportLime/40 bg-sportLime/10' : 'border-slate-100 bg-white'
      }">
        <div class="flex items-center gap-3">
          <span class="w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center ${
            isCurrent ? 'bg-sportOrange text-white' : isPast ? 'bg-sportLime text-sportDark' : 'bg-slate-100 text-slate-600'
          }">${idx + 1}</span>
          <span class="font-bold text-sm text-sportDark">${escapeText(item.name)}</span>
        </div>
        <span class="text-xs font-bold text-slate-400 shrink-0">${isPast ? 'Минулий етап' : preset.work + ' с'}</span>
      </li>
    `;
  }).join('');
}
