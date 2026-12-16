export function fold(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export function parseFilters(params, groups) {
  const group = params.get('group');
  const status = params.get('status');
  return {
    q: (params.get('q') ?? '').trim().slice(0, 120),
    group: groups.includes(group) ? group : '',
    status: ['draft', 'solved'].includes(status) ? status : '',
  };
}

export function filterQuery(filters) {
  const params = new URLSearchParams();
  for (const key of ['q', 'group', 'status']) if (filters[key]) params.set(key, filters[key]);
  return params.toString();
}

export function filterLessons(lessons, filters, drafts) {
  const terms = fold(filters.q).split(/\s+/).filter(Boolean);
  return lessons.filter((lesson) => {
    if (filters.group && lesson.group !== filters.group) return false;
    const draft = drafts.get(lesson.id);
    if (filters.status === 'draft' && (!draft || draft.solved)) return false;
    if (filters.status === 'solved' && !draft?.solved) return false;
    const haystack = fold([lesson.title, lesson.group, lesson.opener, lesson.challenge].join(' '));
    return terms.every((word) => haystack.includes(word));
  });
}
