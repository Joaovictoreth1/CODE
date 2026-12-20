import { filterLessons, filterQuery, parseFilters } from './filters.js';
import { LESSONS } from './lessons.js';
import { drafts, localStorageOrNull, storageKey } from './state.js';

const form = document.querySelector('#filter-form');
const status = document.querySelector('#filter-status');
const cards = new Map([...document.querySelectorAll('[data-lesson]')].map((card) => [card.dataset.lesson, card]));
const groups = LESSONS.map(({ group }) => group);
const notebook = drafts(localStorageOrNull(window), [...cards.keys()]);
let filters;

function render() {
  const progress = notebook.all();
  const ids = new Set(filterLessons(LESSONS, filters, progress).map(({ id }) => id));
  for (const [id, card] of cards) {
    card.hidden = !ids.has(id);
    const badge = card.querySelector('[data-progress]');
    const state = progress.get(id);
    badge.hidden = !state;
    badge.textContent = state?.solved ? 'Verificada' : 'Rascunho';
  }
  status.textContent = ids.size === 0 ? 'Nenhuma oficina corresponde. Amplie a busca.'
    : ids.size === 1 ? '1 oficina encontrada' : ids.size + ' oficinas encontradas';
}

function apply(params, updateUrl) {
  filters = parseFilters(params, groups);
  for (const [name, value] of Object.entries(filters)) form.elements.namedItem(name).value = value;
  if (updateUrl) {
    const url = new URL(location.href);
    url.search = filterQuery(filters);
    if (url.href !== location.href) history.pushState(null, '', url);
  }
  render();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  apply(new FormData(form), true);
});
window.addEventListener('popstate', () => apply(new URLSearchParams(location.search), false));
window.addEventListener('pageshow', () => apply(new URLSearchParams(location.search), false));
window.addEventListener('storage', (event) => {
  if (!event.key || event.key === storageKey) render();
});
form.hidden = false;
apply(new URLSearchParams(location.search), false);

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const figure = document.querySelector('[data-scene]');
  const near = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    const idle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 200));
    idle(async () => {
      if (motion.matches) return;
      try {
        const { scene } = await import('./scene.js');
        if (!motion.matches) scene(figure);
      } catch {
        // The local SVG is the fallback.
      }
    }, { timeout: 1200 });
  }, { rootMargin: '40px' });
  near.observe(figure);
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  }, { threshold: .15 });
  for (const item of document.querySelectorAll('[data-reveal]')) reveal.observe(item);
}
