/**
 * Conservative HTML sanitizer for editorial content (admin-authored guides, legal pages, product
 * descriptions, category copy). Allow-list based, dependency-free:
 *  - only the tags below survive; `script/style/iframe/object/embed/svg/math/form/input/…` are
 *    dropped WITH their content, any other unknown tag is unwrapped (its text is kept)
 *  - only the listed attributes survive; `on*`, `style`, `srcdoc`… never do
 *  - URLs in href/src must be http(s), mailto:, tel:, relative or fragment — never javascript:/data:
 *  - HTML comments are removed except the `<!-- slot:x -->` / `<!-- REVIEW: … -->` markers used by
 *    the legal renderer and the copy review process
 * Applied on save (admin actions) and again on render (defence in depth).
 */
const ALLOWED_TAGS: Record<string, ReadonlySet<string>> = {
  p: new Set(['class']),
  br: new Set(),
  hr: new Set(),
  h2: new Set(['id', 'class']),
  h3: new Set(['id', 'class']),
  h4: new Set(['id', 'class']),
  ul: new Set(['class']),
  ol: new Set(['class', 'start']),
  li: new Set(['class']),
  strong: new Set(),
  b: new Set(),
  em: new Set(),
  i: new Set(),
  u: new Set(),
  s: new Set(),
  small: new Set(),
  sup: new Set(),
  sub: new Set(),
  code: new Set(),
  pre: new Set(),
  blockquote: new Set(['cite']),
  a: new Set(['href', 'title', 'rel', 'target', 'hreflang']),
  table: new Set(['class']),
  thead: new Set(),
  tbody: new Set(),
  tfoot: new Set(),
  tr: new Set(),
  th: new Set(['colspan', 'rowspan', 'scope']),
  td: new Set(['colspan', 'rowspan']),
  div: new Set(['class']),
  span: new Set(['class', 'lang']),
  img: new Set(['src', 'alt', 'width', 'height', 'loading']),
  figure: new Set(['class']),
  figcaption: new Set(),
  dl: new Set(),
  dt: new Set(),
  dd: new Set(),
};

/** Tags whose whole subtree is removed. */
const DROP_WITH_CONTENT = new Set([
  'script',
  'style',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'svg',
  'math',
  'noscript',
  'template',
  'form',
  'input',
  'button',
  'select',
  'textarea',
  'link',
  'meta',
  'base',
  'head',
  'title',
  'video',
  'audio',
  'canvas',
]);

// control characters + NBSP, which browsers strip inside URLs (e.g. a NUL inside "javascript:")
const CONTROL_CHARS = new RegExp(
  '[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + String.fromCharCode(160) + ']',
  'g',
);
const SAFE_TOKEN = /^[A-Za-z0-9_-]+$/;
const SAFE_CLASS = /^[A-Za-z0-9_\- ]+$/;
const SAFE_INT = /^\d{1,4}$/;

function safeUrl(raw: string): string | null {
  const value = raw.trim().replace(CONTROL_CHARS, '');
  if (value === '') return null;
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (
    value.startsWith('/') ||
    value.startsWith('#') ||
    value.startsWith('./') ||
    value.startsWith('../')
  )
    return value;
  // anything with a scheme-like prefix (javascript:, data:, vbscript:, …) is rejected
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  return value; // plain relative path like "poradna/x"
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const ATTR_RE = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function rebuildAttributes(tag: string, rawAttrs: string): string {
  const allowed = ALLOWED_TAGS[tag];
  if (!allowed || !rawAttrs.trim()) return '';
  const out: string[] = [];
  let hasTargetBlank = false;
  let hasRel = false;
  for (const m of rawAttrs.matchAll(ATTR_RE)) {
    const name = (m[1] ?? '').toLowerCase();
    if (!allowed.has(name)) continue;
    const value = (m[2] ?? m[3] ?? m[4] ?? '').trim();
    let keep: string | null = null;
    switch (name) {
      case 'href':
      case 'src':
      case 'cite':
        keep = safeUrl(value);
        break;
      case 'id':
        keep = SAFE_TOKEN.test(value) ? value : null;
        break;
      case 'class':
        keep = SAFE_CLASS.test(value) ? value : null;
        break;
      case 'colspan':
      case 'rowspan':
      case 'width':
      case 'height':
      case 'start':
        keep = SAFE_INT.test(value) ? value : null;
        break;
      case 'target':
        keep = value === '_blank' ? '_blank' : null;
        if (keep) hasTargetBlank = true;
        break;
      case 'rel':
        keep = SAFE_CLASS.test(value) ? value : null;
        if (keep) hasRel = true;
        break;
      case 'loading':
        keep = value === 'lazy' || value === 'eager' ? value : null;
        break;
      case 'scope':
        keep = value === 'col' || value === 'row' ? value : null;
        break;
      default:
        keep = value.length <= 500 ? value : null;
    }
    if (keep !== null) out.push(`${name}="${escapeAttr(keep)}"`);
  }
  if (tag === 'a' && hasTargetBlank && !hasRel) out.push('rel="noopener noreferrer"');
  return out.length ? ' ' + out.join(' ') : '';
}

const TOKEN_RE = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)\/?>/g;

export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return '';
  const html = input.replace(CONTROL_CHARS, '');
  let out = '';
  let last = 0;
  const dropStack: string[] = [];
  for (const m of html.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    const text = html.slice(last, idx);
    if (dropStack.length === 0) out += text;
    last = idx + m[0].length;
    const token = m[0];
    if (token.startsWith('<!--')) {
      if (dropStack.length === 0 && /^<!--\s*(slot:[a-zA-Z]+|REVIEW:[^>]*)\s*-->$/.test(token))
        out += token;
      continue;
    }
    const name = (m[1] ?? '').toLowerCase();
    const closing = token.startsWith('</');
    if (DROP_WITH_CONTENT.has(name)) {
      if (closing) {
        const i = dropStack.lastIndexOf(name);
        if (i >= 0) dropStack.splice(i);
      } else if (!token.endsWith('/>')) {
        dropStack.push(name);
      }
      continue;
    }
    if (dropStack.length > 0) continue;
    if (!(name in ALLOWED_TAGS)) continue; // unwrap unknown tags
    if (closing) {
      if (name !== 'br' && name !== 'hr' && name !== 'img') out += `</${name}>`;
      continue;
    }
    const selfClosing = name === 'br' || name === 'hr' || name === 'img';
    out += `<${name}${rebuildAttributes(name, m[2] ?? '')}${selfClosing ? ' /' : ''}>`;
  }
  if (dropStack.length === 0) out += html.slice(last);
  return out;
}
