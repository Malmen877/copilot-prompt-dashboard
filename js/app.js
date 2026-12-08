(function () {
  'use strict';

  const L = window.PromptLib;
  const STORAGE_KEY = 'copilot-prompt-dashboard:v1';
  const BUILT_IN = window.DEFAULT_TEMPLATES.map((t) => Object.assign({}, t, { builtIn: true }));
  const VIEW_LABELS = { all: 'Alla mallar', favorites: 'Favoriter', recent: 'Senast använda', custom: 'Mina mallar' };
  const esc = L.escapeHtml;

  const FIELD_HINTS = {
    försäljningsdata: 'Om något saknas i rapporten kan du lägga till datum, belopp, valuta eller hur returer räknas här.',
    jämförelsedata: 'Ta med datum och samma definitioner för båda perioderna. Skriv om ett jämförbart underlag saknas.',
    butiksuppgifter: 'Ange period, valuta och händelser som påverkat handeln. Utelämna uppgifter om enskilda kunder och medarbetare.',
    rapportperiod: 'Ange första och sista datum, till exempel 2026-12-07 till 2026-12-13.',
    kolumnförklaringar: 'Vad betyder varje rad och kolumn? Ange förväntade datum och om returer och moms ingår.',
    öppettider: 'Ta med datum, tidszon och arbetsmoment före öppning och efter stängning.',
    bemanningskrav: 'Ange tidsintervall, roller och minsta antal personer per roll. Ta med öppning och stängning.',
    tillgänglighet: 'Använd koder som P01. Ange tider, behörigheter och avtalade timmar, men inga namn eller personliga skäl.',
    schemaregler: 'Skilj bindande krav på rast, vila, passlängd, arbetstid och övertid från önskemål.',
    schemautkast: 'Ange datum, personalkod, roll, start, slut och raster. Markera vilka raster som är betalda.',
    personalbudget: 'Ange godkända timmar, valuta och schablonkostnad per roll. Ta inte med individuella löner.',
    enkätunderlag: 'Använd godkända sammanställningar eller avidentifierad återkoppling med antal svarande. Ta bort igenkännbara detaljer.',
    tidigare_enkätunderlag: 'Ange antal svarande, frågeformulering och skala i förra omgången. Koppla inte ihop enskilda svar.',
    enkätuppgifter: 'Ange datum, frågor, skalor, antal tillfrågade och svarande samt hur enkäten genomfördes.',
    minsta_gruppstorlek: 'Ange organisationens godkända gräns för redovisning. En antalsgräns garanterar inte anonymitet.',
    bemanningslucka: 'Ange bara datum, tid och roll. Utelämna hälsouppgifter och personliga skäl till frånvaro.',
    returdata: 'Använd summerade returer per datum, artikel eller varugrupp. Ta bort kunduppgifter, ordernummer och identifierande fritext.',
    lagerdata: 'Ange artikel eller varugrupp, datum, lagerstatus och tidsintervall. Ta bort order- och kunduppgifter.',
    varukombinationer: 'Använd aggregerade artikelpar och antal köp. Klistra inte in kvitton, order-id eller kunduppgifter.',
    butiksjämförelse: 'Använd anonymiserade butikskoder och jämförbara perioder. Ange mått och nämnare per butik.',
    kassarapport: 'Klistra in summerade belopp per datum och kategori. Ta bort transaktions-id och kort- eller kunduppgifter.',
    betalningssummering: 'Ange summerat belopp per betalningssätt och eventuell insättning. Inga kortnummer eller transaktions-id.',
    eventuppgifter: 'Ange datum, tider, kända aktiviteter, leveranser och uppskattade arbetsmoment.',
    efterfrågedata: 'Ange jämförbart kundflöde, tidsintervall och arbetsmoment. Markera uppskattningar tydligt.',
    utbildningsbehov: 'Ange utbildning, längd, nödvändiga roller eller behörigheter och möjliga tider.',
    arbetslista: 'Ange uppgift, uppskattad tidsåtgång, deadline, beroenden och nödvändig roll.',
    kompetensmatris: 'Använd personalkoder och endast bekräftade behörigheter per roll.',
    högsäsongperiod: 'Ange säsong och datumintervall, till exempel Black Week 2026 eller veckorna 47–49.',
    överlämningspunkter: 'Ange operativa punkter, ansvarig roll och ungefärlig tidsåtgång. Utelämna person- och kundärenden.',
    planerade_timmar: 'Ange summerade timmar per datum, roll eller personalkod och samma period som utfallet.',
    arbetade_timmar: 'Ange summerade timmar på samma nivå och period som planeringen. Utelämna löner och personalakter.',
    tidsregler: 'Beskriv hur betalda raster, frånvaro, avrundning och periodgränser räknas.',
    stämpeldata: 'Ange personalkod, datum, tid och om det är en in- eller utstämpling. Ta inte med namn.',
    avvikelsedata: 'Ange ändringens datum, personalkod, nya tider och om ändringen har godkänts. Utelämna privata skäl.',
    enkätfrågor: 'Klistra in frågeformuleringar, svarsalternativ och skala. Ta inte med enskilda svar.',
    svarsantal: 'Ange endast antal inbjudna, svarande och fullständiga svar; inga namn eller svar per person.',
    delningsutkast: 'Klistra in ett avidentifierat utkast med sammanställda resultat. Ta bort namn och igenkännbara exempel.',
    introduktionsplan: 'Beskriv introduktionsmoment, material och lärandemål utan uppgifter om enskilda medarbetare.',
    kommunikationsrutiner: 'Beskriv godkända rutiner och informationskanaler. Klistra inte in privata meddelanden eller chattloggar.',
    uppföljningsåtgärd: 'Ange beslutad åtgärd, ansvarig roll, datum och vad som faktiskt genomförts.',
    uppföljningsresultat: 'Ange aggregerade resultat, antal svarande och frågeformuleringar för respektive mätning.',
    mötesramar: 'Ange syfte, lämplig gruppnivå, mötestid och praktiska ramar utan deltagarnamn.',
    konfidentiell_rutin: 'Beskriv organisationens godkända konfidentiella kontaktväg. Lägg inte in personärenden här.',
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

  function clearSavedData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      showToast('Webbläsaren blockerade rensningen. Ta bort webbplatsens lagrade data i webbläsarinställningarna.', {
        type: 'error',
        duration: 7000,
      });
      return;
    }

    state.custom = [];
    state.favorites = [];
    state.usage = {};
    state.theme = null;
    state.sort = 'category';
    state.values = {};
    state.query = '';
    state.category = 'all';
    state.view = 'all';
    els.search.value = '';
    applyTheme();
    render();
    els.clearDataDialog.close();
    showToast('Sparade mallar, favoriter och användningshistorik har rensats.', { type: 'success' });
  }

  const $ = (id) => document.getElementById(id);
  const els = {
    search: $('search'),
    importBtn: $('import-btn'),
    importFile: $('import-file'),
    exportBtn: $('export-btn'),
    clearDataBtn: $('clear-data-btn'),
    clearDataDialog: $('clear-data-dialog'),
    clearDataClose: $('clear-data-close'),
    clearDataCancel: $('clear-data-cancel'),
    clearDataConfirm: $('clear-data-confirm'),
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
      console.warn('Det gick inte att läsa sparade uppgifter. Biblioteket öppnas utan dem.', err);
    }
  }

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ custom: state.custom, favorites: state.favorites, usage: state.usage, theme: state.theme, sort: state.sort })
      );
    } catch (err) {
      showToast('Det gick inte att spara i webbläsaren. Ändringarna finns kvar tillfälligt; exportera egna mallar innan du lämnar sidan.', {
        type: 'error',
        duration: 7000,
        action: state.custom.length ? { label: 'Exportera mallar', onClick: exportTemplates } : undefined,
      });
    }
  }

  // ------------------------------------------------------------------ Data helpers
  function templateValues(id) {
    return state.values[id] || {};
  }

  function blankFieldText(t) {
    return t.builtIn ? 'se underlaget' : undefined;
  }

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
    return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, 'sv'));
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
      navButton('data-category="all"', state.category === 'all', '<span class="dot" style="--c: var(--muted)"></span>', 'Alla kategorier', all.length) +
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
      { label: 'Mallar', icon: 'grid', value: s.total, sub: 'Inbyggda: ' + s.builtIn + ' · Egna: ' + s.custom },
      { label: 'Kategorier', icon: 'layers', value: s.categories, sub: 'Arbetsområden i butiken' },
      { label: 'Favoriter', icon: 'star', value: s.favorites, sub: s.favorites ? 'Sparade för snabb åtkomst' : 'Stjärnmarkera en mall för att spara den' },
      {
        label: 'Kopierade instruktioner',
        icon: 'trend',
        value: s.copies,
        sub: s.copies ? 'Från ' + s.usedTemplates + (s.usedTemplates === 1 ? ' mall' : ' mallar') : 'Kopiera en instruktion för att börja',
      },
      {
        label: 'Mest använd',
        icon: 'trophy',
        value: s.top ? s.top.title : '—',
        sub: s.top ? 'Antal kopieringar: ' + s.top.count : 'Ännu inte använd',
        small: true,
      },
    ];
    els.kpis.innerHTML = cards
      .map(
        (c) =>
          '<div class="kpi">' +
          '<div class="kpi-label"><span class="kpi-icon">' + icon(c.icon, 15) + '</span>' + c.label + '</div>' +
          '<div class="kpi-value' + (c.small ? ' small' : '') + '" title="' + esc(c.value) + '">' + esc(c.value) + '</div>' +
          '<div class="kpi-sub">' + esc(c.sub) + '</div></div>'
      )
      .join('');
  }

  function renderToolbar(count) {
    $('collection-title').textContent = state.query ? 'Sökresultat' : VIEW_LABELS[state.view];
    $('filter-label').textContent = state.category !== 'all' ? 'Filter: ' + state.category
      : state.view !== 'all' ? 'Filter: ' + VIEW_LABELS[state.view] : 'Filtrera biblioteket';
    els.resultCount.textContent = count + (count === 1 ? ' mall' : ' mallar');
    const chips = [];
    if (state.query) chips.push({ key: 'query', label: 'Sökning: ”' + state.query + '”' });
    if (state.view !== 'all') chips.push({ key: 'view', label: VIEW_LABELS[state.view] });
    if (state.category !== 'all') chips.push({ key: 'category', label: state.category });
    els.activeFilters.innerHTML = chips
      .map(
        (c) =>
          '<span class="chip">' + esc(c.label) +
          '<button type="button" data-clear="' + c.key + '" aria-label="Ta bort filter: ' + esc(c.label) + '">' + icon('x', 12) + '</button></span>'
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
      (t.builtIn ? '' : '<span class="pill">Egen</span>') +
      '<button type="button" class="icon-btn star" data-action="favorite" aria-pressed="' + fav + '" ' +
      'aria-label="' + (fav ? 'Ta bort från favoriter: ' : 'Lägg till i favoriter: ') + esc(t.title) + '" ' +
      'title="' + (fav ? 'Ta bort från favoriter' : 'Lägg till i favoriter') + '">' + icon('star', 18) + '</button></div>' +
      '<h3 class="card-title">' + esc(t.title) + '</h3>' +
      '<p class="card-desc">' + esc(t.description || t.body.split('\n')[0]) + '</p>' +
      tags +
      '<div class="card-foot">' +
      '<span class="meta">' + icon('braces', 14) + (t.builtIn ? 'PDF / Excel' : vars.length ? vars.length + ' fält' : 'Klar att kopiera') + '</span>' +
      (copies ? '<span class="meta" title="Antal kopieringar">Kopierad ' + copies + '×</span>' : '') +
      '<button type="button" class="card-open" data-action="open" aria-label="Öppna mall: ' + esc(t.title) + '">Öppna mall <span aria-hidden="true">&rarr;</span></button>' +
      '<button type="button" class="icon-btn card-copy" data-action="copy" title="Snabbkopiera" aria-label="Kopiera instruktion: ' + esc(t.title) + '">' + icon('copy', 16) + '</button>' +
      '</div></article>'
    );
  }

  function emptyHtml() {
    const hint =
      state.view === 'favorites' && !state.query
        ? 'Stjärnmarkera en mall så hittar du den här.'
        : state.view === 'recent' && !state.query
          ? 'Här visas de mallar som du har kopierat.'
          : state.view === 'custom' && !state.query
            ? 'Skapa en egen mall eller duplicera en av de inbyggda mallarna.'
            : 'Prova ett annat sökord eller välj en annan kategori.';
    return (
      '<div class="empty">' + icon('search', 28) + '<h2>Inga mallar hittades</h2><p>' + esc(hint) + '</p>' +
      '<p><button type="button" class="link-btn" data-action="clear-filters">Rensa alla filter</button></p></div>'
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
    $('field-options').open = !t.builtIn;
    if (!els.detail.open) els.detail.showModal();
    placeToasts();
    const first = els.varForm.querySelector('.var-input');
    (t.builtIn ? els.detailTitle : first || els.detailCopy).focus();
  }

  function renderDetail(t) {
    els.detail.style.setProperty('--c', L.categoryColor(t.category));
    els.detailCategory.textContent = t.category;
    els.detailTitle.textContent = t.title;
    els.detailDesc.textContent = t.description || '';
    els.detailDesc.hidden = !t.description;
    renderDetailStar(t);

    const vars = L.extractVariables(t.body);
    $('field-options').hidden = !vars.length;
    $('field-summary').textContent = t.builtIn ? 'Lägg till uppgifter som saknas i filen (valfritt)' : 'Fyll i mallens fält';
    els.varForm.innerHTML = vars.length
      ? vars.map((name) => variableField(name, t.id)).join('')
      : '<p class="muted">Mallen har inga fält att fylla i. Du kan kopiera instruktionen direkt.</p>';

    els.detailTip.hidden = !t.tip;
    els.detailTip.innerHTML = t.tip ? icon('bulb') + '<span>' + esc(t.tip) + '</span>' : '';

    const tokens = L.extractCopilotTokens(t.body);
    els.detailTokens.innerHTML = tokens.length
      ? '<div class="tokens"><h3 class="panel-heading">GitHub-kommandon i en egen mall</h3>' +
        '<p class="field-help muted">Dessa kommandon hör till GitHub Copilot, inte Microsoft Copilot Chat. Ersätt dem med vanliga instruktioner och klistra in det underlag som behövs.</p><ul>' +
        tokens.map((x) => '<li><code>' + esc(x.token) + '</code><span class="muted">' + esc(x.description) + '</span></li>').join('') +
        '</ul></div>'
      : '';

    els.detailEdit.hidden = t.builtIn;
    els.detailDelete.hidden = t.builtIn;
    setCopyButton(false);
    updatePreview(t);
  }

  function variableField(name, templateId) {
    const id = 'var-' + esc(name);
    const label = esc(L.humanize(name));
    const value = templateValues(templateId)[name] || '';
    const hint = FIELD_HINTS[name];
    const describedBy = hint ? ' aria-describedby="' + id + '-help"' : '';
    const labelHtml = '<label for="' + id + '">' + label + '</label>';
    const control = L.isMultiline(name)
      ? '<textarea id="' + id + '" class="var-input" data-var="' + esc(name) + '"' + describedBy + ' rows="4" spellcheck="false" placeholder="Klistra in ' + label.toLowerCase() + ' …">' + esc(value) + '</textarea>'
      : '<input id="' + id + '" class="var-input" data-var="' + esc(name) + '"' + describedBy + ' type="text" value="' + esc(value) + '" placeholder="' + label + '" />';
    const helpHtml = hint ? '<p id="' + id + '-help" class="field-help muted">' + esc(hint) + '</p>' : '';
    return '<div class="field">' + labelHtml + control + helpHtml + '</div>';
  }

  function renderDetailStar(t) {
    const fav = isFavorite(t.id);
    els.detailStar.setAttribute('aria-pressed', String(fav));
    els.detailStar.title = fav ? 'Ta bort från favoriter' : 'Lägg till i favoriter';
    els.detailStar.setAttribute('aria-label', els.detailStar.title);
    els.detailStar.innerHTML = icon('star', 20);
  }

  function updatePreview(t) {
    const vars = L.extractVariables(t.body);
    const values = templateValues(t.id);
    const filled = vars.length - L.unfilledVariables(t.body, values).length;
    els.detailReset.hidden = !filled;
    els.preview.innerHTML = L.renderPreviewHtml(t.body, values, blankFieldText(t));
    els.progressBar.style.setProperty('--p', (vars.length ? (filled / vars.length) * 100 : 100) + '%');
    els.progressText.textContent = vars.length ? 'Ifyllda fält: ' + filled + ' av ' + vars.length : 'Inga fält att fylla i';
    els.charCount.textContent = els.preview.textContent.length.toLocaleString('sv-SE') + ' tecken';
  }

  let copyResetTimer = null;
  function setCopyButton(copied) {
    clearTimeout(copyResetTimer);
    els.detailCopy.classList.toggle('btn-copied', copied);
    els.detailCopy.innerHTML = copied ? icon('check') + 'Kopierat!' : icon('copy') + 'Kopiera instruktion';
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
    const values = templateValues(id);
    const ok = await copyToClipboard(L.fillTemplate(t.body, values, blankFieldText(t)));
    if (!ok) {
      showToast('Åtkomst till urklipp blockerades. Markera texten i förhandsvisningen och kopiera den själv.', { type: 'error' });
      return;
    }
    const prev = state.usage[id] || { count: 0 };
    state.usage[id] = { count: (prev.count || 0) + 1, lastUsed: Date.now() };
    save();
    render();
    if (els.detail.open && state.activeId === id) setCopyButton(true);

    const missing = L.unfilledVariables(t.body, values).length;
    if (t.builtIn) {
      showToast('Instruktionen är kopierad. Klistra in den i Copilot Chat och bifoga din PDF eller Excel-fil där.', { type: 'success' });
    } else if (missing) {
      showToast('Kopierade ”' + t.title + '”. Antal tomma fält: ' + missing + '.', { type: 'warning' });
    } else {
      showToast('Kopierade ”' + t.title + '”. Klistra in instruktionen i Microsoft Copilot Chat.', { type: 'success' });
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
    delete state.values[id];
    save();
    if (els.detail.open) els.detail.close();
    render();
    showToast('Tog bort ”' + removed.title + '”', {
      type: 'info',
      duration: 7000,
      action: {
        label: 'Ångra',
        onClick: () => {
          state.custom.splice(Math.min(index, state.custom.length), 0, removed);
          if (wasFavorite) state.favorites.push(id);
          if (usage) state.usage[id] = usage;
          save();
          render();
          showToast('Återställde ”' + removed.title + '”', { type: 'success' });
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
    els.editorTitle.textContent = opts.id ? 'Redigera mall' : opts.from ? 'Duplicera mall' : 'Ny mall';
    f.title.value = source ? (opts.from ? source.title + ' (kopia)' : source.title) : '';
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
    els.detectedVars.innerHTML = vars.length ? vars.map((v) => '<code>' + esc(v) + '</code>').join(' ') : 'inga';
  }

  function saveEditor(event) {
    event.preventDefault();
    const f = els.editorForm.elements;
    if (!f.body.value.trim()) {
      f.body.setCustomValidity('Skriv en instruktion för mallen.');
      f.body.reportValidity();
      return;
    }
    const data = {
      title: f.title.value.trim(),
      category: f.category.value.trim() || 'Egen',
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
      delete state.values[id];
    } else {
      id = L.createId(new Set(allTemplates().map((t) => t.id)));
      state.custom.push(Object.assign({ id }, data));
    }
    save();
    els.editor.close();
    render();
    showToast((index >= 0 ? 'Sparade ändringarna i ”' : 'Skapade ”') + data.title + '”', { type: 'success' });
    openDetail(id);
  }

  // ------------------------------------------------------------------ Import / export
  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = L.normalizeImport(JSON.parse(String(reader.result)), allTemplates().map((t) => t.id));
        if (!result.templates.length) throw new Error('Inga giltiga mallar hittades. Varje mall behöver fälten ”title” och ”body”.');
        state.custom = state.custom.concat(result.templates);
        save();
        render();
        const n = result.templates.length;
        showToast(
          'Importerade ' + n + (n === 1 ? ' mall' : ' mallar') + (result.skipped ? '. Ogiltiga poster som hoppades över: ' + result.skipped : ''),
          { type: 'success' }
        );
      } catch (err) {
        showToast(
          'Importen misslyckades: ' + (err instanceof SyntaxError
            ? 'filen innehåller inte giltig JSON. Kontrollera filen och välj den igen.'
            : err.message + ' Kontrollera filen och välj den igen.'),
          { type: 'error', duration: 7000, action: { label: 'Välj fil', onClick: () => els.importFile.click() } }
        );
      }
    };
    reader.onerror = () => showToast('Det gick inte att läsa filen. Kontrollera filen och välj den igen.', {
      type: 'error',
      duration: 7000,
      action: { label: 'Välj fil', onClick: () => els.importFile.click() },
    });
    reader.readAsText(file);
  }

  function exportTemplates() {
    if (!state.custom.length) {
      showToast('Det finns inga egna mallar att exportera. Skapa eller duplicera en mall först.', { type: 'info' });
      return;
    }
    const payload = { version: 1, exportedAt: new Date().toISOString(), templates: state.custom };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'butiksindex-mallar.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Exporterade ' + state.custom.length + (state.custom.length === 1 ? ' mall' : ' mallar'), { type: 'success' });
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
    els.themeBtn.title = next === 'light' ? 'Byt till ljust tema' : 'Byt till mörkt tema';
    els.themeBtn.setAttribute('aria-label', els.themeBtn.title);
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
      if (!state.values[state.activeId]) state.values[state.activeId] = {};
      state.values[state.activeId][name] = e.target.value;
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
      delete state.values[t.id];
      renderDetail(t);
      const first = els.varForm.querySelector('.var-input');
      ($('field-options').open && first ? first : els.detailCopy).focus();
    });
    els.detail.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        copyPrompt(state.activeId);
      }
    });
    els.detail.addEventListener('close', () => {
      if (els.detail.open) return;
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
    [els.detail, els.editor, els.clearDataDialog].forEach((dialog) => {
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
    els.clearDataBtn.addEventListener('click', () => {
      els.clearDataDialog.showModal();
      placeToasts();
      els.clearDataConfirm.focus();
    });
    els.clearDataClose.addEventListener('click', () => els.clearDataDialog.close());
    els.clearDataCancel.addEventListener('click', () => els.clearDataDialog.close());
    els.clearDataConfirm.addEventListener('click', clearSavedData);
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
