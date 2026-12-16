export const maxSource = 12000;
export const storageKey = 'code-html-lab-v1';

function projectState(value, ids) {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(ids.flatMap((id) => {
    const entry = Object.hasOwn(value, id) ? value[id] : null;
    if (typeof entry?.source !== 'string' || entry.source.length > maxSource) return [];
    return [[id, { source: entry.source, solved: entry.solved === true }]];
  }));
}

export function localStorageOrNull(window) {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function drafts(backend, ids) {
  let memory = {};
  let persistent = Boolean(backend);

  function read() {
    if (persistent) {
      try {
        memory = projectState(JSON.parse(backend.getItem(storageKey)), ids);
      } catch {
        persistent = false;
      }
    }
    return memory;
  }

  function write(next) {
    memory = projectState(next, ids);
    if (persistent) {
      try {
        backend.setItem(storageKey, JSON.stringify(memory));
      } catch {
        persistent = false;
      }
    }
    return persistent;
  }

  return {
    get(id) { return read()[id]; },
    all() { return new Map(Object.entries(read())); },
    put(id, source, solved = false) {
      if (!ids.includes(id) || source.length > maxSource) return false;
      return write({ ...read(), [id]: { source, solved } });
    },
    remove(id) {
      const next = { ...read() };
      delete next[id];
      return write(next);
    },
  };
}
