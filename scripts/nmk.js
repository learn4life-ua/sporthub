let nmkDisciplines, activeNMKDisciplineId;
let currentModalPlainText = '';
let currentModalPrintHtml = '';

function initNMK(...disciplines) {
  nmkDisciplines = disciplines;
  activeNMKDisciplineId = disciplines[0].id;
  renderNMKDisciplines();
  renderNMKPassport();
  renderNMKComponents();
}

function selectNMKDiscipline(id, fromLink = false) {
  if (!fromLink) setAddress('nmk/' + id);
  if (activeNMKDisciplineId !== id) document.getElementById('nmk-search').value = '';
  activeNMKDisciplineId = id;
  renderNMKDisciplines();
  renderNMKPassport();
  renderNMKComponents();
}

function renderNMKDisciplines() {
  const bar = document.getElementById('nmk-disciplines-bar');
  if (!bar) return;
  bar.innerHTML = nmkDisciplines.map(d => {
    const active = d.id === activeNMKDisciplineId;
    return `
      <button type="button" aria-pressed="${active}" onclick="selectNMKDiscipline('${d.id}')" class="text-left p-4 rounded-2xl border-2 transition-all ${
        active ? 'border-sportBlue bg-white shadow-md' : 'border-transparent bg-white/80 hover:border-slate-300 shadow-sm'
      }">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="font-heading font-extrabold text-sm sm:text-base text-sportDark">${escapeText(d.shortTitle)}</span>
          <span class="w-2.5 h-2.5 rounded-full shrink-0 ${active ? 'bg-sportBlue' : 'bg-slate-300'}"></span>
        </div>
        <p class="text-xs text-slate-500 font-medium">${escapeText(d.subtitle)}</p>
      </button>
    `;
  }).join('');
}

function renderNMKPassport() {
  const disc = nmkDisciplines.find(d => d.id === activeNMKDisciplineId);
  const el = document.getElementById('nmk-passport');
  if (!disc || !el) return;
  el.innerHTML = `
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-extrabold uppercase tracking-wider text-sportBlue">Паспорт дисципліни</span>
        <h3 class="font-heading font-black text-xl sm:text-2xl text-white mt-0.5">${escapeText(disc.shortTitle)} · ${escapeText(disc.subtitle)}</h3>
      </div>
      <div class="flex flex-wrap gap-2" ${disc.hours || disc.modules || disc.control ? '' : 'hidden'}>
        <span ${disc.hours ? '' : 'hidden'} class="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-slate-200">${escapeText(disc.hours)}</span>
        <span ${disc.modules ? '' : 'hidden'} class="px-3 py-1.5 rounded-xl bg-sportBlue/20 border border-sportBlue/40 text-xs font-bold text-sportBlue">${escapeText(disc.modules)}</span>
        <span ${disc.control ? '' : 'hidden'} class="px-3 py-1.5 rounded-xl bg-sportOrange/20 border border-sportOrange/40 text-xs font-extrabold text-sportOrange">${escapeText(disc.control)}</span>
      </div>
    </div>
  `;
}

// Залишаємо типографіку, списки, таблиці та посилання на документи.
function materialBody(html) {
  const template = document.createElement('template');
  template.innerHTML = html || '';
  const allowed = new Set('P BR STRONG B EM I U S H1 H2 H3 H4 UL OL LI BLOCKQUOTE TABLE TR THEAD TBODY TD TH A SPAN'.split(' '));
  for (const node of Array.from(template.content.querySelectorAll('*')).reverse()) {
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !allowed.has(node.tagName)) {
      node.replaceWith(...node.childNodes);
      continue;
    }
    const href = node.getAttribute('href');
    for (const attr of [...node.attributes]) node.removeAttribute(attr.name);
    if (node.tagName === 'A' && /^https:\/\//i.test(href || '')) {
      node.href = href;
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
    }
  }
  return template.innerHTML;
}

function materialText(item) {
  if (item.plainText) return item.plainText;
  if (item.qaItems?.length) return item.qaItems.map(row => row.q + '\n' + row.a).join('\n\n');
  const el = document.createElement('div');
  el.innerHTML = materialBody(item.contentHtml);
  for (const row of el.querySelectorAll('p, li, br')) row.after('\n');
  return el.textContent.trim() || item.summary;
}

