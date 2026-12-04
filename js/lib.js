/*
 * Pure, DOM-free helpers used by the dashboard. Loaded as a classic script in
 * the browser (window.PromptLib) and via require() in the Node test suite.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PromptLib = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VAR_RE = /\{\{\s*([A-Za-z][\w-]*)\s*\}\}/g;

  const COPILOT_TOKENS = {
    '/explain': 'Slash command: explains how the selected code works.',
    '/fix': 'Slash command: proposes a fix for problems in the selected code.',
    '/tests': 'Slash command: generates unit tests for the selected code.',
    '/doc': 'Slash command: adds documentation comments to the selected code.',
    '@workspace': 'Chat participant: answers using context from your whole workspace.',
    '@terminal': 'Chat participant: answers questions about the integrated terminal.',
    '@github': 'Chat participant: uses GitHub skills such as issues, pull requests and repositories.',
    '#selection': 'Chat variable: attaches the current editor selection as context.',
    '#codebase': 'Chat variable: searches your codebase for relevant context.',
  };

  const TOKEN_RE = new RegExp(
    '(^|[\\s(])(' +
      Object.keys(COPILOT_TOKENS)
        .map((t) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'))
        .join('|') +
      ')(?=$|[\\s.,:;!?)])',
    'gm'
  );

  const CATEGORY_COLORS = {
    'Code Generation': '#2f81f7',
    Refactoring: '#a371f7',
    Testing: '#2da44e',
    Debugging: '#e5534b',
    Documentation: '#1b9e9e',
    'Code Review': '#e16f24',
    Security: '#db61a2',
    Performance: '#c69026',
    'Git & PRs': '#6e7bf2',
    Learning: '#0fa3c4',
    Architecture: '#768390',
  };
  const PALETTE = ['#2f81f7', '#a371f7', '#2da44e', '#e5534b', '#1b9e9e', '#e16f24', '#db61a2', '#c69026', '#6e7bf2', '#0fa3c4'];

  const MULTILINE_HINT = /code|snippet|error|log|diff|context|details|requirements|stack|schema|output|flow|conflict|task|constraints|changes|criteria|notes/i;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hasValue(values, name) {
    const v = values && values[name];
    return typeof v === 'string' && v.trim() !== '';
  }

  /** Unique variable names in order of first appearance. */
  function extractVariables(body) {
    const seen = new Set();
    for (const m of String(body).matchAll(VAR_RE)) seen.add(m[1]);
    return Array.from(seen);
  }

  /** Replaces filled placeholders; blank or missing values keep their {{placeholder}}. */
  function fillTemplate(body, values) {
    return String(body).replace(VAR_RE, (match, name) => (hasValue(values, name) ? values[name] : match));
  }

  function unfilledVariables(body, values) {
    return extractVariables(body).filter((name) => !hasValue(values, name));
  }

  function extractCopilotTokens(body) {
    const found = new Set();
    for (const m of String(body).matchAll(TOKEN_RE)) found.add(m[2]);
    return Array.from(found).map((token) => ({ token, description: COPILOT_TOKENS[token] }));
  }

  function highlightTokens(escapedText) {
    return escapedText.replace(TOKEN_RE, '$1<span class="cp-token">$2</span>');
  }

  /** Safe HTML for the live preview: filled values, empty placeholders and Copilot tokens are wrapped. */
  function renderPreviewHtml(body, values) {
    const text = String(body);
    let html = '';
    let last = 0;
    for (const m of text.matchAll(VAR_RE)) {
      html += highlightTokens(escapeHtml(text.slice(last, m.index)));
      html += hasValue(values, m[1])
        ? '<span class="var-filled" title="' + escapeHtml(humanize(m[1])) + '">' + escapeHtml(values[m[1]]) + '</span>'
        : '<mark class="var-empty">' + escapeHtml(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    return html + highlightTokens(escapeHtml(text.slice(last)));
  }

  function humanize(name) {
    const words = String(name).replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim().toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  function isMultiline(name) {
    return MULTILINE_HINT.test(name);
  }

  function categoryColor(category) {
    if (CATEGORY_COLORS[category]) return CATEGORY_COLORS[category];
    let hash = 0;
    for (const ch of String(category)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return PALETTE[hash % PALETTE.length];
  }

  function parseTags(input) {
    const list = Array.isArray(input) ? input : typeof input === 'string' ? input.split(',') : [];
    const seen = new Set();
    const tags = [];
    for (const raw of list) {
      if (typeof raw !== 'string') continue;
      const tag = raw.trim();
      if (!tag || seen.has(tag.toLowerCase())) continue;
      seen.add(tag.toLowerCase());
      tags.push(tag);
    }
    return tags.slice(0, 10);
  }

  function createId(taken) {
    let id;
    do {
      id = 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    } while (taken && taken.has(id));
    return id;
  }

  function usageOf(usage, id) {
    const u = usage && usage[id];
    return { count: (u && u.count) || 0, lastUsed: (u && u.lastUsed) || 0 };
  }

  /**
   * opts: { query, category ('all' | name), view ('all' | 'favorites' | 'recent' | 'custom'),
   *         favorites: string[], usage: { [id]: { count, lastUsed } },
   *         sort ('category' | 'name' | 'popular' | 'recent') }
   * The 'recent' view always sorts by most recent use.
   */
  function filterTemplates(templates, opts) {
    const o = Object.assign({ query: '', category: 'all', view: 'all', favorites: [], usage: {}, sort: 'category' }, opts);
    const favorites = new Set(o.favorites);
    const terms = String(o.query).toLowerCase().split(/\s+/).filter(Boolean);

    const list = templates.filter((t) => {
      if (o.category !== 'all' && t.category !== o.category) return false;
      if (o.view === 'favorites' && !favorites.has(t.id)) return false;
      if (o.view === 'custom' && t.builtIn) return false;
      if (o.view === 'recent' && !usageOf(o.usage, t.id).lastUsed) return false;
      if (!terms.length) return true;
      const haystack = [t.title, t.description, t.category, (t.tags || []).join(' '), t.body].join(' ').toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });

    const byName = (a, b) => a.title.localeCompare(b.title);
    const sorters = {
      category: (a, b) => a.category.localeCompare(b.category) || byName(a, b),
      name: byName,
      popular: (a, b) => usageOf(o.usage, b.id).count - usageOf(o.usage, a.id).count || byName(a, b),
      recent: (a, b) => usageOf(o.usage, b.id).lastUsed - usageOf(o.usage, a.id).lastUsed || byName(a, b),
    };
    return list.sort(sorters[o.view === 'recent' ? 'recent' : o.sort] || byName);
  }

  function computeStats(templates, favorites, usage) {
    const ids = new Set(templates.map((t) => t.id));
    let copies = 0;
    let usedTemplates = 0;
    let top = null;
    for (const t of templates) {
      const { count } = usageOf(usage, t.id);
      if (!count) continue;
      copies += count;
      usedTemplates += 1;
      if (!top || count > top.count) top = { id: t.id, title: t.title, count };
    }
    return {
      total: templates.length,
      builtIn: templates.filter((t) => t.builtIn).length,
      custom: templates.filter((t) => !t.builtIn).length,
      categories: new Set(templates.map((t) => t.category)).size,
      favorites: (favorites || []).filter((id) => ids.has(id)).length,
      copies,
      usedTemplates,
      top,
    };
  }

  function optionalString(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  /**
   * Accepts an array of templates or { templates: [...] }. Invalid entries are skipped and
   * missing or colliding ids are replaced, so imports never overwrite existing templates.
   */
  function normalizeImport(data, existingIds) {
    const list = Array.isArray(data) ? data : data && Array.isArray(data.templates) ? data.templates : null;
    if (!list) throw new Error('Expected an array of templates or an object with a "templates" array.');

    const taken = new Set(existingIds || []);
    const templates = [];
    let skipped = 0;
    for (const raw of list) {
      const title = raw && optionalString(raw.title, 120);
      const body = raw && typeof raw.body === 'string' ? raw.body : '';
      if (!title || !body.trim()) {
        skipped += 1;
        continue;
      }
      let id = optionalString(raw.id, 80);
      if (!id || taken.has(id)) id = createId(taken);
      taken.add(id);
      templates.push({
        id,
        title,
        category: optionalString(raw.category, 40) || 'Custom',
        description: optionalString(raw.description, 240),
        tags: parseTags(raw.tags),
        tip: optionalString(raw.tip, 240),
        body,
      });
    }
    return { templates, skipped };
  }

  return {
    COPILOT_TOKENS,
    escapeHtml,
    extractVariables,
    fillTemplate,
    unfilledVariables,
    extractCopilotTokens,
    renderPreviewHtml,
    humanize,
    isMultiline,
    categoryColor,
    parseTags,
    createId,
    filterTemplates,
    computeStats,
    normalizeImport,
  };
});
