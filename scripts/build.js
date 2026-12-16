import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS } from '../lab/js/lessons.js';
import { RULE_KEYS } from '../lab/js/rules.js';
import { maxSource } from '../lab/js/state.js';
import { landing, legacy, lessonPage } from './templates.js';

const root = new URL('../', import.meta.url);
const checking = process.argv.includes('--check');
const ids = LESSONS.map(({ id }) => id);
const pathPattern = /^[a-z][a-z0-9-]+$/;

assert.equal(new Set(ids).size, ids.length);
for (const lesson of LESSONS) {
  assert.match(lesson.id, pathPattern);
  assert.ok(lesson.title && lesson.review && lesson.opener && lesson.hint && lesson.challenge);
  assert.notEqual(lesson.initial, lesson.solution);
  assert.ok(lesson.initial.length <= maxSource && lesson.solution.length <= maxSource);
  assert.ok(lesson.criteria.length > 0);
  assert.equal(new Set(lesson.criteria.map(({ id }) => id)).size, lesson.criteria.length);
  for (const criterion of lesson.criteria) {
    assert.match(criterion.id, pathPattern);
    assert.ok(RULE_KEYS.has(criterion.rule), criterion.rule);
    assert.ok(criterion.label);
  }
}

const pages = new Map([['index.html', landing(LESSONS)], ['teste1.html', legacy()]]);
for (const [index, lesson] of LESSONS.entries()) {
  pages.set('lessons/' + lesson.id + '.html', lessonPage(lesson, index, LESSONS.length, LESSONS[index - 1], LESSONS[index + 1]));
}
for (const [path, html] of pages) {
  const target = new URL(path, root);
  if (checking) assert.equal(readFileSync(target, 'utf8'), html, path + ' está desatualizado. Rode npm run build.');
  else writeFileSync(target, html);
}
console.log((checking ? 'Verified ' : 'Built ') + pages.size + ' static pages for ' + LESSONS.length + ' HTML exercises.');