function renderNMKComponents() {
  const disc = nmkDisciplines.find(d => d.id === activeNMKDisciplineId);
  const grid = document.getElementById('nmk-components-grid');
  if (!disc || !grid) return;
  const query = (document.getElementById('nmk-search')?.value || '').trim().toLowerCase();
  const filtered = disc.components.filter(c => {
    if (!query) return true;
    return (
      c.title.toLowerCase().includes(query) ||
      c.summary.toLowerCase().includes(query) ||
      c.badge.toLowerCase().includes(query) ||
      disc.shortTitle.toLowerCase().includes(query) ||
      materialText(c).toLowerCase().includes(query) ||
      (c.contentHtml || '').toLowerCase().includes(query) ||
      c.qaItems?.some(row => (row.q + ' ' + row.a).toLowerCase().includes(query))
    );
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500">За запитом «${escapeText(query)}» матеріалів не знайдено.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(c => `
    <article class="bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg border border-slate-200/80 hover:border-sportBlue/50 transition-all flex flex-col justify-between gap-4">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sportBlue/15 text-sportBlue">${escapeText(c.badge)}</span>
          <span class="text-xs font-bold text-slate-400">НМК</span>
        </div>
        <h4 class="font-heading font-extrabold text-lg text-sportDark mb-2 leading-snug">${escapeText(c.title)}</h4>
        <p class="text-sm text-slate-600 leading-relaxed">${escapeText(c.summary)}</p>
      </div>
      <button type="button" onclick="openNMKModal('${disc.id}', '${c.id}')" class="w-full py-2.5 px-4 rounded-xl bg-sportDark hover:bg-sportBlue text-white font-bold text-sm transition-all active:scale-95">
        Переглянути матеріал &rarr;
      </button>
    </article>
  `).join('');
}

function openNMKModal(discId, compId) {
  const disc = nmkDisciplines.find(d => d.id === discId);
  const comp = disc?.components.find(c => c.id === compId);
  if (!disc || !comp) return;

  document.getElementById('nmk-modal-discipline').textContent = `${disc.shortTitle} (${disc.subtitle})`;
  document.getElementById('nmk-modal-title').textContent = comp.title;
  currentModalPlainText = `${disc.shortTitle} - ${comp.title}\n\n${materialText(comp)}${comp.link ? '\n' + comp.link : ''}`;

  const metadata = [disc.subtitle, disc.hours, disc.control].filter(Boolean).join(' · ');
  const bodyEl = document.getElementById('nmk-modal-body');
  let bodyHtml = '';
  if (comp.qaItems && comp.qaItems.length > 0) {
    bodyHtml = `
      <p class="text-slate-600 mb-3">Натисни на запитання, щоб відкрити відповідь:</p>
      <div class="space-y-2.5">
        ${comp.qaItems.map((item, idx) => `
          <div class="rounded-2xl border border-slate-200 overflow-hidden">
            <button type="button" onclick="toggleNMKAccordion(${idx})" class="w-full text-left px-4 py-3.5 bg-sportBg hover:bg-slate-200/70 font-heading font-bold text-sm text-sportDark flex items-center justify-between gap-3">
              <span>${idx + 1}. ${escapeText(item.q)}</span>
              <span id="nmk-acc-icon-${idx}" class="text-sportBlue font-black text-lg leading-none">+</span>
            </button>
            <div id="nmk-acc-ans-${idx}" class="hidden px-4 py-3 bg-white text-sm text-slate-700 border-t border-slate-200">${escapeText(item.a)}</div>
          </div>
        `).join('')}
      </div>
    `;
    currentModalPrintHtml = `
      <h1 style="font-size:20px;font-weight:800;margin-bottom:4px;">${escapeText(disc.shortTitle)} - ${escapeText(comp.title)}</h1>
      <p style="color:#475569;font-size:13px;margin-bottom:16px;">${escapeText(metadata)}</p>
      ${comp.qaItems.map((item, i) => `<div style="margin-bottom:10px;"><strong>${i + 1}. ${escapeText(item.q)}</strong><br/><span>${escapeText(item.a)}</span></div>`).join('')}
    `;
  } else {
    bodyHtml = materialBody(comp.contentHtml) || escapeText(comp.plainText || comp.summary);
    currentModalPrintHtml = `
      <h1 style="font-size:20px;font-weight:800;margin-bottom:4px;">${escapeText(disc.shortTitle)} - ${escapeText(comp.title)}</h1>
      <p style="color:#475569;font-size:13px;margin-bottom:16px;">${escapeText(metadata)}</p>
      <div>${bodyHtml}</div>
    `;
  }

  if (comp.link) {
    const label = escapeText(comp.linkLabel || 'Відкрити джерело');
    const url = escapeText(comp.link);
    bodyHtml += `<p><a href="${url}" target="_blank" rel="noopener noreferrer" class="font-bold">${label} ↗</a></p>`;
    currentModalPrintHtml += `<p style="margin-top:14px;overflow-wrap:anywhere">${label}<br><a href="${url}">${url}</a></p>`;
  }
  bodyEl.innerHTML = bodyHtml;
  bodyEl.scrollTop = 0;
  const modal = document.getElementById('nmk-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function toggleNMKAccordion(idx) {
  const ans = document.getElementById('nmk-acc-ans-' + idx);
  const icon = document.getElementById('nmk-acc-icon-' + idx);
  if (!ans) return;
  const isHidden = ans.classList.contains('hidden');
  ans.classList.toggle('hidden');
  if (icon) icon.textContent = isHidden ? '-' : '+';
}

function closeNMKModal() {
  const modal = document.getElementById('nmk-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}

function handleNMKModalBackdrop(event) {
  if (event.target.id === 'nmk-modal') closeNMKModal();
}

function printNMKModal() {
  printCleanDocument(currentModalPrintHtml);
}

function copyNMKModalText() {
  try {
    const ta = document.createElement('textarea');
    ta.value = currentModalPlainText;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Структуру матеріалу скопійовано!');
  } catch (e) {
    showToast('Не вдалося скопіювати текст');
  }
}
