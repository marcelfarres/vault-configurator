/* UI languages. English is the source text and the default. Every other language is one file,
 * i18n/<code>.js, loaded after this one by a <script> line in index.html:
 *
 *   const de = VaultI18n.language('de', 'Deutsch');
 *   de.add({'Stack': 'Stapel', ...});                          // keyed by the exact English text
 *   de.rule(/^(\d+) layers imported\.$/, n => `${n} Ebenen importiert.`);  // text with numbers or names
 *
 * Text with no translation stays English and is recorded, so a half-translated page is visible:
 * VaultI18n.missing() in the browser console lists it, ?i18n=check in the address marks it on the page,
 * and tests/test_i18n.cjs fails when a language misses any text of the page's own markup.
 * Presentation only: the same DOM nodes are kept when the language changes, so inputs, listeners and
 * running jobs survive. Names from files, presets, printers and users go through `raw` (or sit in a
 * translate="no" element of the markup) and are never translated. */
const VaultI18n = (() => {
  const KEY = 'vault-configurator-language';
  const languages = {en: {name: 'English', strings: Object.create(null), rules: []}};
  const sources = new WeakMap(), attributes = new WeakMap(), limits = new WeakMap(), missing = new Set();
  const check = typeof location !== 'undefined' && /[?&]i18n=check\b/.test(location.search);
  let language = 'en';
  try { language = localStorage.getItem(KEY) || 'en'; } catch {}

  function lookup(key) {  // the translation of one trimmed text, or undefined
    const L = languages[language];
    if (!L) return undefined;
    if (key in L.strings) return L.strings[key];
    for (const [pattern, render] of L.rules) {
      const match = key.match(pattern);
      if (match) return render(...match.slice(1));
    }
  }

  function translate(value) {
    const source = String(value ?? ''), key = source.trim();
    if (language === 'en' || !(language in languages) || !key) return source;
    const out = lookup(key);
    if (out !== undefined) return source.replace(key, () => out);
    if (/[A-Za-z]{3}/.test(key)) {  // a word, not a unit or size (mm, XL)
      missing.add(key);
      if (check) return source.replace(key, () => `⟦${key}⟧`);
    }
    return source;
  }

  function clip(value, limit) {  // CJK characters count double, so clipped labels keep their width
    if (!limit) return value;
    let width = 0, result = '';
    for (const character of value) {
      width += character.codePointAt(0) > 255 ? 2 : 1;
      if (width > limit) return result + '…';
      result += character;
    }
    return result;
  }

  function text(value, limit) {
    if (value instanceof Node) return value;
    const source = String(value ?? '');
    const node = document.createTextNode(clip(translate(source), limit));
    sources.set(node, source);
    if (limit) limits.set(node, limit);
    return node;
  }

  function attribute(node, name, value) {
    const source = String(value);
    if (!attributes.has(node)) attributes.set(node, new Map());
    attributes.get(node).set(name, source);
    node.setAttribute(name, translate(source));
  }

  function setText(node, value) { node.replaceChildren(text(value)); }

  function refresh() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (sources.has(node)) node.nodeValue = clip(translate(sources.get(node)), limits.get(node));
      const attrs = attributes.get(node);
      if (attrs) for (const [name, source] of attrs) node.setAttribute(name, translate(source));
    }
    document.documentElement.lang = language;
    document.title = translate('VAULT configurator');
    document.getElementById('language').value = language;
  }

  function setLanguage(next) {
    language = next in languages ? next : 'en';
    try { localStorage.setItem(KEY, language); } catch {}
    refresh();
  }

  function init() {
    if (!(language in languages)) language = 'en';
    // Only the page's own markup is scanned. Dynamic content is bound by the element helpers or setText.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('script, style, code, textarea, #language, [translate=no]')) continue;
      if (node.nodeValue.trim()) sources.set(node, node.nodeValue);
    }
    document.querySelectorAll('[title]:not([translate=no]), [placeholder]:not([translate=no]), optgroup[label]').forEach(node => {
      for (const name of ['title', 'placeholder', 'label']) {
        if (node.hasAttribute(name)) attribute(node, name, node.getAttribute(name));
      }
    });
    const menu = document.getElementById('language');
    menu.replaceChildren(...Object.entries(languages).map(([code, L]) => new Option(L.name, code)));
    menu.hidden = menu.options.length < 2;
    menu.onchange = () => setLanguage(menu.value);
    refresh();
  }

  return {
    language(code, name) {  // register a language (or add to it); returns {add, rule}
      const L = languages[code] || (languages[code] = {name, strings: Object.create(null), rules: []});
      return {add: entries => Object.assign(L.strings, entries), rule: (pattern, render) => L.rules.push([pattern, render])};
    },
    has: value => lookup(String(value ?? '').trim()) !== undefined,
    missing: () => [...missing].sort(),
    languages: () => Object.keys(languages),
    translate, text, attribute, setText, init, setLanguage,
    clipped: (value, isName) => isName ? document.createTextNode(clip(String(value), 52)) : text(value, 52),  // drawing labels
    raw: value => document.createTextNode(String(value ?? '')),  // file names, preset and user names
    get current() { return language; },
  };
})();
