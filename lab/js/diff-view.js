import { lineDiff, visibleRows } from './diff.js';

const token = { add: '+', remove: '−', same: ' ' };
const explanation = { add: 'Linha adicionada:', remove: 'Linha removida:', same: 'Linha sem alteração:' };

function cell(tag, value) {
  const result = document.createElement(tag);
  result.textContent = value;
  return result;
}

export function mountDiff(root, lesson, editor) {
  const select = root.querySelector('select');
  const changeOnly = root.querySelector('input');
  const code = root.querySelector('code');
  const status = root.querySelector('[data-diff-status]');

  function render() {
    if (!root.open) return;
    const baseline = select.value === 'solution' ? lesson.solution : lesson.initial;
    const { rows, simplified } = lineDiff(baseline, editor.value);
    const added = rows.filter(({ kind }) => kind === 'add').length;
    const removed = rows.filter(({ kind }) => kind === 'remove').length;
    const all = visibleRows(rows, changeOnly.checked);
    const fragment = document.createDocumentFragment();
    for (const line of all.slice(0, 450)) {
      const row = document.createElement('span');
      row.className = 'diff-row diff-' + line.kind;
      if (line.kind === 'gap') {
        row.textContent = '… ' + line.skipped + ' linhas iguais';
      } else {
        const words = cell('span', explanation[line.kind]);
        words.className = 'sr-only';
        const marker = cell('span', (line.before ?? '·') + '  ' + (line.after ?? '·') + '  ' + token[line.kind]);
        marker.setAttribute('aria-hidden', 'true');
        const text = cell('span', line.text || ' ');
        row.append(words, marker, text);
      }
      fragment.append(row);
    }
    code.replaceChildren(fragment);
    status.textContent = added === 0 && removed === 0
      ? 'Nenhuma alteração em relação à base escolhida.'
      : added + ' adicionadas, ' + removed + ' removidas.' +
        (simplified ? ' Comparação simplificada devido ao tamanho do fragmento.' : '') +
        (all.length > 450 ? ' Mostrando as primeiras 450 linhas.' : '');
  }

  root.addEventListener('toggle', render);
  select.addEventListener('change', render);
  changeOnly.addEventListener('change', render);
  root.querySelector('button').addEventListener('click', render);
}
