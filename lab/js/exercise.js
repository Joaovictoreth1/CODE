import { LESSONS, lessonById } from './lessons.js';
import { mountDiff } from './diff-view.js';
import { outline, renderOutline } from './outline.js';
import { readFragment, previewDocument } from './preview.js';
import { grade } from './rules.js';
import { drafts, localStorageOrNull, maxSource } from './state.js';

const root = document.querySelector('[data-lesson-id]');
const lesson = lessonById(root.dataset.lessonId);
const byId = (id) => document.getElementById(id);
const notebook = drafts(localStorageOrNull(window), LESSONS.map(({ id }) => id));
const editor = byId('markup');
const status = byId('editor-status');
const draftStatus = byId('draft-status');
const restore = byId('restore-dialog');
const notes = new Map([...root.querySelectorAll('[data-check]')].map((row) => [row.dataset.check, row.querySelector('[data-result]')]));
const frame = document.createElement('iframe');
frame.title = 'Prévia isolada: ' + lesson.title;
frame.setAttribute('sandbox', 'allow-forms');
frame.referrerPolicy = 'no-referrer';
let previewUrl;
let solved = notebook.get(lesson.id)?.solved ?? false;

function storageNote(kept) {
  draftStatus.textContent = kept ? 'Rascunho guardado neste navegador.' : 'Armazenamento indisponível. O rascunho vale só nesta página.';
}

function saveDraft() {
  if (editor.value === lesson.initial && !solved) {
    if (notebook.get(lesson.id) && !notebook.remove(lesson.id)) storageNote(false);
    else draftStatus.textContent = 'Nenhuma alteração para guardar.';
    return;
  }
  storageNote(notebook.put(lesson.id, editor.value, solved));
}

function clearResults() {
  for (const note of notes.values()) {
    note.hidden = true;
    note.textContent = '';
    delete note.dataset.pass;
  }
}

function update({ check = false, announce = true } = {}) {
  if (editor.value.length > maxSource) {
    status.textContent = 'O fragmento ultrapassa o limite do editor.';
    return;
  }
  const fragment = readFragment(document, editor.value);
  const nextUrl = URL.createObjectURL(new Blob([previewDocument(fragment, document)], { type: 'text/html;charset=utf-8' }));
  frame.src = nextUrl;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = nextUrl;
  renderOutline(byId('outline'), outline(fragment));
  if (!check) {
    if (announce) status.textContent = 'Prévia atualizada.';
    return;
  }
  const results = grade(fragment, lesson.criteria);
  for (const { id, passed } of results) {
    const note = notes.get(id);
    note.hidden = false;
    note.dataset.pass = String(passed);
    note.textContent = passed ? 'Atende' : 'Revise';
  }
  const count = results.filter(({ passed }) => passed).length;
  solved = count === results.length;
  saveDraft();
  status.textContent = count + ' de ' + results.length + ' critérios atendidos. ' +
    (solved ? 'Oficina verificada.' : 'Veja os itens marcados com Revise.');
}

editor.value = notebook.get(lesson.id)?.source ?? lesson.initial;
editor.addEventListener('input', () => {
  solved = false;
  saveDraft();
  clearResults();
  status.textContent = 'Prévia desatualizada. Atualize ou confira as regras.';
});

editor.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    update();
  }
});
byId('render').addEventListener('click', () => update());
byId('grade').addEventListener('click', () => update({ check: true }));

const copy = byId('copy');
copy.hidden = !navigator.clipboard?.writeText;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    status.textContent = 'HTML copiado.';
  } catch {
    status.textContent = 'Não foi possível copiar. Selecione o texto do editor ou baixe o HTML.';
  }
});

byId('download').addEventListener('click', () => {
  const source = new Blob([editor.value], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(source);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = lesson.id + '.html';
  root.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'Arquivo para download preparado. O HTML baixado não usa o isolamento da prévia.';
});

byId('reset').addEventListener('click', () => {
  if (editor.value === lesson.initial && !notebook.get(lesson.id)) return;
  restore.returnValue = '';
  restore.showModal();
});
restore.addEventListener('close', () => {
  if (restore.returnValue !== 'restore') return;
  editor.value = lesson.initial;
  solved = false;
  saveDraft();
  clearResults();
  update({ announce: false });
  editor.focus();
  status.textContent = 'Código inicial restaurado.';
});

byId('preview').append(frame);
byId('initial-source').hidden = true;
byId('editor').hidden = false;
mountDiff(byId('diff'), lesson, editor);
update({ announce: false, check: solved });
