const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/lib.js');
const templates = require('../js/templates.js');

test('built-in templates work as plain Copilot Free chat prompts', () => {
  assert.equal(templates.length, 31);
  for (const template of templates) {
    const text = `${template.description} ${template.tip} ${template.body}`;
    assert.doesNotMatch(text, /(?:^|\s)\/(?:tests|fix|doc|explain)\b|#(?:selection|codebase)\b|@workspace\b|agent mode/i, template.id);
  }
});

test('extractVariables returns unique names in order and tolerates inner whitespace', () => {
  assert.deepEqual(L.extractVariables('{{ language }} {{code}} {{language}} {{test-framework}}'), ['language', 'code', 'test-framework']);
  assert.deepEqual(L.extractVariables('{{1bad}} {{}} { {x} } plain'), []);
});

test('fillTemplate fills values, keeps blank placeholders and does not expand $ patterns', () => {
  const body = 'Use {{lang}} for {{task}}.';
  assert.equal(L.fillTemplate(body, { lang: 'Go', task: '   ' }), 'Use Go for {{task}}.');
  assert.equal(L.fillTemplate('{{v}}', { v: "$& and $1 and $'" }), "$& and $1 and $'");
  assert.deepEqual(L.unfilledVariables(body, { lang: 'Go' }), ['task']);
});

test('renderPreviewHtml escapes HTML and marks filled, empty and Copilot tokens', () => {
  const html = L.renderPreviewHtml('/tests for #selection <b>{{a}}</b> {{b}}', { a: '<script>x</script>' });
  assert.ok(html.includes('<span class="cp-token">/tests</span>'));
  assert.ok(html.includes('<span class="cp-token">#selection</span>'));
  assert.ok(html.includes('&lt;b&gt;'));
  assert.ok(html.includes('&lt;script&gt;x&lt;/script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('<mark class="var-empty">{{b}}</mark>'));
});

test('extractCopilotTokens only matches standalone tokens', () => {
  const tokens = L.extractCopilotTokens('/fix this. See src/tests/a.js and @workspace, not /docs or /fixed').map((t) => t.token);
  assert.deepEqual(tokens, ['/fix', '@workspace']);
});

test('filterTemplates combines view, category and multi-term search', () => {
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

test('filterTemplates sorts by usage and the recent view forces recency order', () => {
  const templates = ['a', 'b', 'c'].map((id) => ({ id, title: id.toUpperCase(), category: 'X', body: '', builtIn: true }));
  const usage = { a: { count: 1, lastUsed: 300 }, c: { count: 5, lastUsed: 100 } };
  const ids = (opts) => L.filterTemplates(templates, Object.assign({ usage }, opts)).map((t) => t.id);
  assert.deepEqual(ids({ sort: 'popular' }), ['c', 'a', 'b']);
  assert.deepEqual(ids({ view: 'recent', sort: 'name' }), ['a', 'c']);
});

test('computeStats ignores usage and favorites for templates that no longer exist', () => {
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

test('normalizeImport skips invalid entries, replaces colliding ids and parses tag strings', () => {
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
  assert.equal(templates[0].category, 'Custom');
  assert.deepEqual(templates[0].tags, ['a', 'b']);
  assert.equal(templates[1].id, 'keep-me');
  assert.throws(() => L.normalizeImport({ nope: true }), /templates/);
});
