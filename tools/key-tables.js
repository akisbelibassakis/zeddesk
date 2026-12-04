// Writes "what every key does" into the keyboard chapters of the three booklets in index.html (between the markers
// <!-- keytable:NAME --> ... <!-- /keytable:NAME -->; run again to refresh). The words come from the same data the
// keyboards on the desk are drawn from: KB_ROWS in js/retro.js (Spectrum), the key lists in zx81svg() and zx80svg() in js/art81.js.
// Also the author's note (A note from the author) in the ZX81 and ZX80 booklets, copied from the Spectrum booklet.
// Usage: node tools/key-tables.js
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const retro = fs.readFileSync(path.join(root, 'js/retro.js'), 'utf8');
const art = fs.readFileSync(path.join(root, 'js/art81.js'), 'utf8');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const arrows = { '⇦': '&larr;', '⇩': '&darr;', '⇧': '&uarr;', '⇨': '&rarr;' };
const word = s => s === '' ? '&nbsp;' : arrows[s] || esc(s).replace(/ \$/g, '$').replace(/^L (PRINT|LIST)$/, 'L$1').replace(/^PRINT$/, 'PRINT');
const kbd = k => '<kbd>' + esc(k) + '</kbd>';
const table = (head, rows) => '<table class="keycmds"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead>\n'
  + rows.map(r => '<tr>' + r.map((c, i) => i ? '<td>' + c + '</td>' : '<td>' + kbd(c) + '</td>').join('') + '</tr>').join('\n') + '\n</table>';

// ---------- Spectrum ----------
const kbRows = new Function('return ' + retro.slice(retro.indexOf('const KB_ROWS = ') + 16, retro.indexOf('];', retro.indexOf('const KB_ROWS = ')) + 1))();
const spec = {};
for (const row of kbRows) for (const k of row.keys) spec[k[0]] = k;
const COLOUR = { 1: 'blue', 2: 'red', 3: 'magenta', 4: 'green', 5: 'cyan', 6: 'yellow', 7: 'white', 0: 'black' };
const specNumbers = table(['Key', 'CAPS SHIFT', 'SYMBOL SHIFT', 'E mode', 'E mode + CAPS SHIFT', 'E mode + SYMBOL SHIFT'],
  '1234567890'.split('').map(n => {
    const k = spec[n], c = COLOUR[n];
    const e = n === '8' ? 'BRIGHT 0' : n === '9' ? 'BRIGHT 1' : 'PAPER ' + c, ec = n === '8' ? 'FLASH 0' : n === '9' ? 'FLASH 1' : 'INK ' + c;
    return [n, word(k[4]), word(k[3]), e, ec, word(k[5])];
  }));
