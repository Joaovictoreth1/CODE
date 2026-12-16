const selectors = {
  headings: 'h1, h2, h3, h4, h5, h6',
  landmarks: 'main, nav, aside, header, footer',
  controls: 'input:not([type=hidden]), textarea, select, button',
};

export function outline(fragment) {
  return Object.fromEntries(Object.entries(selectors).map(([key, selector]) => [key,
    [...fragment.querySelectorAll(selector)].map((element) => ({
      tag: element.localName,
      label: element.getAttribute('aria-label') || element.id || (key === 'headings' || element.localName === 'button'
        ? element.textContent.trim().replace(/\s+/g, ' ').slice(0, 64) : ''),
    })),
  ]));
}

export function renderOutline(root, summary) {
  for (const [key, entries] of Object.entries(summary)) {
    const group = root.querySelector('[data-outline="' + key + '"]');
    const list = group.querySelector('ul');
    list.replaceChildren(...entries.map(({ tag, label }) => {
      const item = document.createElement('li');
      const code = document.createElement('code');
      code.textContent = '<' + tag + '>';
      item.append(code);
      if (label) item.append(' · ' + label);
      return item;
    }));
    group.querySelector('[data-total]').textContent = '(' + entries.length + ')';
    group.querySelector('p').hidden = entries.length > 0;
  }
}
