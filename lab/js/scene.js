export function scene(figure) {
  if (!CSS.supports('transform-style', 'preserve-3d')) return;
  const scene = document.createElement('div');
  scene.className = 'live';
  scene.setAttribute('aria-hidden', 'true');
  const layers = document.createElement('div');
  layers.className = 'planes';
  for (const [index, name] of ['DOCUMENTO', 'SEÇÃO', '<ELEMENTO>'].entries()) {
    const panel = document.createElement('div');
    panel.className = 'plane plane-' + index;
    const label = document.createElement('span');
    label.textContent = name;
    panel.append(label);
    layers.append(panel);
  }
  scene.append(layers);
  figure.querySelector('.diagram-box').append(scene);
  figure.classList.add('has-model');
}
