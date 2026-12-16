import { fragmentId } from './fragments.js';

export const RULE_KEYS = new Set(['present', 'count', 'text', 'attribute', 'unique-ids', 'label', 'fragments', 'heading-order', 'table-headers']);

function count(document, check) {
  return document.querySelectorAll(check.selector).length;
}

function hasText(element) {
  return Boolean(element?.textContent.trim());
}

const methods = {
  present: (document, check) => Boolean(document.querySelector(check.selector)),
  count: (document, check) => count(document, check) >= check.minimum,
  text: (document, check) => hasText(document.querySelector(check.selector)),
  attribute: (document, check) => {
    const elements = [...document.querySelectorAll(check.selector)];
    return elements.length > 0 && elements.every((element) => {
      const value = element.getAttribute(check.name);
      return value !== null && (check.value === undefined || value === check.value);
    });
  },
  'unique-ids': (document) => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    return ids.every((id) => id.trim()) && new Set(ids).size === ids.length;
  },
  label: (document, check) => {
    const labels = [...document.querySelectorAll('label')];
    const fields = [...document.querySelectorAll(check.selector)];
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    return fields.length > 0 && fields.every((field) => labels.some((label) =>
      hasText(label) && (label.hasAttribute('for')
        ? Boolean(field.id && field.labels !== null && label.htmlFor === field.id
          && ids.indexOf(field.id) === ids.lastIndexOf(field.id))
        : label.control === field),
    ));
  },
  fragments: (document, check) => {
    const ids = new Set([...document.querySelectorAll('[id]')].map((element) => element.id));
    const links = [...document.querySelectorAll('a[href^="#"]')];
    const target = (link) => fragmentId(link.getAttribute('href'));
    if (!links.length || !links.every((link) => ids.has(target(link)))) return false;
    if (!check.minimum) return true;
    const relevant = check.selector ? links.filter((link) => link.matches(check.selector)) : links;
    return new Set(relevant.map(target)).size >= check.minimum;
  },
  'heading-order': (document) => {
    const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')];
    if (headings.length === 0 || headings[0].localName !== 'h1') return false;
    let level = 1;
    for (const heading of headings) {
      const next = Number(heading.localName[1]);
      if (next > level + 1) return false;
      level = next;
    }
    return true;
  },
  'table-headers': (document) => {
    const tables = [...document.querySelectorAll('table')];
    return tables.length > 0 && tables.every((table) => {
      const headers = [...table.querySelectorAll('thead th')];
      const rows = [...table.querySelectorAll('tbody tr')];
      return headers.length > 1 && headers.every((cell) => cell.scope === 'col' && hasText(cell))
        && rows.length > 0 && rows.every((row) => row.cells.length === headers.length);
    });
  },
};

export function grade(root, criteria) {
  return criteria.map(({ id, rule, ...parameters }) => ({
    id,
    passed: RULE_KEYS.has(rule) && methods[rule](root, parameters),
  }));
}
