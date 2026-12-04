(function () {
  'use strict';

  const L = window.PromptLib;
  const STORAGE_KEY = 'copilot-prompt-dashboard:v1';
  const BUILT_IN = window.DEFAULT_TEMPLATES.map((t) => Object.assign({}, t, { builtIn: true }));
  const VIEW_LABELS = { all: 'All templates', favorites: 'Favorites', recent: 'Recently used', custom: 'My templates' };
  const esc = L.escapeHtml;

  const FIELD_HINTS = {
    sales_data: 'Paste a table with headers, dates and store or product totals. State currency and whether sales include tax, discounts and returns.',
    comparison_data: 'Paste the comparison table with dates and the same definitions. State if no comparable data is available.',
    store_context: 'Describe the store, period, currency and relevant trading events. Do not include customer or staff personal details.',
    reporting_period: 'Include exact start and end dates, for example 2026-12-07 to 2026-12-13.',
    data_definitions: 'Explain what each row and column means, which dates are expected and whether totals include returns and tax.',
    opening_hours: 'Include dates, opening and closing times, time zone and any preparation time outside trading hours.',
    staffing_requirements: 'List date/time intervals, required roles and minimum headcount for each. Include opening and closing duties.',
    team_availability: 'Use coded IDs such as S01, qualified roles, available date/time intervals and contracted hours. Omit names and reasons for restrictions.',
    scheduling_rules: 'Include mandatory break, rest, shift-length, contracted-hour, maximum-hour and overtime rules. Separate requirements from preferences.',
    draft_schedule: 'Paste dates, coded staff IDs, roles, shift start/end and breaks, marking breaks as paid or unpaid.',
    labor_budget: 'Give the approved hours, currency, role-level planning rates and overtime rules. Do not paste individual pay records.',
    survey_data: 'Paste approved aggregate results or de-identified feedback with respondent counts. Remove names, identifying anecdotes and sensitive personal details.',
    comparison_survey_data: 'Use approved aggregate results from the earlier round, including counts, wording and scales. Do not match individual respondents.',
    survey_context: 'Include survey dates, exact questions and scales, eligible and responding counts, collection method and any comparability limits.',
    minimum_group_size: 'Enter your organization-approved minimum number of respondents for reporting a group. A numeric threshold alone does not guarantee anonymity.',
    coverage_gap: 'Give only the uncovered date, time interval and role. Do not include health information or personal reasons for absence.',
  };

  const ICONS = {
    store: '<path d="M4 10v11h16V10M3 10l2-7h14l2 7M3 10h18M9 21v-7h6v7"/><path d="M9 3l-1 7M15 3l1 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    copy: '<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/>',
    duplicate: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    import: '<path d="M12 3v12M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    export: '<path d="M12 15V3M7 8l5-5 5 5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    braces: '<path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  };

  function icon(name, size) {
    const s = size || 16;
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>'
    );
  }

  const $ = (id) => document.getElementById(id);
  const els = {
    search: $('search'),
    importBtn: $('import-btn'),
    importFile: $('import-file'),
    exportBtn: $('export-btn'),
    themeBtn: $('theme-btn'),
    newBtn: $('new-btn'),
    viewNav: $('view-nav'),
    categoryNav: $('category-nav'),
    kpis: $('kpis'),
    resultCount: $('result-count'),
    activeFilters: $('active-filters'),
    sort: $('sort'),
    grid: $('grid'),
    detail: $('detail'),
    detailCategory: $('detail-category'),
    detailTitle: $('detail-title'),
    detailDesc: $('detail-desc'),
    detailStar: $('detail-star'),
    detailClose: $('detail-close'),
    varForm: $('var-form'),
    progressBar: $('progress-bar'),
    progressText: $('progress-text'),
    detailTip: $('detail-tip'),
    detailTokens: $('detail-tokens'),
    preview: $('preview'),
    charCount: $('char-count'),
    detailDelete: $('detail-delete'),
    detailEdit: $('detail-edit'),
    detailDuplicate: $('detail-duplicate'),
    detailReset: $('detail-reset'),
    detailCopy: $('detail-copy'),
    editor: $('editor'),
    editorForm: $('editor-form'),
    editorTitle: $('editor-title'),
    editorClose: $('editor-close'),
    editorCancel: $('editor-cancel'),
    categoryOptions: $('category-options'),
    detectedVars: $('detected-vars'),
    toasts: $('toasts'),
  };

  const state = {
    // persisted
    custom: [],
    favorites: [],
    usage: {},
    theme: null,
    sort: 'category',
    // Variable values may contain private store data, so they are never persisted.
    values: {},
    query: '',
    category: 'all',
    view: 'all',
    activeId: null,
    editingId: null,
  };

  // ------------------------------------------------------------------ Persistence
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (Array.isArray(saved.custom)) state.custom = L.normalizeImport(saved.custom, BUILT_IN.map((t) => t.id)).templates;
      if (Array.isArray(saved.favorites)) state.favorites = saved.favorites.filter((id) => typeof id === 'string');
      if (saved.usage && typeof saved.usage === 'object') state.usage = saved.usage;
      if (saved.theme === 'light' || saved.theme === 'dark') state.theme = saved.theme;
      if (['category', 'name', 'popular', 'recent'].includes(saved.sort)) state.sort = saved.sort;
    } catch (err) {
      console.warn('Could not read saved dashboard data; starting fresh.', err);
    }
  }

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ custom: state.custom, favorites: state.favorites, usage: state.usage, theme: state.theme, sort: state.sort })
      );
    } catch (err) {
      showToast('Could not save to local storage. Changes will be lost when you close the page.', { type: 'error' });
    }
  }

  // ------------------------------------------------------------------ Data helpers
  function allTemplates() {
    return BUILT_IN.concat(state.custom.map((t) => Object.assign({}, t, { builtIn: false })));
  }

  function findTemplate(id) {
    return allTemplates().find((t) => t.id === id) || null;
  }

  function isFavorite(id) {
    return state.favorites.includes(id);
  }

  function categories() {
    const counts = new Map();
    for (const t of allTemplates()) counts.set(t.category, (counts.get(t.category) || 0) + 1);
    return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }

  // ------------------------------------------------------------------ Rendering
  function render() {
    if (state.category !== 'all' && !categories().some((c) => c.name === state.category)) state.category = 'all';
    renderSidebar();
    renderKpis();
    renderGrid();
  }

  function navButton(attrs, current, iconHtml, label, count) {
    return (
      '<li><button type="button" class="nav-item" ' + attrs + ' aria-current="' + current + '">' +
      iconHtml + '<span>' + esc(label) + '</span><span class="count">' + count + '</span></button></li>'
    );
  }

  function renderSidebar() {
    const all = allTemplates();
    const counts = {
      all: all.length,
      favorites: all.filter((t) => isFavorite(t.id)).length,
      recent: all.filter((t) => state.usage[t.id] && state.usage[t.id].lastUsed).length,
      custom: state.custom.length,
    };
    const viewIcons = { all: 'grid', favorites: 'star', recent: 'clock', custom: 'user' };
    els.viewNav.innerHTML = Object.keys(VIEW_LABELS)
      .map((v) => navButton('data-view="' + v + '"', state.view === v, icon(viewIcons[v]), VIEW_LABELS[v], counts[v]))
      .join('');

    els.categoryNav.innerHTML =
      navButton('data-category="all"', state.category === 'all', '<span class="dot" style="--c: var(--muted)"></span>', 'All categories', all.length) +
      categories()
        .map((c) =>
          navButton(
            'data-category="' + esc(c.name) + '"',
            state.category === c.name,
            '<span class="dot" style="--c: ' + L.categoryColor(c.name) + '"></span>',
            c.name,
            c.count
          )
        )
        .join('');
  }

  function renderKpis() {
    const s = L.computeStats(allTemplates(), state.favorites, state.usage);
    const cards = [
      { label: 'Templates', icon: 'grid', color: '#2f81f7', value: s.total, sub: s.builtIn + ' built-in · ' + s.custom + ' custom' },
      { label: 'Categories', icon: 'layers', color: '#a371f7', value: s.categories, sub: 'Retail management tasks' },
      { label: 'Favorites', icon: 'star', color: '#c69026', value: s.favorites, sub: s.favorites ? 'Pinned for quick access' : 'Star a template to pin it' },
      {
        label: 'Prompts copied',
        icon: 'trend',
        color: '#2da44e',
        value: s.copies,
        sub: s.copies ? 'Across ' + s.usedTemplates + (s.usedTemplates === 1 ? ' template' : ' templates') : 'Copy a prompt to start tracking',
      },
      {
        label: 'Most used',
        icon: 'trophy',
        color: '#e16f24',
        value: s.top ? s.top.title : '—',
        sub: s.top ? 'Copied ' + s.top.count + '×' : 'No usage yet',
        small: true,
      },
    ];
    els.kpis.innerHTML = cards
      .map(
        (c) =>
          '<div class="kpi" style="--c: ' + c.color + '">' +
          '<div class="kpi-label"><span class="kpi-icon">' + icon(c.icon, 15) + '</span>' + c.label + '</div>' +
          '<div class="kpi-value' + (c.small ? ' small' : '') + '" title="' + esc(c.value) + '">' + esc(c.value) + '</div>' +
          '<div class="kpi-sub">' + esc(c.sub) + '</div></div>'
      )
      .join('');
  }

  function renderToolbar(count) {
    $('collection-title').textContent = state.query ? 'Search results' : VIEW_LABELS[state.view];
    $('filter-label').textContent = state.category !== 'all' ? 'Filters: ' + state.category
      : state.view !== 'all' ? 'Filters: ' + VIEW_LABELS[state.view] : 'Library filters';
    els.resultCount.textContent = count + (count === 1 ? ' template' : ' templates');
    const chips = [];
    if (state.query) chips.push({ key: 'query', label: 'Search: “' + state.query + '”' });
    if (state.view !== 'all') chips.push({ key: 'view', label: VIEW_LABELS[state.view] });
    if (state.category !== 'all') chips.push({ key: 'category', label: state.category });
    els.activeFilters.innerHTML = chips
      .map(
        (c) =>
          '<span class="chip">' + esc(c.label) +
          '<button type="button" data-clear="' + c.key + '" aria-label="Remove filter: ' + esc(c.label) + '">' + icon('x', 12) + '</button></span>'
      )
      .join('');
    els.sort.value = state.view === 'recent' ? 'recent' : state.sort;
    els.sort.disabled = state.view === 'recent';
  }

  function cardHtml(t) {
    const vars = L.extractVariables(t.body);
    const copies = (state.usage[t.id] && state.usage[t.id].count) || 0;
    const fav = isFavorite(t.id);
    const tags = (t.tags || []).length ? '<ul class="tags">' + t.tags.map((tag) => '<li>' + esc(tag) + '</li>').join('') + '</ul>' : '';
    return (
      '<article class="card" data-id="' + esc(t.id) + '" style="--c: ' + L.categoryColor(t.category) + '">' +
      '<div class="card-head"><span class="badge">' + esc(t.category) + '</span>' +
      (t.builtIn ? '' : '<span class="pill">Custom</span>') +
      '<button type="button" class="icon-btn star" data-action="favorite" aria-pressed="' + fav + '" ' +
      'aria-label="' + (fav ? 'Remove from favorites: ' : 'Add to favorites: ') + esc(t.title) + '" ' +
      'title="' + (fav ? 'Remove from favorites' : 'Add to favorites') + '">' + icon('star', 18) + '</button></div>' +
      '<h3 class="card-title">' + esc(t.title) + '</h3>' +
      '<p class="card-desc">' + esc(t.description || t.body.split('\n')[0]) + '</p>' +
      tags +
      '<div class="card-foot">' +
      '<span class="meta">' + icon('braces', 14) + (vars.length ? vars.length + (vars.length === 1 ? ' field' : ' fields') : 'Ready to copy') + '</span>' +
      (copies ? '<span class="meta" title="Times copied">Copied ' + copies + '×</span>' : '') +
      '<button type="button" class="card-open" data-action="open" aria-label="Use template: ' + esc(t.title) + '">Use template <span aria-hidden="true">&rarr;</span></button>' +
      '<button type="button" class="icon-btn card-copy" data-action="copy" title="Quick copy" aria-label="Copy prompt: ' + esc(t.title) + '">' + icon('copy', 16) + '</button>' +
      '</div></article>'
    );
  }

  function emptyHtml() {
    const hint =
      state.view === 'favorites' && !state.query
        ? 'Star a template to pin it here.'
        : state.view === 'recent' && !state.query
          ? 'Templates you copy will show up here.'
          : state.view === 'custom' && !state.query
            ? 'Create a template or duplicate a built-in one to customize it.'
            : 'Try a different search term or category.';
    return (
      '<div class="empty">' + icon('search', 28) + '<h2>No templates found</h2><p>' + esc(hint) + '</p>' +
      '<p><button type="button" class="link-btn" data-action="clear-filters">Clear all filters</button></p></div>'
    );
  }

  function renderGrid() {
    const list = L.filterTemplates(allTemplates(), {
      query: state.query,
      category: state.category,
      view: state.view,
      favorites: state.favorites,
      usage: state.usage,
      sort: state.sort,
    });
    renderToolbar(list.length);
    els.grid.innerHTML = list.length ? list.map(cardHtml).join('') : emptyHtml();
  }

  // ------------------------------------------------------------------ Detail dialog
  function openDetail(id) {
    const t = findTemplate(id);
    if (!t) return;
    state.activeId = id;
    renderDetail(t);
    if (!els.detail.open) els.detail.showModal();
    placeToasts();
    const first = els.varForm.querySelector('.var-input');
    (first || els.detailCopy).focus();
  }

  function renderDetail(t) {
    els.detail.style.setProperty('--c', L.categoryColor(t.category));
    els.detailCategory.textContent = t.category;
    els.detailTitle.textContent = t.title;
    els.detailDesc.textContent = t.description || '';
    els.detailDesc.hidden = !t.description;
    renderDetailStar(t);

    const vars = L.extractVariables(t.body);
    els.varForm.innerHTML = vars.length
      ? vars.map((name) => variableField(name)).join('')
      : '<p class="muted">This template has no variables. It is ready to copy.</p>';

    els.detailTip.hidden = !t.tip;
    els.detailTip.innerHTML = t.tip ? icon('bulb') + '<span>' + esc(t.tip) + '</span>' : '';

    const tokens = L.extractCopilotTokens(t.body);
    els.detailTokens.innerHTML = tokens.length
      ? '<div class="tokens"><h3 class="panel-heading">Copilot Chat features used</h3><ul>' +
        tokens.map((x) => '<li><code>' + esc(x.token) + '</code><span class="muted">' + esc(x.description) + '</span></li>').join('') +
        '</ul></div>'
      : '';

    els.detailEdit.hidden = t.builtIn;
    els.detailDelete.hidden = t.builtIn;
    setCopyButton(false);
    updatePreview(t);
  }

  function variableField(name) {
    const id = 'var-' + esc(name);
    const label = esc(L.humanize(name));
    const value = state.values[name] || '';
    const hint = FIELD_HINTS[name];
    const describedBy = hint ? ' aria-describedby="' + id + '-help"' : '';
    const labelHtml = '<label for="' + id + '">' + label + '</label>';
    const control = L.isMultiline(name)
      ? '<textarea id="' + id + '" class="var-input" data-var="' + esc(name) + '"' + describedBy + ' rows="4" spellcheck="false" placeholder="Paste ' + label.toLowerCase() + '…">' + esc(value) + '</textarea>'
      : '<input id="' + id + '" class="var-input" data-var="' + esc(name) + '"' + describedBy + ' type="text" value="' + esc(value) + '" placeholder="' + label + '" />';
    const helpHtml = hint ? '<p id="' + id + '-help" class="field-help muted">' + esc(hint) + '</p>' : '';
    return '<div class="field">' + labelHtml + control + helpHtml + '</div>';
  }

  function renderDetailStar(t) {
    const fav = isFavorite(t.id);
    els.detailStar.setAttribute('aria-pressed', String(fav));
    els.detailStar.setAttribute('aria-label', fav ? 'Remove from favorites' : 'Add to favorites');
    els.detailStar.title = fav ? 'Remove from favorites' : 'Add to favorites';
    els.detailStar.innerHTML = icon('star', 20);
  }

  function updatePreview(t) {
    const vars = L.extractVariables(t.body);
    const filled = vars.length - L.unfilledVariables(t.body, state.values).length;
    els.preview.innerHTML = L.renderPreviewHtml(t.body, state.values);
    els.progressBar.style.setProperty('--p', (vars.length ? (filled / vars.length) * 100 : 100) + '%');
    els.progressText.textContent = vars.length ? filled + ' of ' + vars.length + ' filled' : 'Nothing to fill';
    els.charCount.textContent = L.fillTemplate(t.body, state.values).length.toLocaleString() + ' characters';
  }

  let copyResetTimer = null;
  function setCopyButton(copied) {
    clearTimeout(copyResetTimer);
    els.detailCopy.classList.toggle('btn-copied', copied);
    els.detailCopy.innerHTML = copied ? icon('check') + 'Copied!' : icon('copy') + 'Copy prompt';
    if (copied) copyResetTimer = setTimeout(() => setCopyButton(false), 1800);
  }

  // ------------------------------------------------------------------ Actions
  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      /* fall through to the legacy approach */
    }
    const active = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    (els.detail.open ? els.detail : document.body).appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    ta.remove();
    if (active && active.focus) active.focus();
    return ok;
  }

  async function copyPrompt(id) {
    const t = findTemplate(id);
    if (!t) return;
    const ok = await copyToClipboard(L.fillTemplate(t.body, state.values));
    if (!ok) {
      showToast('Clipboard access was blocked. Select the preview text and copy it manually.', { type: 'error' });
      return;
    }
    const prev = state.usage[id] || { count: 0 };
    state.usage[id] = { count: (prev.count || 0) + 1, lastUsed: Date.now() };
    save();
    render();
    if (els.detail.open && state.activeId === id) setCopyButton(true);

    const missing = L.unfilledVariables(t.body, state.values).length;
    if (missing) {
      showToast('Copied “' + t.title + '” with ' + missing + (missing === 1 ? ' unfilled placeholder' : ' unfilled placeholders'), { type: 'warning' });
    } else {
      showToast('Copied “' + t.title + '”. Paste it into Copilot Chat.', { type: 'success' });
    }
  }

  function toggleFavorite(id) {
    const t = findTemplate(id);
    if (!t) return;
    state.favorites = isFavorite(id) ? state.favorites.filter((f) => f !== id) : state.favorites.concat(id);
    save();
    render();
    if (els.detail.open && state.activeId === id) renderDetailStar(t);
  }

  function deleteTemplate(id) {
    const index = state.custom.findIndex((t) => t.id === id);
    if (index < 0) return;
    const removed = state.custom.splice(index, 1)[0];
    const wasFavorite = isFavorite(id);
    const usage = state.usage[id];
    state.favorites = state.favorites.filter((f) => f !== id);
    delete state.usage[id];
    save();
    if (els.detail.open) els.detail.close();
    render();
    showToast('Deleted “' + removed.title + '”', {
      type: 'info',
      duration: 7000,
      action: {
        label: 'Undo',
        onClick: () => {
          state.custom.splice(Math.min(index, state.custom.length), 0, removed);
          if (wasFavorite) state.favorites.push(id);
          if (usage) state.usage[id] = usage;
          save();
          render();
          showToast('Restored “' + removed.title + '”', { type: 'success' });
        },
      },
    });
  }

  function clearFilters() {
    state.query = '';
    state.category = 'all';
    state.view = 'all';
    els.search.value = '';
    render();
  }

  // ------------------------------------------------------------------ Editor dialog
  function openEditor(opts) {
    const source = opts.id ? findTemplate(opts.id) : opts.from ? findTemplate(opts.from) : null;
    const f = els.editorForm.elements;
    state.editingId = opts.id || null;
    els.editorTitle.textContent = opts.id ? 'Edit template' : opts.from ? 'Duplicate template' : 'New template';
    f.title.value = source ? (opts.from ? source.title + ' (copy)' : source.title) : '';
    f.category.value = source ? source.category : '';
    f.description.value = source ? source.description || '' : '';
    f.tags.value = source ? (source.tags || []).join(', ') : '';
    f.tip.value = source ? source.tip || '' : '';
    f.body.value = source ? source.body : '';
    f.body.setCustomValidity('');
    els.categoryOptions.innerHTML = categories().map((c) => '<option value="' + esc(c.name) + '"></option>').join('');
    updateDetectedVars();

    if (els.detail.open) els.detail.close();
    els.editor.showModal();
    placeToasts();
    f.title.focus();
  }

  function updateDetectedVars() {
    const vars = L.extractVariables(els.editorForm.elements.body.value);
    els.detectedVars.innerHTML = vars.length ? vars.map((v) => '<code>' + esc(v) + '</code>').join(' ') : 'none';
  }

  function saveEditor(event) {
    event.preventDefault();
    const f = els.editorForm.elements;
    if (!f.body.value.trim()) {
      f.body.setCustomValidity('Write the prompt text for this template.');
      f.body.reportValidity();
      return;
    }
    const data = {
      title: f.title.value.trim(),
      category: f.category.value.trim() || 'Custom',
      description: f.description.value.trim(),
      tags: L.parseTags(f.tags.value),
      tip: f.tip.value.trim(),
      body: f.body.value,
    };
    if (!data.title) {
      f.title.reportValidity();
      return;
    }

    let id = state.editingId;
    const index = id ? state.custom.findIndex((t) => t.id === id) : -1;
    if (index >= 0) {
      state.custom[index] = Object.assign({ id }, data);
    } else {
      id = L.createId(new Set(allTemplates().map((t) => t.id)));
      state.custom.push(Object.assign({ id }, data));
    }
    save();
    els.editor.close();
    render();
    showToast(index >= 0 ? 'Saved changes to “' + data.title + '”' : 'Created “' + data.title + '”', { type: 'success' });
    openDetail(id);
  }

  // ------------------------------------------------------------------ Import / export
  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = L.normalizeImport(JSON.parse(String(reader.result)), allTemplates().map((t) => t.id));
        if (!result.templates.length) throw new Error('No valid templates found. Each template needs a "title" and a "body".');
        state.custom = state.custom.concat(result.templates);
        save();
        render();
        const n = result.templates.length;
        showToast(
          'Imported ' + n + (n === 1 ? ' template' : ' templates') + (result.skipped ? ' (' + result.skipped + ' invalid skipped)' : ''),
          { type: 'success' }
        );
      } catch (err) {
        showToast('Import failed: ' + (err instanceof SyntaxError ? 'the file is not valid JSON.' : err.message), { type: 'error' });
      }
    };
    reader.onerror = () => showToast('Could not read that file.', { type: 'error' });
    reader.readAsText(file);
  }

  function exportTemplates() {
    if (!state.custom.length) {
      showToast('Nothing to export yet. Create or duplicate a template first.', { type: 'info' });
      return;
    }
    const payload = { version: 1, exportedAt: new Date().toISOString(), templates: state.custom };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'copilot-prompt-templates.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Exported ' + state.custom.length + (state.custom.length === 1 ? ' template' : ' templates'), { type: 'success' });
  }

  // ------------------------------------------------------------------ Theme
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function effectiveTheme() {
    return state.theme || (darkQuery.matches ? 'dark' : 'light');
  }

  function applyTheme() {
    if (state.theme) document.documentElement.dataset.theme = state.theme;
    else delete document.documentElement.dataset.theme;
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    els.themeBtn.innerHTML = icon(next === 'light' ? 'sun' : 'moon');
    els.themeBtn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    els.themeBtn.title = 'Switch to ' + next + ' theme';
  }

  // ------------------------------------------------------------------ Toasts
  const toastIcons = { success: 'check', warning: 'alert', error: 'alert', info: 'info' };

  function showToast(message, opts) {
    const o = opts || {};
    const type = o.type || 'info';
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = icon(toastIcons[type]) + '<span></span>';
    el.querySelector('span').textContent = message;

    let timer = null;
    const dismiss = () => {
      clearTimeout(timer);
      el.remove();
    };
    if (o.action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = o.action.label;
      btn.addEventListener('click', () => {
        dismiss();
        o.action.onClick();
      });
      el.appendChild(btn);
    }
    while (els.toasts.children.length >= 3) els.toasts.firstElementChild.remove();
    els.toasts.appendChild(el);
    placeToasts();
    timer = setTimeout(dismiss, o.duration || 3500);
  }

  // Everything outside an open modal dialog is inert and painted below its backdrop,
  // so the toast region lives inside the topmost open dialog while one is showing.
  function placeToasts() {
    const open = document.querySelectorAll('dialog[open]');
    const host = open.length ? open[open.length - 1] : document.body;
    if (els.toasts.parentElement !== host) host.appendChild(els.toasts);
  }

  // ------------------------------------------------------------------ Events
  function bindEvents() {
    const filterToggle = $('filter-toggle');
    filterToggle.addEventListener('click', () => {
      filterToggle.setAttribute('aria-expanded', String(filterToggle.getAttribute('aria-expanded') !== 'true'));
    });
    function finishFilterSelection(nav) {
      render();
      if (filterToggle.getClientRects().length) {
        filterToggle.setAttribute('aria-expanded', 'false');
        filterToggle.focus();
      } else {
        nav.querySelector('[aria-current="true"]').focus();
      }
    }
    $('quick-start').addEventListener('click', () => openDetail('sales-daily'));
    els.search.addEventListener('input', () => {
      state.query = els.search.value.trim();
      renderGrid();
    });
    els.search.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.search.value) {
        e.preventDefault();
        els.search.value = '';
        state.query = '';
        renderGrid();
      }
    });

    els.viewNav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view]');
      if (!btn) return;
      state.view = btn.dataset.view;
      finishFilterSelection(els.viewNav);
    });

    els.categoryNav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      const cat = btn.dataset.category;
      state.category = cat === state.category && cat !== 'all' ? 'all' : cat;
      finishFilterSelection(els.categoryNav);
    });

    els.activeFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-clear]');
      if (!btn) return;
      const key = btn.dataset.clear;
      if (key === 'query') {
        state.query = '';
        els.search.value = '';
      } else {
        state[key] = 'all';
      }
      render();
    });

    els.sort.addEventListener('change', () => {
      state.sort = els.sort.value;
      save();
      renderGrid();
    });

    els.grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'clear-filters') return clearFilters();
      const card = btn.closest('.card');
      if (!card) return;
      const id = card.dataset.id;
      if (btn.dataset.action === 'open') openDetail(id);
      else if (btn.dataset.action === 'favorite') toggleFavorite(id);
      else if (btn.dataset.action === 'copy') copyPrompt(id);
    });

    // Detail dialog
    els.varForm.addEventListener('input', (e) => {
      const name = e.target.dataset && e.target.dataset.var;
      if (!name) return;
      state.values[name] = e.target.value;
      const t = findTemplate(state.activeId);
      if (t) updatePreview(t);
    });
    els.varForm.addEventListener('submit', (e) => e.preventDefault());
    els.detailCopy.addEventListener('click', () => copyPrompt(state.activeId));
    els.detailStar.addEventListener('click', () => toggleFavorite(state.activeId));
    els.detailClose.addEventListener('click', () => els.detail.close());
    els.detailEdit.addEventListener('click', () => openEditor({ id: state.activeId }));
    els.detailDuplicate.addEventListener('click', () => openEditor({ from: state.activeId }));
    els.detailDelete.addEventListener('click', () => deleteTemplate(state.activeId));
    els.detailReset.addEventListener('click', () => {
      const t = findTemplate(state.activeId);
      if (!t) return;
      L.extractVariables(t.body).forEach((name) => delete state.values[name]);
      renderDetail(t);
      const first = els.varForm.querySelector('.var-input');
      if (first) first.focus();
    });
    els.detail.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        copyPrompt(state.activeId);
      }
    });
    els.detail.addEventListener('close', () => {
      state.activeId = null;
      setCopyButton(false);
    });

    // Editor dialog
    els.editorForm.addEventListener('submit', saveEditor);
    els.editorForm.elements.body.addEventListener('input', () => {
      els.editorForm.elements.body.setCustomValidity('');
      updateDetectedVars();
    });
    els.editorCancel.addEventListener('click', () => els.editor.close());
    els.editorClose.addEventListener('click', () => els.editor.close());

    // Close dialogs when clicking the backdrop; keep toasts visible after a dialog closes
    [els.detail, els.editor].forEach((dialog) => {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', placeToasts);
    });

    // Header actions
    els.newBtn.addEventListener('click', () => openEditor({}));
    els.importBtn.addEventListener('click', () => els.importFile.click());
    els.importFile.addEventListener('change', () => {
      const file = els.importFile.files && els.importFile.files[0];
      if (file) importFile(file);
      els.importFile.value = '';
    });
    els.exportBtn.addEventListener('click', exportTemplates);
    els.themeBtn.addEventListener('click', () => {
      state.theme = effectiveTheme() === 'dark' ? 'light' : 'dark';
      save();
      applyTheme();
    });
    darkQuery.addEventListener('change', applyTheme);

    // "/" focuses search from anywhere outside a text field
    document.addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      e.preventDefault();
      els.search.focus();
    });
  }

  // ------------------------------------------------------------------ Init
  function init() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = icon(el.dataset.icon, el.classList.contains('brand-logo') ? 20 : 16);
    });
    els.detailClose.innerHTML = icon('x', 18);
    els.editorClose.innerHTML = icon('x', 18);
    load();
    applyTheme();
    bindEvents();
    render();
  }

  init();
})();