const specLetters = table(['Key', 'Keyword (K)', 'SYMBOL SHIFT', 'E mode', 'E mode + SYMBOL SHIFT'],
  'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(l => { const k = spec[l]; return [l, word(k[2]), word(k[3]), word(k[4]), word(k[5])]; }));
const specText = `<h2>What every key does</h2>
<p>Each key gives different things in different modes. At the start of a line the cursor is a <b>K</b> and a letter key types the whole <b>keyword</b> printed on it: <b>P</b> is PRINT, <b>Z</b> is COPY. After that the cursor is an <b>L</b>, and the keys type letters and numbers.</p>
<p>Holding <b>SYMBOL SHIFT</b> gives the red sign or word on the key. <b>Extended mode</b> (E: <b>CAPS SHIFT</b> and <b>SYMBOL SHIFT</b> together, or Tab) gives the green word above the key, and with SYMBOL SHIFT the red word below it. Then the cursor goes back to L.</p>
<h3>The letter keys</h3>
${specLetters}
<h3>The number keys</h3>
<p>With CAPS SHIFT: the word printed above the key. In E mode a colour key gives the PAPER colour, with CAPS SHIFT the INK colour; 8 and 9 give BRIGHT and, with CAPS SHIFT, FLASH. In G mode (CAPS SHIFT + 9, and again to leave) the keys 1 to 8 give block pictures.</p>
${specNumbers}
<p>Other keys: <kbd>ENTER</kbd> ends the line; <kbd>SPACE</kbd> is a space, and with CAPS SHIFT it is BREAK.</p>`;

// ---------- ZX81 ----------
const z81src = art.slice(art.indexOf('function zx81svg()'));
const z81 = new Function('const c="c"; return ' + z81src.slice(z81src.indexOf('const K=[') + 8, z81src.indexOf('];', z81src.indexOf('{y:1400,x0:296')) + 1))();
const k81 = {};
for (const row of z81) for (const k of row.keys) k81[k[0] === 'Ø' ? '0' : k[0]] = k;
const z81Numbers = table(['Key', 'SHIFT'], '1234567890'.split('').map(n => [n, word(k81[n][1])]));
const z81Letters = table(['Key', 'Keyword (K)', 'SHIFT', 'FUNCTION (F)'],
  'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(l => { const k = k81[l]; return [l, word(k[2]), word(k[1]), word(k[3])]; }).concat([['.', '&nbsp;', ',', '&nbsp;']]));
const z81Text = `<h2>What every key does</h2>
<p>In <b>K</b> the letter keys type the keyword printed above them. In <b>F</b> (SHIFT + NEW LINE) they type the function word printed under them. <b>SHIFT</b> gives the sign or word printed on the key. These are the words on the keys:</p>
${z81Letters}
<p>The number keys give their digit; with SHIFT:</p>
${z81Numbers}
<p>NEW LINE ends the line. SPACE with SHIFT is BREAK.</p>`;

// ---------- ZX80 ----------
const z80src = art.slice(art.indexOf('function zx80svg'));
const z80 = new Function('const O=0,Y=0,W=0; return ' + z80src.slice(z80src.indexOf('const rows=[') + 11, z80src.indexOf('];', z80src.indexOf('keys:[\'SHIFT\'')) + 1))();
const k80 = {};
for (const row of z80) row.keys.forEach((k, i) => { k80[k] = { top: row.top[i] || '', sym: (row.sym || [])[i] || '' }; });
const z80Numbers = table(['Key', 'SHIFT'], '1234567890'.split('').map(n => [n, word(k80[n].top)]));
const z80Letters = table(['Key', 'Keyword (K)', 'SHIFT'],
  'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(l => [l, word(k80[l].top), word(k80[l].sym)]).concat([['.', '&nbsp;', ',']]));
const z80Text = `<h2>What every key does</h2>
<p>At the start of a line (the cursor is <b>K</b>) a letter key types the keyword printed above it. <b>SHIFT</b> gives the sign printed on the key. These are the words on the keys:</p>
${z80Letters}
<p>The number keys give their digit; with SHIFT they give the words printed over them:</p>
${z80Numbers}
<p>NEW LINE ends the line (SHIFT + NEW LINE is EDIT). SPACE with SHIFT is BREAK.</p>`;

function put(name, after, text) {
  const start = `<!-- keytable:${name} -->`, end = `<!-- /keytable:${name} -->`;
  const block = start + '\n' + text + '\n' + end;
  if (html.includes(start)) { html = html.slice(0, html.indexOf(start)) + block + html.slice(html.indexOf(end) + end.length); return; }
  const i = html.indexOf(after);
  if (i < 0) throw new Error('anchor not found: ' + after);
  html = html.slice(0, i) + block + '\n        ' + html.slice(i);
}
// each block goes at the end of its keyboard chapter, above the page number
function endOfChapter(id) { const i = html.indexOf('id="' + id + '"'); return html.indexOf('<div class="pn">', i); }
function putAtEnd(name, id, text) {
  const start = `<!-- keytable:${name} -->`, end = `<!-- /keytable:${name} -->`;
  if (html.includes(start)) return put(name, '', text);
  const i = endOfChapter(id);
  html = html.slice(0, i) + start + '\n' + text + '\n' + end + '\n        ' + html.slice(i);
}
putAtEnd('spectrum', 'ch-keys', specText);
putAtEnd('zx81', 'ch-z81keys', z81Text);
putAtEnd('zx80', 'ch-z80keys', z80Text);

// ---------- the author's note in the ZX81 and ZX80 booklets ----------
const note = html.slice(html.indexOf('<h2>A note from the author</h2>'), html.indexOf('<p class="sign">Akis Belibassakis</p>') + '<p class="sign">Akis Belibassakis</p>'.length);
const author = n => new RegExp('(<h2>The author</h2>\\s*<p>The emulator is written by Akis Belibassakis; the story of how it came about is in the note at the end of the ZX Spectrum\'s manual[^<]*</p>)');
for (const id of ['ch-z81about', 'ch-z80about']) {
  const a = html.indexOf('id="' + id + '"'), e = html.indexOf('</article>', a);
  let ch = html.slice(a, e);
  if (ch.includes('A note from the author')) continue;
  ch = ch.replace(/<h2>The author<\/h2>\s*<p>[^<]*<\/p>/, '<p>The emulator is written by Akis Belibassakis. Source code: github.com/akisbelibassakis/zx-spectrum</p>\n        ' + note);
  html = html.slice(0, a) + ch + html.slice(e);
}
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('index.html updated');
