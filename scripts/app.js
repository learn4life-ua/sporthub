// Порядок файлів НМК визначає порядок дисциплін у меню.
const calcTabs = ['norms', 'ruffier', 'hr', 'selfcontrol', 'energy'];
const tabs = {
  videos: { data: [], init: () => {} },
  resources: { data: [], init: () => {} },
  practice: { data: [], init: () => {} },
  intellectual: { data: [], init: initIntellectualGame },
  home: { data: ['challenges', 'sections', 'sport-news'], init: initHome },
  portfolio: { data: ['portfolio'], init: initPortfolio },
  nmk: {
    data: ['nmk/fizkultura', 'nmk/fizvyh'],
    init: initNMK
  },
  safety: { data: ['safety/rules', 'safety/first-aid', 'safety/test'], init: initSafety },
  timer: { data: ['timer'], init: initTimer },
  calculators: { data: ['norms'], init: initCalculators },
  tips: { data: ['daily-tips', 'tips'], init: initTips },
  tracker: { data: ['week'], init: initTracker },
  movement: { data: ['movement'], init: initMovement },
  arbiter: { data: ['arbiter', 'arbiter-extra'], init: (base, extra) => initArbiter({ sports: [...base.sports, ...extra.sports] }) },
  quiz: { data: ['quiz'], init: initQuiz }
};

async function loadContent(name, read) {
  const path = 'content/' + name + '.json';
  const text = await read(path);
  try {
    const data = JSON.parse(text.replace(/^\uFEFF/, ''));
    checkContent(name, data);
    return data;
  } catch (error) {
    const issue = error instanceof SyntaxError ? 'Помилка у форматі JSON.' : error.message;
    throw new Error(path + ' — ' + issue);
  }
}

async function loadTab(name, read) {
  const section = tabs[name];
  const html = id => read('sections/' + id + '.html');
  try {
    const [view, values, parts] = await Promise.all([
      html(name),
      Promise.all(section.data.map(id => id === 'sport-news'
        ? loadContent(id, read).catch(() => null)
        : loadContent(id, read))),
      name === 'calculators' ? Promise.all(calcTabs.map(id => html('calculators/' + id))) : []
    ]);
    return { view, values, parts };
  } catch (error) {
    return { error };
  }
}

function showTabError(id, error) {
  const message = document.createElement('section');
  message.id = 'tab-' + id;
  message.className = 'tab-panel load-error';
  message.innerHTML = '<h2>Розділ тимчасово недоступний</h2><p></p>';
  message.querySelector('p').textContent = 'Оновіть сторінку або поверніться пізніше. Якщо проблема повторюється, повідомте викладача.';
  console.error(error);
  document.getElementById('app').append(message);
}

async function startSite(read) {
  const names = Object.keys(tabs);
  const app = document.getElementById('app');
  try {
    const [header, footer, pages] = await Promise.all([
      read('sections/header.html'), read('sections/footer.html'),
      Promise.all(names.map(name => loadTab(name, read)))
    ]);
    app.insertAdjacentHTML('beforebegin', header);
    app.insertAdjacentHTML('afterend', footer);
    pages.forEach(({ view, values, parts, error }, index) => {
      const id = names[index];
      if (error) return showTabError(id, error);
      app.insertAdjacentHTML('beforeend', view);
      const panel = document.getElementById('tab-' + id);
      try {
        if (!panel) throw new Error('Перевірте sections/' + id + '.html.');
        if (parts.length) panel.insertAdjacentHTML('beforeend', parts.join('\n'));
        tabs[id].init(...values);
      } catch (exception) {
        panel?.remove();
        showTabError(id, exception);
        console.error(exception);
      }
    });
    app.hidden = false;
    document.getElementById('start').remove();
    initNavigation();
  } catch (error) {
    const message = document.getElementById('start-message');
    if (message) { message.textContent = 'Не вдалося відкрити СпортХаб. Оновіть сторінку або спробуйте пізніше.'; console.error(error); }
    else console.error(error);
  }
}

async function readSiteFile(path) {
  const version = path === 'content/sport-news.json' ? '?v=20261229-6' : '?v=20270102-energy';
  // Добірка оновлюється незалежно від основного коду. Перевіряємо статичний JSON на GitHub, не WordPress.
  const response = await fetch('./' + path + version, path === 'content/sport-news.json' ? { cache: 'no-cache' } : undefined);
  if (!response.ok) throw new Error('Не вдалося відкрити ' + path);
  return response.text();
}

