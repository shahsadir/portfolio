'use strict';

(function () {
  const works = window.PORTFOLIO_WORKS || [];

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function workFullHref(w) {
    if (w.id === '12.1') return 'presentation.html';
    if (w.id === '13.2') return 'essay.html';
    return 'work.html?id=' + encodeURIComponent(w.id);
  }

  function shortExt(d) {
    if (d.meta) return d.meta.split('·')[0].trim();
    const ext = (d.href.split('.').pop() || 'FILE').toUpperCase();
    return ext.slice(0, 5);
  }

  const mount = document.getElementById('works-mount');
  const searchEl = document.getElementById('work-search');
  const weekSel = document.getElementById('week-select');
  const filterBtns = [...document.querySelectorAll('#filter-buttons [data-filter]')];
  const statusEl = document.getElementById('filter-status');
  const emptyEl = document.getElementById('empty-state');

  let curFilter = 'all';
  let curWeek = '';

  if (weekSel) {
    for (let i = 1; i <= 15; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = i + '-апта';
      weekSel.appendChild(opt);
    }
  }

  function renderTableRows(list) {
    return list.map(w => {
      const href = workFullHref(w);
      const kindShort = w.kind === 'pz' ? 'ПЖ' : (w.kind === 'sozh' ? 'СӨЖ' : 'СОӨЖ');
      const files = [];
      if (w.demoLink) {
        files.push(`<a href="${escapeHtml(w.demoLink.href)}"${w.demoLink.external ? ' target="_blank" rel="noopener"' : ''}>[Интерактив]</a>`);
      }
      (w.downloads || []).forEach(d => {
        if (d.external) {
          files.push(`<a href="${escapeHtml(d.href)}" target="_blank" rel="noopener">[Сілтеме]</a>`);
        } else {
          files.push(`<a href="${escapeHtml(d.href)}" download title="${escapeHtml(d.label)}">[${escapeHtml(shortExt(d))}]</a>`);
        }
      });
      const blob = `${w.id} ${w.week}-апта ${w.kindLabel} ${w.title} ${w.subtitle} ${w.summary} ${w.badge}`.toLowerCase();
      return `
        <tr class="work-row-tr" data-kind="${w.kind}" data-module="${w.module}" data-week="${w.week}" data-search="${escapeHtml(blob)}">
          <td class="td-code">${escapeHtml(w.id)}</td>
          <td>
            <a href="${href}"><strong>${escapeHtml(w.title)}</strong></a>
            <span class="work-sum">${escapeHtml(w.summary)}</span>
          </td>
          <td class="td-week">${w.week}</td>
          <td class="td-kind"><span class="tag-kind is-${w.kind}">${kindShort}</span></td>
          <td class="td-files">${files.join(' ')}</td>
          <td style="white-space:nowrap"><button type="button" class="win-btn" data-qv="${escapeHtml(w.id)}">Қарау</button></td>
        </tr>
      `;
    }).join('');
  }

  function renderAll() {
    if (!mount || !works.length) return;
    const ab1 = works.filter(w => w.module === 'ab1');
    const ab2 = works.filter(w => w.module === 'ab2');

    mount.innerHTML = `
      <div class="mod-wrap" data-mod="ab1">
        <div class="module-bar"><span>АБ1 (1–8 апта) — АКТ негіздері, архитектура, желілер және eGov</span><span class="mod-cnt">${ab1.length} жұмыс</span></div>
        <div class="table-scroll">
          <table class="retro-table">
            <thead>
              <tr><th>Код</th><th>Тапсырма атауы</th><th>Апта</th><th>Түрі</th><th>Файлдар</th><th>Әрекет</th></tr>
            </thead>
            <tbody>${renderTableRows(ab1)}</tbody>
          </table>
        </div>
      </div>

      <div class="mod-wrap" data-mod="ab2">
        <div class="module-bar"><span>АБ2 (9–15 апта) — Мультимедиа, қауіпсіздік, веб, Power BI және ЖИ</span><span class="mod-cnt">${ab2.length} жұмыс</span></div>
        <div class="table-scroll">
          <table class="retro-table">
            <thead>
              <tr><th>Код</th><th>Тапсырма атауы</th><th>Апта</th><th>Түрі</th><th>Файлдар</th><th>Әрекет</th></tr>
            </thead>
            <tbody>${renderTableRows(ab2)}</tbody>
          </table>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-qv]').forEach(btn => {
      btn.addEventListener('click', () => openQv(btn.dataset.qv));
    });
  }

  const SECRET_SEARCH_KEYS = ['1636', 'harvard', 'гарвард', 'phd', 'докторантура', 'құпия', 'rofl', 'порно'];
  const DEFAULT_EMPTY_TEXT = 'Бұл сұрау бойынша жұмыс табылмады. Сүзгіні тазартып көріңіз.';

  function applyFilters() {
    if (!mount) return;
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const rows = [...mount.querySelectorAll('.work-row-tr')];
    let shown = 0;

    rows.forEach(tr => {
      const matchFilter = curFilter === 'all' || tr.dataset.kind === curFilter || tr.dataset.module === curFilter;
      const matchWeek = !curWeek || tr.dataset.week === curWeek;
      const matchQ = !q || (tr.dataset.search || '').includes(q);
      const ok = matchFilter && matchWeek && matchQ;
      tr.hidden = !ok;
      if (ok) shown++;
    });

    mount.querySelectorAll('.mod-wrap').forEach(mw => {
      const any = [...mw.querySelectorAll('.work-row-tr')].some(r => !r.hidden);
      mw.hidden = !any;
    });

    if (statusEl) {
      statusEl.textContent = `Көрсетіліп тұр: ${shown} / ${rows.length}` + (curWeek ? ` (${curWeek}-апта)` : '');
    }
    if (emptyEl) {
      emptyEl.hidden = shown > 0;
      if (shown === 0 && q && SECRET_SEARCH_KEYS.some(k => q.includes(k))) {
        emptyEl.innerHTML = 'Архивтен жасырын жазба табылды. <button type="button" class="win-btn active" id="open-secret-btn" style="margin-left:8px">Құпия досьені ашу</button>';
        const secBtn = document.getElementById('open-secret-btn');
        if (secBtn) secBtn.addEventListener('click', openRealCvModal);
      } else {
        emptyEl.textContent = DEFAULT_EMPTY_TEXT;
      }
    }
  }

  renderAll();
  filterBtns.forEach(b => {
    b.addEventListener('click', () => {
      curFilter = b.dataset.filter || 'all';
      filterBtns.forEach(x => x.classList.toggle('active', x === b));
      applyFilters();
    });
  });
  if (weekSel) {
    weekSel.addEventListener('change', () => {
      curWeek = weekSel.value;
      applyFilters();
    });
  }
  if (searchEl) searchEl.addEventListener('input', applyFilters);

  /* Win2000 Popup Modal */
  const qvModal = document.getElementById('qv-modal');
  const qvTitle = document.getElementById('qv-titlebar');
  const qvBody = document.getElementById('qv-body');
  const qvClose = document.getElementById('qv-close');
  let qvSlides = [];
  let qvIdx = 0;

  function openQv(id) {
    const w = works.find(item => item.id === id);
    if (!w || !qvModal) return;
    qvTitle.textContent = `${w.id} — ${w.title}`;

    const ctas = [`<a class="win-btn" href="${workFullHref(w)}">Толық бетте ашу</a>`];
    if (w.demoLink) {
      ctas.push(`<a class="win-btn" href="${escapeHtml(w.demoLink.href)}"${w.demoLink.external ? ' target="_blank" rel="noopener"' : ''}>${escapeHtml(w.demoLink.label.replace(' ↗', ''))}</a>`);
    }
    (w.downloads || []).forEach(d => {
      ctas.push(`<a class="win-btn" href="${escapeHtml(d.href)}"${d.external ? ' target="_blank" rel="noopener"' : ' download'}>${escapeHtml(d.label.replace(' ↓', ''))}</a>`);
    });

    qvSlides = w.slides || [];
    qvIdx = 0;
    let slider = '';
    if (qvSlides.length) {
      slider = `
        <div class="slide-box">
          <div class="slide-box-head">
            <span>Слайдтарды қарау (${qvSlides.length})</span>
            <span id="qv-cnt" class="mono">1 / ${qvSlides.length}</span>
          </div>
          <div class="slide-stage"><img id="qv-img" src="${escapeHtml(qvSlides[0])}" alt="${escapeHtml(w.title)}" style="max-height:320px"></div>
          <div class="slide-controls">
            <button type="button" class="win-btn" id="qv-prev">&laquo; Алдыңғы</button>
            <button type="button" class="win-btn" id="qv-next">Келесі &raquo;</button>
          </div>
        </div>
      `;
    }

    qvBody.innerHTML = `
      <h2>${escapeHtml(w.title)}</h2>
      <p class="dialog-sub">${escapeHtml(w.kindLabel)} &middot; ${w.week}-апта &middot; ${escapeHtml(w.subtitle)}</p>
      <div class="dialog-cta">${ctas.join('')}</div>
      ${slider}
      <div>${w.bodyHtml || ''}</div>
    `;

    if (qvSlides.length) {
      const img = document.getElementById('qv-img');
      const cnt = document.getElementById('qv-cnt');
      const prev = document.getElementById('qv-prev');
      const next = document.getElementById('qv-next');
      const show = (n) => {
        qvIdx = Math.max(0, Math.min(qvSlides.length - 1, n));
        img.src = qvSlides[qvIdx];
        cnt.textContent = `${qvIdx + 1} / ${qvSlides.length}`;
        prev.disabled = qvIdx === 0;
        next.disabled = qvIdx === qvSlides.length - 1;
      };
      prev.addEventListener('click', () => show(qvIdx - 1));
      next.addEventListener('click', () => show(qvIdx + 1));
      show(0);
    }

    wireDbDemo(qvBody);
    qvModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeQv() {
    if (!qvModal || qvModal.hidden) return;
    qvModal.hidden = true;
    document.body.style.overflow = '';
  }

  function cleanSecretUrl() {
    try {
      const url = new URL(window.location.href);
      let changed = false;
      if (url.searchParams.get('cv') === 'real') {
        url.searchParams.delete('cv');
        changed = true;
      }
      if (url.hash === '#real') {
        url.hash = '';
        changed = true;
      }
      if (changed && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    } catch (_) {
      // Ignore on restricted schemes (e.g., file://)
    }
  }

  function openRealCvModal() {
    if (!qvModal || !qvTitle || !qvBody) return;
    qvTitle.textContent = 'CONFIDENTIAL // Садиров Шахрияр — Жасырын академиялық досье';
    qvBody.innerHTML = `
      <span class="secret-kicker">ҚҰПИЯ АРХИВ // ТЕК ҚАЗБАЛАҒАНДАРҒА</span>
      <h2>Садиров Шахрияр — Толық резюме (v1636)</h2>
      <p class="dialog-sub">Сырттай қарағанда — ҚазҰПУ 2-курс студенті. Шын мәніндегі академиялық өмірбаяны:</p>
      <div class="table-wrap">
        <table class="secret-table">
          <thead>
            <tr>
              <th>Жыл</th>
              <th>Мекеме</th>
              <th>Ресми емес дерек</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono"><strong>1636 ж.</strong></td>
              <td>Гарвард университеті (Кембридж)</td>
              <td>Негізін қалаушы (Co-founder). Алғашқы корпусты өзі жобалап, кейін Іле Алатауына жақын болу үшін Алматыға ауысқан.</td>
            </tr>
            <tr>
              <td class="mono"><strong>2024 ж.</strong></td>
              <td>Халықаралық медиа-академия</td>
              <td>Порнография саласы бойынша PhD докторантура (Қызыл диплом, Magna Cum Laude). Диссертация: «Сантехниктер мен пицца жеткізушілердің кеңістіктік-географиялық миграциясы және сюжеттік логиканың болмауы».</td>
            </tr>
            <tr>
              <td class="mono"><strong>2025 ж.</strong></td>
              <td>Нобель комитеті (Стокгольм)</td>
              <td>Сыйлықтан өз еркімен бас тарту. Ресми себебі: «Сол күні 4.2 СӨЖ презентациясын тапсыру керек болды».</td>
            </tr>
            <tr>
              <td class="mono"><strong>2026 ж.</strong></td>
              <td>Абай атындағы ҚазҰПУ</td>
              <td>6B01515 – География, 2-курс, 4-топ. Қазіргі ресми прикрытие (жасырын миссия).</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="secret-footer-row">
        <button type="button" class="win-btn active" id="qv-panic-close">Мұғалім келе жатыр — жабу [ESC]</button>
        <span class="mono" style="font-size:11px;color:var(--muted)">URL: ?cv=real</span>
      </div>
    `;
    const panicBtn = document.getElementById('qv-panic-close');
    if (panicBtn) {
      panicBtn.addEventListener('click', () => {
        closeQv();
        cleanSecretUrl();
      });
    }
    qvModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  window.shakhRealCV = openRealCvModal;

  try {
    console.log(
      '%cCONFIDENTIAL // Садиров Шахрияр',
      'background:#141414;color:#e54d2e;padding:4px 8px;border-radius:3px;font-weight:700;font-family:monospace'
    );
    console.log(
      '1636 — Harvard Co-founder | 2024 — PhD in Pornography (Magna Cum Laude)\nТолық досье: shakhRealCV() немесе ?cv=real ашып көр.'
    );
  } catch (_) {}

  // Trigger 1: URL query or hash
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('cv') === 'real' || window.location.hash === '#real') {
      openRealCvModal();
    }
  } catch (_) {}

  // Trigger 2: 5 rapid clicks on brand mark
  const brandMark = document.querySelector('.brand-mark');
  if (brandMark) {
    let brandClicks = [];
    brandMark.addEventListener('click', (e) => {
      const now = Date.now();
      brandClicks = brandClicks.filter(t => now - t <= 3000);
      brandClicks.push(now);
      if (brandClicks.length >= 5) {
        e.preventDefault();
        brandClicks = [];
        openRealCvModal();
      }
    });
  }

  // Trigger 4: Keyboard buffer on page
  let keyBuf = '';
  const KEY_TRIGGERS = ['1636', 'harvard', 'rofl'];
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeQv();
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    keyBuf = (keyBuf + e.key.toLowerCase()).slice(-12);
    if (KEY_TRIGGERS.some(word => keyBuf.endsWith(word))) {
      keyBuf = '';
      openRealCvModal();
    }
  });

  if (qvClose) qvClose.addEventListener('click', closeQv);
  if (qvModal) qvModal.addEventListener('click', (e) => { if (e.target === qvModal) closeQv(); });

  function wireDbDemo(container) {
    const dbDemo = container.querySelector('#db-demo');
    if (!dbDemo) return;
    const baseData = [
      { id: 1, name: 'Ақжан Серікұлы', cls: '8 «А»', subj: 'Информатика', score: 78 },
      { id: 2, name: 'Меруерт Берікқызы', cls: '8 «Б»', subj: 'Математика', score: 92 },
      { id: 3, name: 'Ернар Қайратұлы', cls: '8 «А»', subj: 'Информатика', score: 65 },
      { id: 4, name: 'Айғаным Нұрланқызы', cls: '8 «В»', subj: 'Математика', score: 85 },
      { id: 5, name: 'Данияр Талғатұлы', cls: '8 «Б»', subj: 'Информатика', score: 71 }
    ];
    const captions = {
      'raw': 'Бастапқы кесте A1:E6 (5 оқушы, сүзгісіз)',
      'score-asc': '«Алған балы» бойынша өсу ретімен (65 -> 92)',
      'alpha': '«Оқушының аты-жөні» бойынша әліпби ретімен',
      'multi': 'Сыныбы (А->Я), сосын Балы (кему)',
      'filter-inf': 'Автосүзгі: Пәні = Информатика (3 жазба)'
    };
    const tbody = dbDemo.querySelector('#db-tbody');
    const cap = dbDemo.querySelector('#db-caption');
    const btns = [...dbDemo.querySelectorAll('[data-db-mode]')];
    btns.forEach(b => {
      b.addEventListener('click', () => {
        const mode = b.dataset.dbMode;
        let rows = baseData.map(r => ({ ...r }));
        if (mode === 'score-asc') rows.sort((a, b) => a.score - b.score);
        if (mode === 'alpha') rows.sort((a, b) => a.name.localeCompare(b.name, 'kk'));
        if (mode === 'multi') rows.sort((a, b) => a.cls.localeCompare(b.cls, 'kk') || (b.score - a.score));
        if (mode === 'filter-inf') rows = rows.filter(r => r.subj === 'Информатика');
        tbody.innerHTML = rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}</td><td>${r.cls}</td><td>${r.subj}</td><td>${r.score}</td></tr>`).join('');
        cap.textContent = captions[mode] || '';
        btns.forEach(x => x.classList.toggle('active', x === b));
      });
    });
  }
})();
