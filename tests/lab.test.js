import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lineDiff, splitLines, visibleRows } from '../lab/js/diff.js';
import { filterLessons, filterQuery, fold, parseFilters } from '../lab/js/filters.js';
import { LESSONS, lessonById } from '../lab/js/lessons.js';
import { drafts, localStorageOrNull, maxSource, storageKey } from '../lab/js/state.js';
import { escape, landing, legacy, lessonPage } from '../scripts/templates.js';

const groups = LESSONS.map(({ group }) => group);
const search = (query, records = new Map()) => filterLessons(LESSONS,
  parseFilters(new URLSearchParams(query), groups), records);

function memory() {
  const map = new Map();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
  };
}

test('search handles all Unicode accent forms and composes query, category and progress', () => {
  assert.equal(fold('   Navegação  '), 'navegacao');
  assert.equal(search({ q: 'TABELAS CABECALHOS' })[0].id, 'tabelas');
  const records = new Map([['navegacao', { solved: true }], ['contato', { solved: false }]]);
  assert.deepEqual(search({ group: 'Navegação', status: 'draft' }, records), []);
  assert.deepEqual(search({ status: 'solved' }, records).map(({ id }) => id), ['navegacao']);
  assert.deepEqual(search({ status: 'draft' }, records).map(({ id }) => id), ['contato']);
});

test('query filters canonicalize invalid values and round-trip special characters', () => {
  const input = new URLSearchParams({ group: 'Fundamentos', q: 'h1 + h2 & h3', status: 'draft' });
  assert.deepEqual(parseFilters(new URLSearchParams(filterQuery(parseFilters(input, groups))), groups),
    { group: 'Fundamentos', q: 'h1 + h2 & h3', status: 'draft' });
  assert.deepEqual(parseFilters(new URLSearchParams('group=constructor&status=missing'), groups),
    { group: '', q: '', status: '' });
  assert.equal(parseFilters(new URLSearchParams({ q: 'a'.repeat(300) }), groups).q.length, 120);
});

test('drafts preserve only permitted IDs and normalize a restored solved flag', () => {
  const backend = memory();
  backend.setItem(storageKey, '{"estrutura":{"source":"<p>Treino</p>","solved":1},"__proto__":{"source":"x","solved":true}}');
  const notebook = drafts(backend, ['estrutura']);
  assert.deepEqual([...notebook.all()], [['estrutura', { source: '<p>Treino</p>', solved: false }]]);
  assert.equal(notebook.put('unknown', 'data'), false);
  assert.equal(notebook.put('estrutura', 'x'.repeat(maxSource + 1)), false);
  assert.equal(notebook.get('estrutura').source, '<p>Treino</p>');
});

test('resetting one draft leaves other completed workshops intact', () => {
  const backend = memory();
  const first = drafts(backend, ['texto', 'perguntas']);
  const second = drafts(backend, ['texto', 'perguntas']);
  first.put('texto', '<strong>A</strong>', true);
  second.put('perguntas', '<details>B</details>', true);
  first.remove('perguntas');
  assert.deepEqual([...second.all()], [['texto', { source: '<strong>A</strong>', solved: true }]]);
});

test('storage fallback survives disabled or quota-limited browsers and corrupt data', () => {
  const blocked = localStorageOrNull({ get localStorage() { throw new Error('blocked'); } });
  assert.equal(blocked, null);
  const backend = memory();
  backend.setItem(storageKey, '{{invalid');
  const invalid = drafts(backend, ['texto']);
  assert.equal(invalid.put('texto', 'local'), false);
  assert.equal(invalid.get('texto').source, 'local');
  const limited = drafts({ getItem: () => null, setItem() { throw new Error('quota'); } }, ['texto']);
  assert.equal(limited.put('texto', 'still local'), false);
  assert.equal(limited.get('texto').source, 'still local');
});

test('line diff aligns retained rows and reports both original and draft numbers', () => {
  const comparison = lineDiff('begin\r\nold\r\nend', 'begin\nnew\nextra\nend');
  assert.deepEqual(comparison.rows, [
    { kind: 'same', text: 'begin', before: 1, after: 1 },
    { kind: 'remove', text: 'old', before: 2, after: null },
    { kind: 'add', text: 'new', before: null, after: 2 },
    { kind: 'add', text: 'extra', before: null, after: 3 },
    { kind: 'same', text: 'end', before: 3, after: 4 },
  ]);
  assert.equal(comparison.simplified, false);
  assert.deepEqual(splitLines('a\r\nb\rc\n'), ['a', 'b', 'c', '']);
});

test('line comparison handles unchanged text, insertion-only and deletion-only inputs', () => {
  const same = lineDiff('a\nb', 'a\nb').rows;
  assert.deepEqual(visibleRows(same, true), []);
  assert.deepEqual(visibleRows(same, false), same);
  assert.deepEqual(lineDiff('b', 'a\nb').rows.map(({ kind }) => kind), ['add', 'same']);
  assert.deepEqual(lineDiff('a\nb', 'b').rows.map(({ kind }) => kind), ['remove', 'same']);
});

test('line diff output reconstructs both documents, including repeated lines', () => {
  const combinations = ['', 'a', 'a\nb', 'b\na\na', '\na\n\nb\n', '<p>Olá</p>\n<p>Olá</p>'];
  for (const before of combinations) {
    for (const after of combinations) {
      const { rows } = lineDiff(before, after);
      assert.equal(rows.filter(({ kind }) => kind !== 'add').map(({ text }) => text).join('\n'), before);
      assert.equal(rows.filter(({ kind }) => kind !== 'remove').map(({ text }) => text).join('\n'), after);
    }
  }
});

test('large comparisons use a bounded fallback without losing revision rows', () => {
  const before = ['shared start', ...Array.from({ length: 520 }, (_, index) => 'old' + index), 'shared end'];
  const after = ['shared start', ...Array.from({ length: 510 }, (_, index) => 'new' + index), 'shared end'];
  const comparison = lineDiff(before.join('\n'), after.join('\n'));
  assert.equal(comparison.simplified, true);
  assert.deepEqual(comparison.rows.filter(({ kind }) => kind === 'same').map(({ text }) => text),
    ['shared start', 'shared end']);
  assert.equal(comparison.rows.at(-1).before, before.length);
  assert.equal(comparison.rows.at(-1).after, after.length);
});

test('collapsed diff shows context and counts skipped unchanged rows', () => {
  const before = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9';
  const after = before.replace('2', 'new-2').replace('7', 'new-7');
  const { rows } = lineDiff(before, after);
  assert.deepEqual(visibleRows(rows, true, 0).filter(({ kind }) => kind === 'gap').map(({ skipped }) => skipped),
    [2, 4, 2]);
  assert.ok(visibleRows(rows, true, 1).some(({ text }) => text === '8'));
});

test('generated pages publish readable fallbacks and escape reference code rather than executing it', () => {
  const index = landing(LESSONS);
  for (const item of LESSONS) assert.ok(index.includes('./lessons/' + item.id + '.html'));
  const lesson = lessonById('figuras');
  const page = lessonPage(lesson, 0, LESSONS.length, null, LESSONS[1]);
  assert.ok(page.includes('&lt;figcaption&gt;'));
  assert.ok(!page.includes('<figcaption>'));
  assert.match(page, /Revelar código de referência/);
  assert.match(legacy(), /href="\.\/"/);
  assert.equal(escape('< " &'), '&lt; &quot; &amp;');
});
