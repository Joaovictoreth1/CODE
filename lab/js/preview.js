import { maxSource } from './state.js';
import { fragmentId } from './fragments.js';

const visibleTags = new Set((
  'a abbr article aside b blockquote br button caption cite code dd del details div dl dt em fieldset figcaption figure ' +
  'footer form h1 h2 h3 h4 h5 h6 header hr img input label legend li main mark meter nav ol option p pre progress ' +
  'optgroup q s samp section select small span strong sub summary sup table tbody td textarea tfoot th thead time tr u ul'
).split(' '));

const omitted = new Set(['script', 'style', 'template', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'svg', 'math']);
const attributes = new Set((
  'alt aria-describedby aria-label aria-labelledby checked colspan datetime disabled for height id label lang max maxlength method ' +
  'min minlength multiple name open placeholder required reversed role rows rowspan scope selected start step title type value width'
).split(' '));

const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 88"><rect width="180" height="88" fill="#e6ecee"/>' +
  '<circle cx="133" cy="25" r="10" fill="#72917c"/><path d="M0 82 56 29 91 70 125 46 180 88H0" fill="#49645f"/></svg>';
const picture = 'data:image/svg+xml,' + encodeURIComponent(icon);

export function readFragment(document, source) {
  if (typeof source !== 'string' || source.length > maxSource) throw new RangeError('Limite do editor excedido.');
  const template = document.createElement('template');
  template.innerHTML = source;
  return template.content;
}

function safeChildren(source, target, destination, level) {
  if (level > 80) return;
  for (const child of source.childNodes) {
    if (child.nodeType === 3) {
      target.append(destination.createTextNode(child.data));
      continue;
    }
    if (child.nodeType !== 1 || omitted.has(child.localName) || child.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
    if (!visibleTags.has(child.localName)) {
      safeChildren(child, target, destination, level + 1);
      continue;
    }
    const element = destination.createElement(child.localName);
    if (child.localName === 'img') element.setAttribute('src', picture);
    for (const { name, value } of child.attributes) {
      if (attributes.has(name)) element.setAttribute(name, value);
      else if (name === 'href' && child.localName === 'a' && fragmentId(value)) {
        element.setAttribute(name, value);
      }
    }
    target.append(element);
    safeChildren(child, element, destination, level + 1);
  }
}

export function previewDocument(fragment, document) {
  const target = document.implementation.createHTMLDocument();
  safeChildren(fragment, target.body, target, 0);
  const csp = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";
  return '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
    '<meta http-equiv="Content-Security-Policy" content="' + csp + '">' +
    '<title>Prévia isolada</title><style>body{font-family:system-ui;margin:16px;overflow-wrap:anywhere;line-height:1.55}' +
    'img{max-width:100%;height:auto}table{border-collapse:collapse}th,td{border:1px solid #76817f;padding:.35rem}' +
    'input,textarea,select,button{max-width:100%;font:inherit}pre{overflow:auto}</style><body>' +
    target.body.innerHTML + '</body></html>';
}
