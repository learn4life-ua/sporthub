// Попередні демонстраційні пороги не були затвердженими нормативами коледжу.
// Поки не надано офіційних критеріїв, оцінки, порівняння, записи та протоколи не формуються.
const NORMS_STORAGE_KEY = 'sporthub_norms_last_v1';
const NORMS_PENDING_MESSAGE = 'Затверджені нормативи коледжу ще не надано. Розрахунок оцінок тимчасово недоступний.';
function updateNormsHints() {
  const pending = typeof normsThresholds !== 'undefined' && typeof normsThresholds?.message === 'string' ? normsThresholds.message : NORMS_PENDING_MESSAGE;
  const message = document.getElementById('norms-pending-message');
  if (message) message.textContent = pending;
  // Безпечний режим, якщо браузер зберіг у кеші попередній вигляд форми.
  document.querySelectorAll('#calc-panel-norms input, #calc-panel-norms button').forEach(control => { control.disabled = true; });
  const form = document.getElementById('norms-form');
  if (form) {
    const note = document.createElement('p');
    note.textContent = pending;
    form.replaceWith(note);
  }
  const empty = document.getElementById('norms-empty-state');
  if (empty) empty.textContent = pending;
}
function renderSavedNormsBanner() {
  document.getElementById('norms-saved-banner')?.classList.add('hidden');
  document.getElementById('norms-results-box')?.classList.add('hidden');
}
function calculateNorms(event) {
  if (event) event.preventDefault();
  return;
}
function setNormsGender() {}
function setNormsCourse() {}
function fillNormsExample() {}
function clearNormsForm() {}
function saveNormsRecord() {}
function printNormsProtocol() {}
