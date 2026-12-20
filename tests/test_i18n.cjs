// Run with: node --test tests/test_i18n.cjs (no dependencies or archive needed).
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const HERE = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8');
// the language files, in the order index.html loads them
const FILES = [...page.matchAll(/<script src="\/(i18n[^"]*\.js)"><\/script>/g)].map(m => m[1]);

function load(saved, unavailable = false) {
  const context = vm.createContext({
    document: {documentElement: {}},
    localStorage: {getItem() { if (unavailable) throw Error('blocked'); return saved; }},
  });
  for (const file of FILES) vm.runInContext(fs.readFileSync(path.join(HERE, file), 'utf8'), context, {filename: file});
  const run = code => vm.runInContext(code, context);
  return {run, t: source => run(`VaultI18n.translate(${JSON.stringify(source)})`)};
}

// Text of the page's own markup, as VaultI18n.init() binds it: text nodes outside script, style, code
// and textarea, and title / placeholder / optgroup label attributes.
function markupTexts() {
  const body = page.slice(page.indexOf('<body>'), page.indexOf('<script>', page.indexOf('<body>')))
    .replace(/<(code|textarea|style)\b[^>]*>[\s\S]*?<\/\1>/g, '<br>').replace(/<[^>]*translate="no"[^>]*>/g, '<br>').replace(/<select id="language"[^>]*>[\s\S]*?<\/select>/, ' ');
  const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
  const texts = new Set();
  for (const m of body.matchAll(/\s(?:title|placeholder|label)="([^"]*)"/g)) texts.add(decode(m[1]).trim());
  for (const chunk of body.split(/<[^>]*>/)) texts.add(decode(chunk).trim());
  return [...texts].filter(s => /[A-Za-z]{3}/.test(s));  // as VaultI18n: a word, not a unit or size
}

test('index.html loads the engine first, then one file per language', () => {
  assert.equal(FILES[0], 'i18n.js');
  for (const file of FILES.slice(1)) assert.match(file, /^i18n\/[\w-]+\.js$/);
});

test('English by default; a stored language is kept; unknown or blocked storage means English', () => {
  for (const saved of [undefined, null, 'fr']) {
    const {t} = load(saved);
    assert.equal(t('Stack'), 'Stack');
  }
  assert.equal(load(undefined, true).t('Stack'), 'Stack');
  assert.equal(load('zh-CN').t('Stack'), '堆叠配置');
});

test('every language translates all text of the page markup (no half-translated page)', () => {
  const texts = markupTexts();
  assert.ok(texts.length > 50, `found only ${texts.length} texts in index.html`);
  for (const code of load().run('VaultI18n.languages()').filter(c => c !== 'en')) {
    const {run} = load(code);
    const gaps = texts.filter(s => !run(`VaultI18n.has(${JSON.stringify(s)})`));
    assert.deepEqual(gaps, [], `${code} has no translation for these texts of index.html`);
  }
});

test('untranslated dynamic text stays English and is listed by missing()', () => {
  const {run, t} = load('zh-CN');
  assert.equal(t('A message nobody translated yet'), 'A message nobody translated yet');
  assert.ok(run('VaultI18n.missing()').includes('A message nobody translated yet'));
});

test('English preserves every source message verbatim', () => {
  const {t} = load('en');
  for (const source of ['Stack', '  Depth ', 'Layer 2 · top — S · 2U · Drawers', '57% · My printer: reading Key (1/2)']) {
    assert.equal(t(source), source);
  }
});

test('dynamic help, layer and export progress preserve parameters', () => {
  const {t} = load('zh-CN');
  assert.equal(t('Layer 2 · top — L width · two S bays · 2U · Drawers'), '第 2 层 · 顶层 — L 宽度 · 两个 S 仓位 · 2U · 抽屉');
  assert.equal(t('The two kinds of module in the system: (pictures: S5, 2U)'), '系统包含两类模块：（图片：S5, 2U）');
  assert.equal(t('57% · My printer: reading Key (Turn On Supports) (1/2)'), '57% · My printer：正在读取 Key (Turn On Supports)（1/2）');
  assert.equal(t('done in 1.2s · '), '已完成，用时 1.2 秒 · ');
  assert.equal(t('files in output/my-vault · '), '文件位于 output/my-vault · ');
  assert.equal(t('no presets in that folder: pick the BambuStudio, OrcaSlicer folder itself (see the table)'), '该目录中没有预设：请直接选择 BambuStudio、OrcaSlicer 目录本身（见上表）');
  assert.equal(t(' 3 layers imported. '), ' 已导入 3 层。 ');
});

test('backend warnings retain original part names, dimensions and printer limits', () => {
  const {t} = load('zh-CN');
  const translated = t('L1 · S5 2U drawers: 1× Label (100.0×100.0×330.0 mm) cannot be printed. My printer: 330 mm tall, limit 320 mm (Z). It fits a Bambu Lab H2S (340×320×340 mm).');
  assert.match(translated, /第 1 层/);
  assert.match(translated, /1× Label（100\.0×100\.0×330\.0 mm）无法打印/);
  assert.match(translated, /My printer：高度 330 mm，上限 320 mm（Z）/);
  assert.equal(t('File not found: Key (Turn On Supports) (drawers universal)'), '未找到文件：Key (Turn On Supports)（drawers universal）');
});

test('export refusals and settings errors translate and keep part and printer names', () => {
  const {t} = load('zh-CN');
  assert.equal(t('ValueError: 2 pieces have no file in the archive (first: S5 Module 2F). Nothing was exported. Check that the archive folder holds the whole VAULT archive.'),
    'ValueError: 2 个零件在档案中没有文件（第一个：S5 Module 2F）。未导出任何内容。请检查档案文件夹是否包含完整的 VAULT 档案。');
  assert.equal(t('ValueError: No plates could be planned: Key Cap does not fit an export printer. Nothing was exported.'),
    'ValueError: 无法规划任何打印盘：Key Cap 无法放入导出打印机。未导出任何内容。');
  assert.match(t('ValueError: No test plates could be planned for the selected part groups. Nothing was exported.'), /测试打印盘/);
  assert.equal(t('ValueError: Shop printer bed X must be above 0.'), 'ValueError: Shop printer bed X 必须大于 0。');
  assert.equal(t('ValueError: Infill must be at most 1.'), 'ValueError: 填充率 不能大于 1。');
  assert.equal(t('ValueError: Part spacing needs a number.'), 'ValueError: 零件间距 需要填写数字。');
  assert.equal(t('ValueError: density must be above 0.'), 'ValueError: density 必须大于 0。');
});

test('plate summaries translate complete and incomplete allocations', () => {
  const {t} = load('zh-CN');
  assert.equal(t('10 of 10 printed pieces are on plates — nothing left out'), '10 个打印件中有 10 个已排入打印盘 — 无遗漏');
  assert.equal(t('≈110 g · ≈2h 03m · max height 100 mm'), '≈110 g · ≈2 小时 03 分钟 · 最大高度 100 mm');
});

test('unknown external errors, filenames and arbitrary names remain unchanged', () => {
  const {t} = load('zh-CN');
  for (const source of ['Spoolman: HTTP Error 503: Service Unavailable', 'TypeError: external SDK failure', '01. DRAWERS/S5/Label.stl', 'My PETG · special edition']) {
    assert.equal(t(source), source);
  }
});
