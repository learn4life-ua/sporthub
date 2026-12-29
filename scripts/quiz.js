let quizQuestions;

function initQuiz(test) {
  quizQuestions = test.questions;
  renderQuizQuestion();
}

let quizIdx = 0;
let quizScore = 0;
let quizAnswered = false;

function renderQuizQuestion() {
  const item = quizQuestions[quizIdx];
  quizAnswered = false;
  document.getElementById('quiz-active').classList.remove('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-progress-text').textContent = `Запитання ${quizIdx + 1} з ${quizQuestions.length}`;
  document.getElementById('quiz-score-live').textContent = `Бали: ${quizScore}`;
  document.getElementById('quiz-progress-bar').style.width = `${((quizIdx + 1) / quizQuestions.length) * 100}%`;
  document.getElementById('quiz-question').textContent = item.q;
  document.getElementById('quiz-feedback').classList.add('hidden');
  document.getElementById('quiz-next-btn').classList.add('hidden');

  document.getElementById('quiz-options').innerHTML = item.options.map((opt, idx) => `
    <button type="button" onclick="selectQuizOption(${idx})" class="quiz-opt-btn w-full text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-sportOrange bg-white font-semibold text-sm sm:text-base text-sportDark transition-all flex items-center gap-3">
      <span class="w-7 h-7 rounded-xl bg-sportBg text-sportDark font-heading font-extrabold text-xs flex items-center justify-center shrink-0">${String.fromCharCode(65 + idx)}</span>
      <span>${escapeText(opt)}</span>
    </button>
  `).join('');
}

function selectQuizOption(selectedIdx) {
  if (quizAnswered) return;
  quizAnswered = true;
  const item = quizQuestions[quizIdx];
  const isCorrect = selectedIdx === (item.answer - 1);
  if (isCorrect) quizScore++;

  document.getElementById('quiz-score-live').textContent = `Бали: ${quizScore}`;
  document.querySelectorAll('.quiz-opt-btn').forEach((btn, idx) => {
    btn.disabled = true;
    btn.classList.remove('hover:border-sportOrange');
    if (idx === (item.answer - 1)) btn.classList.add('border-sportLime', 'bg-sportLime/15');
    else if (idx === selectedIdx && !isCorrect) btn.classList.add('border-sportRed', 'bg-sportRed/10');
    else btn.classList.add('opacity-60');
  });

  const fb = document.getElementById('quiz-feedback');
  const fbTitle = document.getElementById('quiz-feedback-title');
  const fbText = document.getElementById('quiz-feedback-text');
  fb.classList.remove('hidden', 'bg-sportLime/15', 'border-sportLime', 'bg-sportRed/10', 'border-sportRed');
  if (isCorrect) {
    fb.classList.add('bg-sportLime/15', 'border-sportLime');
    fbTitle.textContent = 'Правильно!';
    fbTitle.className = 'font-heading font-extrabold mb-1 text-sportLime';
  } else {
    fb.classList.add('bg-sportRed/10', 'border-sportRed');
    fbTitle.textContent = 'Не зовсім так';
    fbTitle.className = 'font-heading font-extrabold mb-1 text-sportRed';
  }
  fbText.textContent = item.explanation;

  const nextBtn = document.getElementById('quiz-next-btn');
  nextBtn.textContent = quizIdx === quizQuestions.length - 1 ? 'Показати результат' : 'Наступне запитання';
  nextBtn.classList.remove('hidden');
}

function nextQuizQuestion() {
  if (quizIdx < quizQuestions.length - 1) {
    quizIdx++;
    renderQuizQuestion();
  } else {
    document.getElementById('quiz-active').classList.add('hidden');
    document.getElementById('quiz-result').classList.remove('hidden');
    document.getElementById('quiz-final-score').textContent = `${quizScore} / ${quizQuestions.length}`;
    let rank = 'Початківець у спорті', msg = 'Гарний старт! Спробуй пройти вікторину ще раз, щоб закріпити знання.';
    if (quizScore * 7 >= 6 * quizQuestions.length) { rank = 'Чемпіон знань СпортХабу'; msg = 'Блискучий результат! Ти чудово орієнтуєшся у правилах безпеки та спорті.'; }
    else if (quizScore * 7 >= 4 * quizQuestions.length) { rank = 'Активний спортсмен'; msg = 'Добре знання основ! Ще трохи практики - і буде максимум.'; }
    document.getElementById('quiz-final-rank').textContent = rank;
    document.getElementById('quiz-final-msg').textContent = msg;
  }
}

function restartQuiz() {
  quizIdx = 0;
  quizScore = 0;
  renderQuizQuestion();
}
