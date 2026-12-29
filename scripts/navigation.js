// Прямі посилання працюють і в підпапці GitHub Pages.
function setAddress(path) {
  if (location.hash !== '#' + path) history.pushState(null, '', '#' + path);
}

function switchTab(path) {
  setAddress(path);
  showCurrentTab();
}

function showCurrentTab() {
  const [target, detail] = location.hash.slice(1).split('/');
  const tab = Object.hasOwn(tabs, target) ? target : 'home';
  const modal = document.getElementById('nmk-modal');
  if (modal && !modal.classList.contains('hidden')) closeNMKModal();

  for (const panel of document.querySelectorAll('.tab-panel')) {
    panel.classList.toggle('active', panel.id === 'tab-' + tab);
  }
  for (const link of document.querySelectorAll('[data-tab]')) {
    const current = link.dataset.tab === tab;
    for (const name of ['bg-sportOrange', 'text-white', 'shadow-md', 'shadow-sportOrange/30']) {
      link.classList.toggle(name, current);
    }
    for (const name of ['text-slate-200', 'hover:bg-sportSlate', 'hover:text-white']) {
      link.classList.toggle(name, !current);
    }
    if (current) {
      link.setAttribute('aria-current', 'page');
      link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } else link.removeAttribute('aria-current');
  }
  if (tab === 'nmk' && nmkDisciplines?.length && document.getElementById('nmk-disciplines-bar')) {
    const match = nmkDisciplines.find(d => d.id === detail);
    const course = match || nmkDisciplines[0];
    if (detail && !match) history.replaceState(null, '', '#nmk/' + course.id);
    selectNMKDiscipline(course.id, true);
  }
  if (tab === 'calculators' && document.getElementById('calc-panel-norms')) {
    switchCalcSubtab(calcTabs.includes(detail) ? detail : 'norms', true);
  }
  window.scrollTo(0, 0);
}

function initNavigation() {
  window.addEventListener('hashchange', showCurrentTab);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.querySelector('#nmk-modal.flex')) closeNMKModal();
  });
  showCurrentTab();
}