// Для локального перегляду Chrome та Edge надають доступ до вибраної папки.
// Читаються лише перелічені вище файли. Відправлення даних на сервер відсутнє.
function chooseFolder() {
  const picker = document.getElementById('local-project');
  document.getElementById('start-message').textContent =
    'Виберіть розпаковану папку проєкту, у якій лежить index.html. Браузер прочитає розділи й матеріали на цьому пристрої.';
  picker.parentElement.hidden = false;
  picker.addEventListener('change', () => {
    const files = new Map(Array.from(picker.files, file =>
      [file.webkitRelativePath.split('/').slice(1).join('/'), file]));
    startSite(async path => {
      if (!files.has(path)) throw new Error('Не знайдено ' + path + '. Виберіть папку, що містить index.html.');
      return files.get(path).text();
    });
  });
}

if (location.protocol === 'file:') {
  chooseFolder();
} else {
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Montserrat:wght@600;700;800;900&display=swap';
  document.head.append(fonts);
  startSite(readSiteFile);
}

// Портфоліо редагується у content/portfolio.json через Pages CMS.
function initPortfolio(data) {
  const teachers = document.getElementById('portfolio-teachers');
  const activities = document.getElementById('portfolio-activities');
  const additional = document.getElementById('portfolio-additional');
  if (!Array.isArray(data?.teachers) || !data.teachers.length || !Array.isArray(data.sharedActivities) || typeof data.additional !== 'string') {
    throw new Error('Перевірте content/portfolio.json.');
  }
  const safeLink = link => {
    if (!link || typeof link.title !== 'string' || typeof link.url !== 'string') return '';
    try {
      const u = new URL(link.url);
      if (u.protocol !== 'https:' || u.username || u.password) return '';
      return `<a href="${escapeText(u.href)}" target="_blank" rel="noopener noreferrer" class="font-bold text-sportDark" style="text-decoration: underline">${escapeText(link.title)} ↗</a>`;
    } catch (err) { return ''; }
  };
  teachers.innerHTML = data.teachers.map(person => {
    const qualifications = Array.isArray(person.qualifications) ? person.qualifications.filter(x => typeof x === 'string' && x.trim()) : [];
    const links = Array.isArray(person.links) ? person.links.map(safeLink).filter(Boolean) : [];
    return `<article class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
      <div class="space-y-2">
        <span class="text-xs font-extrabold text-sportDark bg-sportBlue/15 rounded-lg px-2.5 py-1 inline-block">${escapeText(person.role)}</span>
        <h3 class="font-heading font-black text-2xl text-sportDark">${escapeText(person.name)}</h3>
        <p class="text-sm text-slate-600 leading-relaxed">${escapeText(person.description)}</p>
      </div>
      ${qualifications.length ? `<div class="pt-3 border-t border-slate-200 space-y-2"><h4 class="font-heading font-extrabold text-sm text-sportDark">Освіта та кваліфікація</h4><ul class="list-disc pl-5 space-y-2 text-sm text-slate-700">${qualifications.map(x=>`<li>${escapeText(x)}</li>`).join('')}</ul></div>` : ''}
      ${links.length ? `<div class="pt-3 border-t border-slate-200 space-y-2"><h4 class="font-heading font-extrabold text-sm text-sportDark">Профіль та публікації</h4><ul class="space-y-2 text-sm">${links.map(x=>`<li>${x}</li>`).join('')}</ul></div>` : ''}
    </article>`;
  }).join('');
  activities.innerHTML = data.sharedActivities.map(item => {
    const link = safeLink(item);
    if (!link) return '';
    return `<article class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
      <p class="text-xs font-bold text-slate-500">${escapeText(item.date)}</p>
      <h4 class="font-heading text-base font-extrabold">${link}</h4>
      <p class="text-sm text-slate-600">${escapeText(item.description)}</p>
    </article>`;
  }).join('');
  additional.textContent = data.additional;
}

// Ігри завантажуються тільки після відкриття розділу, без сторонніх сервісів.
let intellectualResize;
function syncIntellectualHeight() {
  const frame = document.getElementById('intellectual-game');
  if (!frame || !frame.closest('.tab-panel')?.classList.contains('active')) return;
  try {
    const body = frame.contentDocument?.body;
    if (!body) return;
    const height = Math.ceil(body.getBoundingClientRect().height);
    if (height > 200 && height < 5000) frame.style.height = height + 6 + 'px';
  } catch (_) { /* У локальному режимі лишається доступна внутрішня прокрутка. */ }
}
function initIntellectualGame() {
  const frame = document.getElementById('intellectual-game');
  if (!frame) return;
  frame.addEventListener('load', () => {
    intellectualResize?.disconnect();
    try {
      const body = frame.contentDocument?.body;
      if (body && typeof ResizeObserver !== 'undefined') {
        intellectualResize = new ResizeObserver(syncIntellectualHeight);
        intellectualResize.observe(body);
      }
    } catch (_) {}
    syncIntellectualHeight();
  });
  window.addEventListener('resize', syncIntellectualHeight);
}
function openIntellectualGame() {
  const frame = document.getElementById('intellectual-game');
  if (!frame) return;
  if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
  requestAnimationFrame(syncIntellectualHeight);
}
