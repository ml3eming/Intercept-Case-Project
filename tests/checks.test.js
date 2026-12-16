'use strict';
// Checks that keep the page honest: no network, storage, inline code or markup from
// text (security-design.md), no data numbers hidden in code, the tracking stub, and size.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

// The five own files. A later unit that adds a file adds it here, in one place.
const OWN_FILES = ['index.html', 'style.css', 'data.js', 'game.js', 'ui.js'];

function read(name) {
  return fs.readFileSync(path.join(root, name), 'utf8');
}

function stripJsComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
}

function stripHtmlComments(src) {
  return src.replace(/<!--[\s\S]*?-->/g, '');
}

function stripStrings(src) {
  return src.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
}

// Each pattern: what it forbids, where, and one sample bad line that must match it.
const PATTERNS = [
  { name: 'network from code', regex: /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts/, files: ['game.js', 'ui.js', 'data.js'], bad: "fetch('https://example.com')" },
  { name: 'storage', regex: /localStorage|sessionStorage|indexedDB|document\.cookie/, files: ['game.js', 'ui.js', 'data.js'], bad: "localStorage.setItem('a', 'b')" },
  { name: 'markup or code made from text', regex: /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/, files: ['ui.js', 'game.js'], bad: 'el.innerHTML = text;' },
  // game.js whole-word lists (security-design.md); each has its own sample bad line below.
  { name: 'game.js network words', regex: /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts)\b/, files: ['game.js'], bad: 'sendBeacon(url);' },
  { name: 'game.js storage and page words', regex: /\b(?:localStorage|sessionStorage|indexedDB|document|window|navigator|location|cookie)\b/, files: ['game.js'], bad: 'var w = window.innerWidth;' },
  { name: 'game.js code-from-text words', regex: /\b(?:eval|innerHTML|outerHTML|insertAdjacentHTML)\b|\bFunction\(|document\.write/, files: ['game.js'], bad: 'var f = Function("return 1");' },
  { name: 'game.js logging', regex: /\bconsole\b/, files: ['game.js'], bad: 'console.log(x);' },
  { name: 'game.js personal-data words', regex: /\b(?:form|email|password|username|userId)\b/, files: ['game.js'], bad: 'var email = a;' },
  { name: 'newer syntax: optional chaining or nullish coalescing (NFR4.2)', regex: /\?\.|\?\?/, files: ['game.js'], bad: 'var a = b?.c ?? d;' },
  { name: 'text inputs or forms', regex: /<form|<input type="text"|<textarea/, files: ['index.html', 'ui.js'], bad: '<input type="text" name="a">' },
  { name: 'inline script with a body', regex: /<script(?![^>]*\ssrc=)[^>]*>\s*\S/, files: ['index.html'], bad: '<script>alert(1)</script>' },
  { name: 'style attribute', regex: / style="/, files: ['index.html'], bad: '<p style="color:red">x</p>' },
  { name: 'inline event handler', regex: /<[^>]+\son[a-z]+=/, files: ['index.html'], bad: '<button onclick="go()">x</button>' },
  // ui.js fences added in unit 4 (security-design.md). The screen makes elements both with
  // document.createElement( and with its own node( helper, so each search matches either, with
  // single or double quotes around the element name.
  { name: 'scripted text box, form or select in ui.js (NFR7.1)', regex: /(?:createElement\(|\bnode\()\s*(['"])(?:textarea|form|select)\1/, files: ['ui.js'], bad: "var box = node('textarea', '');" },
  { name: 'input made by the node helper in ui.js (only the radio input is built directly) (NFR7.1)', regex: /\bnode\(\s*(['"])input\1/, files: ['ui.js'], bad: 'var box = node("input", null, "field");' },
  { name: 'a .type assignment other than radio in ui.js (NFR7.1)', regex: /\.type\s*=(?!=)(?!\s*(['"])radio\1)/, files: ['ui.js'], bad: "box.type = 'text';" },
  { name: 'a type attribute other than button or radio in ui.js (NFR7.1)', regex: /setAttribute\(\s*(['"])type\1\s*,(?!\s*(['"])(?:button|radio)\2)/, files: ['ui.js'], bad: "box.setAttribute('type', 'text');" },
  { name: 'personal-data words in ui.js (NFR7.1)', regex: /email|password|username|userid|cookie/i, files: ['ui.js'], bad: "var email = node('p', 'Your email');" },
  { name: 'new Image in ui.js (NFR7.2)', regex: /new\s+Image\b/, files: ['ui.js'], bad: 'var pic = new Image();' },
  { name: 'script, link, frame, object, embed or img element made in ui.js (NFR7.2)', regex: /(?:createElement\(|\bnode\()\s*(['"])(?:script|link|frame|iframe|object|embed|img)\1/, files: ['ui.js'], bad: "var s = document.createElement('script');" },
  { name: 'an address assigned with .src or .href in ui.js (NFR7.2)', regex: /\.(?:src|href)\s*=(?!=)/, files: ['ui.js'], bad: "link.href = 'https://example.com/a.css';" },
  { name: 'a style set as an attribute in ui.js (NFR7.5)', regex: /setAttribute\(\s*(['"])style\1/, files: ['ui.js'], bad: "el.setAttribute('style', 'width: 3px');" },
  // Unit 5: the style sheet alone decides the layout and holds every colour.
  { name: 'a resize listener in ui.js (NFR5.3)', regex: /(['"])resize\1|\bonresize\b|ResizeObserver/, files: ['ui.js'], bad: "window.addEventListener('resize', render);" },
  { name: 'a hex or rgb colour value in ui.js (NFR9.2)', regex: /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\brgba?\s*\(/, files: ['ui.js'], bad: "el.style.color = '#C6F432';" },
  // Unit 6: the clipboard is only ever written, and no link is ever made.
  { name: 'reading the clipboard in ui.js (NFR7.3)', regex: /\breadText\b|clipboard\s*\.\s*read|\.read\s*\(|\[\s*(['"])read\1\s*\]/, files: ['ui.js'], bad: 'navigator.clipboard.readText().then(show);' },
  { name: 'a link made or an href set in ui.js (NFR7.7)', regex: /(?:createElement\(|\bnode\()\s*(['"])[aA]\1|\.href\b\s*=(?!=)|(['"])(?:xlink:)?href\2/, files: ['ui.js'], bad: "var link = node('a', 'See chips');" }
];

test('the unit 6 text searches catch each spelling and stay quiet on the copy line', () => {
  const byName = (start) => PATTERNS.find((p) => p.name.startsWith(start)).regex;
  const read = byName('reading the clipboard');
  const link = byName('a link made');
  ['clipboard.readText()', 'navigator.clipboard.read()', 'clip.read()', "clip['read']()", "clip['readText']()"]
    .forEach((line) => assert.ok(read.test(line), line));
  ["document.createElement('a')", 'node("a", text)', "a.href = 'x';", "el.setAttribute('href', 'x');",
    'el.setAttribute("href", url);', "el['href'] = url;", "el.setAttributeNS(ns, 'xlink:href', url);"]
    .forEach((line) => assert.ok(link.test(line), line));
  ['pending = clipboard.writeText(text);', "node('pre', text, 'share-text')", "node('table', null)"].forEach((line) => {
    assert.ok(!read.test(line) && !link.test(line), line);
  });
});

// Each new ui.js search must catch the variants it names: both element helpers and both quote styles.
test('the unit 4 text searches catch both element helpers and both quote styles', () => {
  const byName = (start) => PATTERNS.find((p) => p.name.startsWith(start)).regex;
  const elements = byName('script, link, frame');
  for (const tag of ['script', 'link', 'frame', 'iframe', 'object', 'embed', 'img']) {
    for (const quote of ["'", '"']) {
      assert.ok(elements.test('document.createElement(' + quote + tag + quote + ')'), 'createElement ' + tag + quote);
      assert.ok(elements.test('node(' + quote + tag + quote + ', null)'), 'node ' + tag + quote);
    }
  }
  const boxes = byName('scripted text box');
  for (const tag of ['textarea', 'form', 'select']) {
    for (const quote of ["'", '"']) {
      assert.ok(boxes.test('document.createElement(' + quote + tag + quote + ')'), 'createElement ' + tag + quote);
      assert.ok(boxes.test('node(' + quote + tag + quote + ')'), 'node ' + tag + quote);
    }
  }
  const style = byName('a style set as an attribute in ui.js');
  assert.ok(style.test('el.setAttribute("style", "x")') && style.test("el.setAttribute('style', 'x')"));
  const typed = byName('a .type assignment');
  assert.ok(typed.test('b.type = "text";') && typed.test("b.type = 'password';") && typed.test('b.type = kind;'));
  assert.ok(!typed.test("input.type = 'radio';") && !typed.test('input.type = "radio";'), 'a radio type is allowed');
  const attr = byName('a type attribute other than');
  assert.ok(attr.test('b.setAttribute("type", "text")') && attr.test("b.setAttribute('type', kind)"));
  assert.ok(!attr.test("b.setAttribute('type', 'button')") && !attr.test('b.setAttribute("type", "radio")'));
});

test('the unit 4 text searches stay quiet on the ordinary building lines of ui.js', () => {
  const ok = ["var b = node('button', label, '');", "b.setAttribute('type', 'button');", "input.type = 'radio';",
    "fill.style.width = fillText;", "row.style.setProperty('--chip', chip.colour);", "var n = document.createElement(tag);"];
  const names = ['scripted text box', 'input made by the node helper', 'a .type assignment', 'a type attribute other than',
    'new Image', 'script, link, frame', 'an address assigned', 'a style set as an attribute in ui.js'];
  for (const start of names) {
    const regex = PATTERNS.find((p) => p.name.startsWith(start)).regex;
    for (const line of ok) { assert.ok(!regex.test(line), start + ' wrongly matches: ' + line); }
  }
});

// The three loader lines at the end of game.js, matched as exact whole lines. They are the
// only lines allowed to touch globals; the test below fails if any is missing or changed.
const LOADER_LINES = [
  "var root = (typeof window !== 'undefined') ? window : globalThis;",
  'root.ChipQuest = Object.assign(root.ChipQuest || {}, { rules: rules });',
  "if (typeof module !== 'undefined') { module.exports = rules; }"
];

function withoutLoaderLines(src) {
  return src.split('\n').filter((line) => !LOADER_LINES.includes(line)).join('\n');
}

function searchable(name) {
  const src = read(name);
  if (name === 'game.js') { return withoutLoaderLines(stripJsComments(src)); }
  return name.endsWith('.html') ? stripHtmlComments(src) : stripJsComments(src);
}

test('game.js ends with the three loader lines exactly, as whole lines (NFR7.2)', () => {
  const lines = read('game.js').split('\n').filter((line) => line.trim() !== '');
  assert.deepStrictEqual(lines.slice(-3), LOADER_LINES);
  for (const loader of LOADER_LINES) {
    assert.strictEqual(lines.filter((line) => line === loader).length, 1, 'once: ' + loader);
  }
});

test('removing the loader lines removes only those lines', () => {
  const sample = 'a();\n' + LOADER_LINES[0] + '\nwindow.x = 1;\n' + LOADER_LINES[2];
  assert.strictEqual(withoutLoaderLines(sample), 'a();\nwindow.x = 1;');
});

for (const p of PATTERNS) {
  test('text search proves its own pattern: ' + p.name, () => {
    assert.ok(p.regex.test(p.bad), 'the sample bad line matches');
  });
  test('text search finds nothing: ' + p.name, () => {
    for (const file of p.files) {
      assert.ok(!p.regex.test(searchable(file)), file + ' contains forbidden pattern: ' + p.name);
    }
  });
}

test('the comment stripper removes comments so words in comments are never matched', () => {
  assert.strictEqual(stripJsComments('a(); // fetch(\nb();').includes('fetch('), false);
  assert.strictEqual(stripJsComments('/* localStorage */ x').includes('localStorage'), false);
  assert.strictEqual(stripHtmlComments('<!-- <form> --><p></p>').includes('<form'), false);
});

test('game.js never reads the page or data.js (NFR8.1)', () => {
  const code = searchable('game.js');
  assert.ok(!/\bwindow\b|\bdocument\b|require\(['"]\.\/data/.test(code));
  assert.ok(!/ChipQuest\.data/.test(code));
});

test('require of game.js works in Node with no page (NFR8.1)', () => {
  assert.strictEqual(typeof window, 'undefined');
  assert.strictEqual(typeof document, 'undefined');
  const loaded = require('../game.js');
  assert.strictEqual(typeof loaded.finalSummary, 'function');
  assert.strictEqual(typeof loaded.checkData, 'function');
  assert.strictEqual(globalThis.ChipQuest.rules, loaded);
});

test('no framework import and no package.json (NFR12.1, NFR12.4)', () => {
  for (const file of ['game.js', 'ui.js', 'data.js']) {
    const code = stripJsComments(read(file));
    assert.ok(!/^\s*import\s/m.test(code), file + ' has an import');
    assert.ok(!/require\(/.test(code), file + ' calls require');
  }
  assert.strictEqual(fs.existsSync(path.join(root, 'package.json')), false);
});

test('no number from the data file is written as a literal in game.js or ui.js (NFR9.1)', () => {
  const data = require('../data.js');
  const values = new Set();
  data.chips.forEach((c) => ['speed', 'accuracy', 'power', 'cost'].forEach((k) => values.add(c[k])));
  data.jobs.forEach((j) => ['battery', 'budgetPerDevice', 'devices', 'threatSpeed', 'catchesToWin'].forEach((k) => values.add(j[k])));
  Object.values(data.settings).forEach((v) => values.add(v));
  // 0 to 3 are counting numbers the code itself may use (NFR9.1).
  const list = Array.from(values).filter((v) => v > 3);
  const regex = new RegExp('(?<![\\w.])(?:' + list.join('|') + ')(?![\\w.])');
  for (const file of ['game.js', 'ui.js']) {
    const code = stripStrings(stripJsComments(read(file)));
    const hit = code.match(regex);
    assert.strictEqual(hit, null, file + ' has the data number ' + (hit && hit[0]));
  }
  assert.ok(regex.test('x = 8;'), 'the number search matches a sample literal');
});

test('the page has the required static pieces', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /<title>Chip Quest<\/title>/);
  assert.match(html, /Loading the game\.\.\. If this stays on screen, reload the page\./);
  assert.match(html, /<noscript>[\s\S]*This game needs JavaScript\.[\s\S]*<\/noscript>/);
  assert.match(html, /Numbers and chips are illustrative\./);
  assert.match(html, /Presented by Halden Microsystems/);
  // Content security tag is the first element in the head.
  assert.match(html, /<head>\s*<meta http-equiv="Content-Security-Policy"/);
  assert.match(html, /connect-src 'none'/);
  // Scripts in order, font stylesheet is the last element before </body>.
  const order = ['data.js', 'game.js', 'ui.js'].map((f) => html.indexOf('src="' + f + '"'));
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2]);
  assert.match(html, /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*display=swap">\s*<\/body>/);
  const outside = html.match(/https?:\/\/[^"'\s>]+/g).filter((u) => !/^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(u));
  assert.deepStrictEqual(outside, []);
});

test('the five own files together are under 500 KB (NFR3.2)', () => {
  let total = 0;
  for (const file of OWN_FILES) { total += fs.statSync(path.join(root, file)).size; }
  assert.ok(total < 500 * 1024, 'total bytes: ' + total);
});

// ---------- the tracking stub ----------

// ui.js is run in an isolated context (no file name), so Node's coverage report keeps
// to game.js and data.js; the screens themselves are verified by the manual play-through.
const vm = require('node:vm');

let fetchCalled = false;
const sandbox = { console, fetch: () => { fetchCalled = true; } };
vm.runInNewContext(read('ui.js'), sandbox);
const ui = sandbox.ChipQuest.ui;

test('loading ui.js without a page does not start the screens and exposes track', () => {
  assert.strictEqual(sandbox.document, undefined);
  assert.strictEqual(typeof ui.track, 'function');
  assert.strictEqual(typeof ui.start, 'function');
});

function captureConsole(fn) {
  const lines = [];
  const original = console.log;
  console.log = (...args) => { lines.push(args.join(' ')); };
  try { fn(); } finally { console.log = original; }
  return lines;
}

test('track writes one console line per call and never throws', () => {
  const circular = {};
  circular.self = circular;
  const calls = [
    ['play'],
    ['scan', { scan: 1, hit: true }],
    [],
    [undefined, undefined],
    ['odd', circular],
    ['big', { n: BigInt(5) }],
    [null, null]
  ];
  const lines = captureConsole(() => {
    for (const args of calls) { assert.doesNotThrow(() => ui.track(...args)); }
  });
  assert.strictEqual(lines.length, calls.length);
  assert.ok(lines[0].startsWith('chipquest:play'));
  assert.ok(lines[1].includes('"hit":true'));
});

test('track never throws even when the console itself fails', () => {
  const original = console.log;
  console.log = () => { throw new Error('console broken'); };
  try {
    assert.doesNotThrow(() => ui.track('play'));
  } finally {
    console.log = original;
  }
});

test('track makes no network call', () => {
  captureConsole(() => ui.track('deploy', { chip: 'halden' }));
  assert.strictEqual(fetchCalled, false);
});

// ---------- the balance simulation fences (unit 3, security-design.md) ----------

// A small scanner reads sim/sim.js one character at a time, knowing line comments, block
// comments, single and double quoted strings and template strings, so a double slash inside
// a quoted string is not taken for a comment. It makes two views:
//   view A: comments removed, everything else as written (for the require targets and the path)
//   view B: comments removed and string contents removed; a template string's text parts are
//           removed but the code inside ${...} is kept (for every word ban)
function scanViews(src) {
  let a = '';
  let b = '';
  const stack = [{ type: 'code', braces: 0 }];
  let i = 0;
  while (i < src.length) {
    const top = stack[stack.length - 1];
    const ch = src[i];
    const two = src.slice(i, i + 2);
    if (top.type === 'template') {
      if (ch === '\\') { a += src.slice(i, i + 2); i += 2; continue; }
      if (ch === '`') { stack.pop(); a += ch; b += ch; i += 1; continue; }
      if (two === '${') { stack.push({ type: 'code', braces: 0 }); a += two; b += ' '; i += 2; continue; }
      a += ch;
      if (ch === '\n') { b += ch; }
      i += 1;
      continue;
    }
    if (two === '//') {
      while (i < src.length && src[i] !== '\n') { i += 1; }
      continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end === -1 ? src.length : end + 2;
      const blank = src.slice(i, stop).replace(/[^\n]/g, ' ');
      a += blank;
      b += blank;
      i = stop;
      continue;
    }
    if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== ch && src[j] !== '\n') { j += src[j] === '\\' ? 2 : 1; }
      a += src.slice(i, j + 1);
      b += ch + ch;
      i = j + 1;
      continue;
    }
    if (ch === '`') { stack.push({ type: 'template' }); a += ch; b += ch; i += 1; continue; }
    if (ch === '{') { top.braces += 1; }
    if (ch === '}') {
      if (top.braces === 0 && stack.length > 1) { stack.pop(); a += ch; b += ' '; i += 1; continue; }
      top.braces -= 1;
    }
    a += ch;
    b += ch;
    i += 1;
  }
  return { a, b };
}

// Whole-word, case-sensitive search for a word or a short phrase (a space means any spaces).
function wordRegex(word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
  return new RegExp('(?<![\\w$])' + escaped + '(?![\\w$])');
}

const SIM_BANS = [
  { name: 'no network or other program (NFR7.2)', words: ['fetch', 'XMLHttpRequest', 'WebSocket', 'child_process', 'spawn', 'exec', 'http', 'https', 'net', 'dgram', 'dns', 'worker_threads'], bad: "var r = fetch('x');" },
  { name: 'no code from text (NFR7.6)', words: ['eval', 'new Function'], bad: "var f = new Function('return 1');" },
  { name: 'no machine or time detail (NFR7.7)', words: ['Date', 'process.env', 'Math.random', 'hostname', 'os'], bad: 'var t = new Date();' },
  { name: 'no personal-data words (NFR7.1)', words: ['email', 'password', 'username', 'userId', 'cookie'], bad: 'var email = a;' }
];

const WRITE_WORDS = ['writeFile', 'writeFileSync', 'appendFile', 'appendFileSync', 'rename', 'unlink', 'rm', 'rmdir', 'mkdir', 'mkdirSync'];
const ALLOWED_REQUIRES = ['fs', 'path', '../game.js', '../data.js'];
const FIXED_PATH = "path.join(__dirname, '..', 'docs', 'balance.md')";

function banHits(view, words) {
  return words.filter((w) => wordRegex(w).test(view));
}

// The text between the braces that follow a start pattern, found by counting braces in view B.
function braceSpan(view, startRegex) {
  const m = startRegex.exec(view);
  if (!m) { return null; }
  const open = m.index + m[0].length;
  if (view[open] !== '{') { return null; }
  let depth = 0;
  for (let k = open; k < view.length; k += 1) {
    if (view[k] === '{') { depth += 1; }
    if (view[k] === '}') { depth -= 1; if (depth === 0) { return [open, k]; } }
  }
  return null;
}

// Write words may appear only inside saveReport and defaultIo, and saveReport itself holds none.
function writeProblems(b) {
  const problems = [];
  const saver = braceSpan(b, /function\s+saveReport\s*\([^)]*\)\s*/);
  const io = braceSpan(b, /\bdefaultIo\s*=\s*/);
  if (!saver) { problems.push('saveReport not found'); }
  if (!io) { problems.push('defaultIo not found'); }
  const inside = (span, at) => span !== null && at >= span[0] && at <= span[1];
  WRITE_WORDS.forEach((word) => {
    const all = new RegExp(wordRegex(word).source, 'g');
    let m;
    while ((m = all.exec(b)) !== null) {
      if (inside(saver, m.index)) { problems.push(word + ' inside saveReport'); }
      else if (!inside(io, m.index)) { problems.push(word + ' outside saveReport and defaultIo'); }
    }
  });
  return problems;
}

function requireProblems(a) {
  const problems = [];
  const all = a.match(/\brequire\s*\(/g) || [];
  const found = [];
  const re = /\brequire\s*\(\s*(['"])([^'"]*)\1\s*\)/g;
  let m;
  while ((m = re.exec(a)) !== null) { found.push(m[2]); }
  if (all.length !== found.length) { problems.push('a require has a target that is not a plain string'); }
  found.forEach((t) => { if (!ALLOWED_REQUIRES.includes(t)) { problems.push('require of ' + t); } });
  ALLOWED_REQUIRES.forEach((t) => { if (found.filter((f) => f === t).length !== 1) { problems.push('require of ' + t + ' is not exactly once'); } });
  return problems;
}

function pathProblems(a) {
  const problems = [];
  const count = (text, part) => text.split(part).length - 1;
  if (count(a, FIXED_PATH) !== 1) { problems.push('the fixed path expression is not there exactly once'); }
  if (count(a, '__dirname') !== 1) { problems.push('__dirname is not only in the fixed path expression'); }
  if (count(a, 'path.join(') !== 1) { problems.push('another path.join'); }
  if (count(a, 'path.resolve(') !== 0) { problems.push('a path.resolve'); }
  return problems;
}

// A slash that opens a regular expression: the previous non-space character on its line is
// one of ( , = : [ ! & | ? { } ; or there is none (the slash starts the line). A division
// follows a name, a number or a closing bracket.
function regexLiteralProblems(b) {
  const problems = [];
  for (let k = 0; k < b.length; k += 1) {
    if (b[k] !== '/') { continue; }
    let p = k - 1;
    while (p >= 0 && (b[p] === ' ' || b[p] === '\t')) { p -= 1; }
    if (p < 0 || b[p] === '\n' || '(,=:[!&|?{};'.includes(b[p])) { problems.push('regular expression literal at ' + k); }
  }
  return problems;
}

const SIM_SRC = read('sim/sim.js');
const SIM = scanViews(SIM_SRC);

test('scanner: comments are removed from both views, quoted text only from view B', () => {
  const v = scanViews("var u = 'http://x'; // fetch\n/* eval */ var s = \"a // b\";\n");
  assert.ok(v.a.includes("'http://x'") && v.a.includes('"a // b"'), 'a double slash inside a string is not a comment');
  assert.ok(!v.a.includes('fetch') && !v.a.includes('eval'), 'comment words are gone from view A');
  assert.ok(!v.b.includes('http') && !v.b.includes('a // b'), 'string contents are gone from view B');
  assert.strictEqual(v.b.split('\n').length, v.a.split('\n').length, 'line structure is kept');
});

test('scanner: escaped quotes stay inside the string', () => {
  const v = scanViews("var s = 'it\\'s fetch'; var t = 1;");
  assert.ok(!v.b.includes('fetch'));
  assert.ok(v.b.includes('var t = 1;'));
});

test('scanner: template text is removed but code inside ${...} is kept in view B', () => {
  const v = scanViews('var s = `plain fetch ${eval(1)} and more ${ {a: 1}.a } end`; var z = 2;');
  assert.ok(!v.b.includes('fetch') && !v.b.includes('plain') && !v.b.includes('more'));
  assert.ok(v.b.includes('eval(1)'), 'code inside the placeholder is kept');
  assert.ok(v.b.includes('var z = 2;'), 'scanning carries on after the template with balanced braces');
  assert.ok(v.a.includes('plain fetch'));
});

test('scanner: an unfinished block comment does not hang', () => {
  assert.strictEqual(scanViews('var a = 1; /* open').b.includes('open'), false);
});

for (const ban of SIM_BANS) {
  test('text search proves its own pattern: ' + ban.name, () => {
    assert.ok(banHits(scanViews(ban.bad).b, ban.words).length > 0, 'the sample bad line is found');
    for (const word of ban.words) {
      assert.deepStrictEqual(banHits(scanViews('var q = ' + word + ';').b, ban.words).includes(word), true, word + ' is found');
    }
  });
  test('text search ignores comments, strings and longer names: ' + ban.name, () => {
    for (const word of ban.words) {
      const quiet = '// ' + word + '\nvar s = "' + word + '"; var my' + word + 'er = 1;';
      assert.deepStrictEqual(banHits(scanViews(quiet).b, [word]), [], word);
    }
  });
  test('text search finds nothing in sim/sim.js: ' + ban.name, () => {
    assert.deepStrictEqual(banHits(SIM.b, ban.words), []);
  });
}

test('text search finds a banned word hidden inside a template placeholder', () => {
  assert.deepStrictEqual(banHits(scanViews('var s = `${fetch(1)}`;').b, ['fetch']), ['fetch']);
});

test('sim/sim.js loads exactly four modules: fs, path, ../game.js, ../data.js (NFR7.3)', () => {
  assert.deepStrictEqual(requireProblems(SIM.a), []);
  assert.strictEqual(SIM.a.match(/\brequire\s*\(/g).length, 4, 'exactly four require calls');
});

test('text search proves its own pattern: the require check', () => {
  const base = "var fs = require('fs'); var path = require('path'); var g = require('../game.js'); var d = require('../data.js');";
  assert.deepStrictEqual(requireProblems(scanViews(base).a), []);
  assert.ok(requireProblems(scanViews(base + " var h = require('http');").a).length > 0, 'a fifth module');
  assert.ok(requireProblems(scanViews(base + ' var x = require(name);').a).length > 0, 'a target made from a variable');
  assert.ok(requireProblems(scanViews(base.replace("require('fs')", "require('node:fs')")).a).length > 0, 'a changed target');
  assert.ok(requireProblems(scanViews("var fs = require('fs');").a).length > 0, 'a missing module');
});

test('write words appear only inside saveReport and defaultIo, and saveReport holds none (NFR7.4)', () => {
  assert.deepStrictEqual(writeProblems(SIM.b), []);
});

test('text search proves its own pattern: the write words', () => {
  const shell = (saver, io, other) => 'var defaultIo = {' + io + '};\nfunction saveReport(t, io) {' + saver + '}\nfunction other() {' + other + '}';
  const good = shell('io.write(1, t);', 'w: function () { fs.writeFileSync(a, b); }, m: function () { fs.mkdirSync(a); }', 'return 1;');
  assert.deepStrictEqual(writeProblems(scanViews(good).b), []);
  assert.ok(writeProblems(scanViews(shell('fs.writeFileSync(a, t);', 'x: 1', 'return 1;')).b).some((p) => p.includes('inside saveReport')));
  assert.ok(writeProblems(scanViews(shell('io.write(1, t);', 'x: 1', 'fs.unlink(a);')).b).some((p) => p.includes('outside')));
  assert.ok(writeProblems(scanViews(shell('io.write(1, t);', 'x: 1', 'fs.rm(a);')).b).some((p) => p.includes('rm')));
  assert.ok(writeProblems(scanViews('function other() { fs.appendFile(a, b); }').b).length > 0, 'missing saver and io are named too');
  WRITE_WORDS.forEach((word) => {
    const probe = shell('io.write(1, t);', 'x: 1', 'fs.' + word + '(a);');
    assert.ok(writeProblems(scanViews(probe).b).some((p) => p.startsWith(word + ' ')), word);
  });
});

test('the one fixed path expression appears once and __dirname nowhere else (NFR7.5)', () => {
  assert.deepStrictEqual(pathProblems(SIM.a), []);
  assert.ok(SIM.a.includes(FIXED_PATH));
});

test('text search proves its own pattern: the fixed path', () => {
  const good = 'var t = ' + FIXED_PATH + ';';
  assert.deepStrictEqual(pathProblems(scanViews(good).a), []);
  const wrong = "var t = path.join(__dirname, '..', 'docs', 'other.md');";
  assert.ok(pathProblems(scanViews(wrong).a).length > 0, 'a wrong path literal');
  assert.ok(pathProblems(scanViews(good + ' var u = __dirname;').a).length > 0, '__dirname used elsewhere');
  assert.ok(pathProblems(scanViews(good + ' var u = path.join(dir, name);').a).length > 0, 'another path.join with variables');
  assert.ok(pathProblems(scanViews(good + ' var u = path.resolve(name);').a).length > 0, 'a path.resolve');
  assert.ok(pathProblems(scanViews(good + ' ' + good).a).length > 0, 'the expression twice');
  assert.ok(pathProblems(scanViews('var t = 1;').a).length > 0, 'the expression missing');
});

test('sim/sim.js has no regular-expression literals (the scanner cannot always tell them from a division)', () => {
  assert.deepStrictEqual(regexLiteralProblems(SIM.b), []);
});

test('text search proves its own pattern: regular-expression literals', () => {
  ['var r = /ab+c/;', 'x.split(/,/);', 'f(a, /x/);', 'var r = [/x/];', 'ok = !/x/.test(y);', 'a = b && /x/.test(c);',
    'a = b || /x/.test(c);', 'a = b ? /x/ : 1;', 'if (a) { /x/.test(b); }', 'var k = { r: /x/ };', 'a;/x/.test(b);', 'var r =\n  /x/;'].forEach((line) => {
    assert.ok(regexLiteralProblems(scanViews(line).b).length > 0, line);
  });
  ['var q = a / b;', 'var q = (a + b) / 2;', 'var q = a[1] / 3;', 'var q = 10 / n;', "var q = 'a/b';", '// a /x/ comment', 'var q = x\n  / y;'.replace('\n  / y', ' / y')].forEach((line) => {
    assert.deepStrictEqual(regexLiteralProblems(scanViews(line).b), [], line);
  });
});

test('the balance simulation file is a plain file with no package.json and no extra files in sim/', () => {
  assert.deepStrictEqual(fs.readdirSync(path.join(root, 'sim')), ['sim.js']);
  assert.strictEqual(fs.existsSync(path.join(root, 'package.json')), false);
});
