export function splitLines(text) {
  return text.replace(/\r\n?/g, '\n').split('\n');
}

function compact(before, after, prefix, suffix) {
  return [
    ...before.slice(0, prefix).map((text) => ({ kind: 'same', text })),
    ...before.slice(prefix, before.length - suffix).map((text) => ({ kind: 'remove', text })),
    ...after.slice(prefix, after.length - suffix).map((text) => ({ kind: 'add', text })),
    ...before.slice(before.length - suffix).map((text) => ({ kind: 'same', text })),
  ];
}

function middle(before, after) {
  const results = [];
  const stride = after.length + 1;
  const scores = new Uint16Array((before.length + 1) * stride);
  for (let left = before.length - 1; left >= 0; left--) {
    for (let right = after.length - 1; right >= 0; right--) {
      const index = left * stride + right;
      scores[index] = before[left] === after[right]
        ? 1 + scores[index + stride + 1]
        : Math.max(scores[index + 1], scores[index + stride]);
    }
  }
  let left = 0;
  let right = 0;
  while (left < before.length || right < after.length) {
    if (left < before.length && right < after.length && before[left] === after[right]) {
      results.push({ kind: 'same', text: before[left] });
      left++;
      right++;
    } else if (right >= after.length || (left < before.length &&
      scores[(left + 1) * stride + right] >= scores[left * stride + right + 1])) {
      results.push({ kind: 'remove', text: before[left++] });
    } else {
      results.push({ kind: 'add', text: after[right++] });
    }
  }
  return results;
}

export function lineDiff(original, changed) {
  const before = splitLines(original);
  const after = splitLines(changed);
  let prefix = 0;
  let suffix = 0;
  while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix++;
  while (suffix < before.length - prefix && suffix < after.length - prefix
    && before[before.length - suffix - 1] === after[after.length - suffix - 1]) suffix++;
  const left = before.slice(prefix, before.length - suffix);
  const right = after.slice(prefix, after.length - suffix);
  const simplified = (left.length + 1) * (right.length + 1) > 240000;
  const operations = simplified ? compact(before, after, prefix, suffix) : [
    ...before.slice(0, prefix).map((text) => ({ kind: 'same', text })),
    ...middle(left, right),
    ...before.slice(before.length - suffix).map((text) => ({ kind: 'same', text })),
  ];
  let previous = 0;
  let next = 0;
  return {
    simplified,
    rows: operations.map(({ kind, text }) => ({
      kind, text,
      before: kind === 'add' ? null : ++previous,
      after: kind === 'remove' ? null : ++next,
    })),
  };
}

export function visibleRows(rows, onlyChanges, radius = 1) {
  if (!onlyChanges) return rows;
  const boundaries = new Set();
  rows.forEach(({ kind }, index) => {
    if (kind === 'same') return;
    for (let i = Math.max(0, index - radius); i <= Math.min(rows.length - 1, index + radius); i++) boundaries.add(i);
  });
  const output = [];
  let skipped = 0;
  for (const [index, row] of rows.entries()) {
    if (!boundaries.has(index)) {
      skipped++;
      continue;
    }
    if (skipped) output.push({ kind: 'gap', skipped });
    skipped = 0;
    output.push(row);
  }
  if (skipped && output.length) output.push({ kind: 'gap', skipped });
  return output;
}
