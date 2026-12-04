const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/lib.js');
const templates = require('../js/templates.js');

test('inbyggda mallar använder inklistrat underlag i Microsoft Copilot Chat (Basic)', () => {
  assert.equal(templates.length, 48, 'library should contain the original and 24 additional templates');
  assert.deepEqual(
    templates.reduce((counts, template) => {
      counts[template.category] = (counts[template.category] || 0) + 1;
      return counts;
    }, {}),
    { Försäljning: 16, Bemanning: 16, Medarbetarenkäter: 16 }
  );
  assert.equal(new Set(templates.map((t) => t.id)).size, templates.length, 'template actions need unique IDs');
  for (const template of templates) {
    const text = `${template.description} ${template.tip} ${template.body}`;
    assert.doesNotMatch(text, /(?:^|\s)\/(?:tests|fix|doc|explain)\b|#(?:selection|codebase)\b|@workspace\b|agent mode/i, template.id);
    assert.deepEqual(L.extractCopilotTokens(template.body), [], template.id);
    assert.match(template.body, /^Använd endast underlaget som jag klistrar in här\./, template.id);
    assert.match(template.body, /Utgå inte från att du har åtkomst till mina filer, min e-post, Teams eller butikens system\./, template.id);
    assert.match(template.body, /Redovisa resultatet direkt i chatten\./, template.id);
  }
});

test('de nya mallarna täcker åtta nya frågor per arbetsområde', () => {
  for (const [category, ids] of [
    ['Försäljning', ['sales-price-volume', 'sales-returns', 'sales-stockout', 'sales-basket', 'sales-target-pace', 'sales-store-compare', 'sales-reconcile', 'sales-mix-plan']],
    ['Bemanning', ['schedule-training', 'schedule-event', 'schedule-task-coverage', 'schedule-skills', 'schedule-seasonal', 'schedule-handover', 'schedule-hours-review', 'schedule-priority']],
    ['Medarbetarenkäter', ['survey-question-audit', 'survey-response-rate', 'survey-privacy-check', 'survey-workload', 'survey-onboarding', 'survey-communication', 'survey-action-review', 'survey-facilitator']],
  ]) {
    for (const id of ids) {
      const template = templates.find((item) => item.id === id);
      assert.ok(template, `missing template ${id}`);
      assert.equal(template.category, category, id);
      assert.ok(template.tags.length >= 2, id);
      assert.ok(template.tip.length > 0, id);
    }
  }
});

test('svensk sökning hittar rätt mall inom varje arbetsområde', () => {
  for (const [query, category, id] of [
    ['gårdagens försäljning', 'Försäljning', 'sales-daily'],
    ['veckoschema', 'Bemanning', 'schedule-weekly'],
    ['enkät teman', 'Medarbetarenkäter', 'survey-themes'],
  ]) {
    const results = L.filterTemplates(templates, { query, category });
    assert.ok(results.some((t) => t.id === id), query);
    assert.ok(results.every((t) => t.category === category));
  }
  assert.deepEqual(L.filterTemplates(templates, { query: 'unit tests' }), []);
});

test('tabeller och bemanningsunderlag får flerradiga fält även i äldre egna mallar', () => {
  for (const name of [
    'försäljningsdata', 'jämförelsedata', 'tillgänglighet', 'öppettider', 'bemanningskrav', 'enkätunderlag',
    'sales_data', 'comparison_data', 'team_availability', 'staffing_requirements',
    'draft_schedule', 'scheduling_rules', 'opening_hours', 'labor_budget',
    'survey_data', 'comparison_survey_data', 'forecast_assumptions', 'coverage_gap',
    'returdata', 'lagerdata', 'varukombinationer', 'butiksjämförelse', 'kassarapport', 'betalningssummering',
    'eventuppgifter', 'efterfrågedata', 'utbildningsbehov', 'arbetslista', 'kompetensmatris',
    'överlämningspunkter', 'planerade_timmar', 'arbetade_timmar', 'tidsregler', 'enkätfrågor',
    'svarsantal', 'delningsutkast', 'introduktionsplan', 'kommunikationsrutiner', 'uppföljningsåtgärd',
    'uppföljningsresultat', 'mötesramar', 'konfidentiell_rutin',
  ]) {
    assert.equal(L.isMultiline(name), true, name);
  }
  assert.equal(L.isMultiline('reporting_period'), false);
  assert.equal(L.isMultiline('minimum_group_size'), false);
  assert.equal(L.isMultiline('minsta_gruppstorlek'), false);
});

test('klistrade tabeller och kategorins skyddsinstruktioner följer med i varje mall', () => {
  for (const template of templates) {
    const names = L.extractVariables(template.body);
    assert.ok(names.length > 0, template.id);
    const values = Object.fromEntries(names.map((name) => [name, name === 'minsta_gruppstorlek' ? '5' : 'Kolumn A\tKolumn B\nExempel\t100']));
    const filled = L.fillTemplate(template.body, values);
    assert.deepEqual(L.unfilledVariables(template.body, values), [], template.id);
    assert.doesNotMatch(filled, /\{\{|\}\}|\bundefined\b/, template.id);
    assert.match(filled, /Svara på svenska\.$/, template.id);
    assert.ok(filled.includes('Kolumn A\tKolumn B\nExempel\t100'), template.id);
    if (template.id.startsWith('survey-')) {
      assert.ok(names.includes('minsta_gruppstorlek'), template.id);
      assert.match(filled, /Minsta redovisningsgrupp: 5 svarande/, template.id);
      assert.match(filled, /Utelämna resultat för grupper under gränsen/, template.id);
    }
    if (template.id.startsWith('schedule-')) {
      assert.match(filled, /utkast för butikschefens granskning/, template.id);
      assert.match(filled, /Bryt inte mot ett krav i det tysta/, template.id);
    }
  }
});

test('fältnamn kan innehålla svenska bokstäver och omgivande blanksteg', () => {
  const body = 'Jämför {{ öppettider }} med {{försäljningsdata}} för {{år}}.';
  assert.deepEqual(L.extractVariables(body), ['öppettider', 'försäljningsdata', 'år']);
  const values = { öppettider: '10–18', försäljningsdata: '2 000 kr', år: '2026' };
  assert.equal(L.fillTemplate(body, values), 'Jämför 10–18 med 2 000 kr för 2026.');
  assert.match(L.renderPreviewHtml(body, values), /title="Öppettider">10–18/);
  assert.deepEqual(L.extractVariables('{{ language }} {{code}} {{language}} {{test-framework}}'), ['language', 'code', 'test-framework']);
  assert.deepEqual(L.extractVariables('{{1bad}} {{}} { {x} } plain'), []);
});

test('ifyllning behåller tomma fält och tolkar inte dollartecken', () => {
  const body = 'Use {{lang}} for {{task}}.';
  assert.equal(L.fillTemplate(body, { lang: 'Go', task: '   ' }), 'Use Go for {{task}}.');
  assert.equal(L.fillTemplate('{{v}}', { v: "$& and $1 and $'" }), "$& and $1 and $'");
  assert.deepEqual(L.unfilledVariables(body, { lang: 'Go' }), ['task']);
});

test('förhandsvisningen skyddar mot HTML och markerar fält och chattkommandon', () => {
  const html = L.renderPreviewHtml('/tests for #selection <b>{{a}}</b> {{b}}', { a: '<script>x</script>' });
  assert.ok(html.includes('<span class="cp-token">/tests</span>'));
  assert.ok(html.includes('<span class="cp-token">#selection</span>'));
  assert.ok(html.includes('&lt;b&gt;'));
  assert.ok(html.includes('&lt;script&gt;x&lt;/script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('<mark class="var-empty">{{b}}</mark>'));
});

test('chattkommandon måste stå för sig själva', () => {
  const tokens = L.extractCopilotTokens('/fix this. See src/tests/a.js and @workspace, not /docs or /fixed').map((t) => t.token);
  assert.deepEqual(tokens, ['/fix', '@workspace']);
});

test('vyer, kategorier och flera sökord kan kombineras', () => {
  const templates = [
    { id: 'a', title: 'Alpha', category: 'Testing', tags: ['jest'], body: 'unit tests', builtIn: true },
    { id: 'b', title: 'Beta', category: 'Testing', tags: [], body: 'e2e playwright', builtIn: true },
    { id: 'c', title: 'Gamma', category: 'Debugging', tags: [], body: 'fix tests', builtIn: false },
  ];
  const ids = (opts) => L.filterTemplates(templates, opts).map((t) => t.id);
  assert.deepEqual(ids({ query: 'TESTS' }), ['c', 'a']);
  assert.deepEqual(ids({ query: 'unit jest' }), ['a']);
  assert.deepEqual(ids({ category: 'Testing', favorites: ['b', 'c'], view: 'favorites' }), ['b']);
  assert.deepEqual(ids({ view: 'custom' }), ['c']);
});

test('sortering följer svenska alfabetet även när webbläsaren använder ett annat språk', () => {
  const list = ['Äpple', 'Öppet', 'Zebra', 'År'].map((title) => ({ id: title, title, category: 'Egen' }));
  assert.deepEqual(L.filterTemplates(list, { sort: 'name' }).map((t) => t.title), ['Zebra', 'År', 'Äpple', 'Öppet']);
});

test('sortering på användning och vyn Senast använda ger rätt ordning', () => {
  const templates = ['a', 'b', 'c'].map((id) => ({ id, title: id.toUpperCase(), category: 'X', body: '', builtIn: true }));
  const usage = { a: { count: 1, lastUsed: 300 }, c: { count: 5, lastUsed: 100 } };
  const ids = (opts) => L.filterTemplates(templates, Object.assign({ usage }, opts)).map((t) => t.id);
  assert.deepEqual(ids({ sort: 'popular' }), ['c', 'a', 'b']);
  assert.deepEqual(ids({ view: 'recent', sort: 'name' }), ['a', 'c']);
});

test('statistiken bortser från borttagna mallar', () => {
  const templates = [
    { id: 'a', title: 'A', category: 'X', builtIn: true },
    { id: 'b', title: 'B', category: 'Y', builtIn: false },
  ];
  const stats = L.computeStats(templates, ['a', 'gone'], { a: { count: 2 }, b: { count: 3 }, gone: { count: 50 } });
  assert.deepEqual(
    { total: stats.total, builtIn: stats.builtIn, custom: stats.custom, categories: stats.categories, favorites: stats.favorites, copies: stats.copies },
    { total: 2, builtIn: 1, custom: 1, categories: 2, favorites: 1, copies: 5 }
  );
  assert.deepEqual(stats.top, { id: 'b', title: 'B', count: 3 });
});

test('import hoppar över ogiltiga mallar, löser id-krockar och läser sökord', () => {
  const { templates, skipped } = L.normalizeImport(
    {
      templates: [
        { id: 'gen-function', title: ' Mine ', body: 'Hi {{x}}', tags: 'a, b, A, ' },
        { id: 'keep-me', title: 'Other', body: 'Body', category: 'Ops' },
        { title: '', body: 'no title' },
        { title: 'No body', body: '   ' },
        null,
      ],
    },
    ['gen-function']
  );
  assert.equal(skipped, 3);
  assert.equal(templates.length, 2);
  assert.notEqual(templates[0].id, 'gen-function');
  assert.match(templates[0].id, /^custom-/);
  assert.equal(templates[0].title, 'Mine');
  assert.equal(templates[0].category, 'Egen');
  assert.deepEqual(templates[0].tags, ['a', 'b']);
  assert.equal(templates[1].id, 'keep-me');
  assert.throws(() => L.normalizeImport({ nope: true }), /templates/);
});
