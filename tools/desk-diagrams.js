// Writes each machine's desk diagram and its numbered list into the desk chapter of its booklet in index.html, between
// <!-- desk:NAME --> ... <!-- /desk:NAME --> (run again to refresh). The picture is drawn from tools/desk-layouts.json (where everything
// stands on the real desk: node tools/measure-desks.js) with the shapes of tools/desk-shapes.js; the words are in tools/desk-items.js.
// Usage: node tools/desk-diagrams.js
'use strict';
const fs = require('fs');
const path = require('path');
const { deskSvg } = require('./desk-shapes.js');
const { ITEMS } = require('./desk-items.js');
const LAYOUTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'desk-layouts.json'), 'utf8'));
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const NAMES = { 48: 'ZX Spectrum 48K', plus: 'ZX Spectrum+', 128: 'ZX Spectrum 128', plus2: 'ZX Spectrum +2', plus3: 'ZX Spectrum +3', if1: 'ZX Spectrum with Microdrive', zx81: 'ZX81', zx80: 'ZX80' };
const SPEC = ['48', 'plus', '128', 'plus2', 'plus3', 'if1'];
const open = m => `<!-- desk:${m} -->`, close = m => `<!-- /desk:${m} -->`;

// the nine channels (the order the computers came out), and how this set changes them
const CHANNEL_ROWS = [['1', 'ZX80'], ['2', 'ZX81'], ['3', 'ZX Spectrum 48K'], ['4', 'ZX Spectrum with Microdrive'], ['5', 'QL (coming in version 2.1)'], ['6', 'ZX Spectrum+'], ['7', 'ZX Spectrum 128'], ['8', 'ZX Spectrum +2'], ['9', 'ZX Spectrum +3']];
const HOW = {
  colour: 'Press a number button on the television; on a phone held upright, the arrows beside the number window.',
  plus2: 'Press a number on the remote.',
  plus3: 'Press SOURCE: it steps to the next computer, and the screen says which.',
  bw: 'Turn the CHANNEL knob: click it for the next channel, right-click for the one before, or roll the wheel over it.'
};
function channels(m, a) {
  const how = m === 'plus2' ? HOW.plus2 : m === 'plus3' ? HOW.plus3 : m === 'zx81' || m === 'zx80' ? HOW.bw : HOW.colour;
  return `<div class="together"${a}><h2>Channels</h2>
        <p>The television has nine channels, numbered in the order the computers came out; the numbers under the boxes on the shelf are the same. ${how} On a computer's keyboard, <b>Alt</b> + <b>1</b> to <b>9</b> does the same.</p>
        <table class="pckeys">${CHANNEL_ROWS.map(([n, t]) => `<tr><td>${n}</td><td>${t}</td></tr>`).join('')}</table>
        <p>Each computer waits, just as you left it, while you watch another one. F8 starts the one you are watching again.</p></div>`;
}
function block(m, forModel) {
  const rows = ITEMS[m], items = [];
  rows.forEach((row, i) => { if (LAYOUTS[m].pc[i]) items.push({ row, i, n: items.length + 1 }); }); // the numbers come from the PC desk; every desk shows the same ones
  const SIZE = { pc: 460, port: 135, land: 460 }, LABEL = { pc: '', port: ' (phone held upright)', land: ' (phone held sideways)' };
  const figs = ['pc', 'port', 'land'].map(v => {
    const its = items.filter(it => LAYOUTS[m][v][it.i]).map(it => ({ type: it.row[1], ...LAYOUTS[m][v][it.i], ...it.row[2], n: it.n }));
    return `<div class="deskfig" data-v="${v}"${forModel ? ` data-for="${m}"` : ''}>${deskSvg(its, 'The desk of the ' + NAMES[m] + LABEL[v], SIZE[v])}</div>`;
  }).join('\n        ');
  // <strong> inside the text: the booklet's style puts a gap before a second <b> in a list item (the one after the number)
  const list = items.map(it => `<li><b>${it.n}</b><b>${it.row[3]}</b> ${it.row[4].replace(/<(\/?)b>/g, '<$1strong>')}</li>`).join('\n          ');
  const a = forModel ? ` data-for="${m}"` : '';
  return `${figs}\n        <p class="figcap"${a}>Figure 1</p>\n        <ol class="parts"${a}>\n          ${list}\n        </ol>\n        ${channels(m, a)}`;
}
function fill(m) { // between the markers
  const a = html.indexOf(open(m)) + open(m).length, b = html.indexOf(close(m));
  if (a < open(m).length || b < 0) throw new Error('no markers for ' + m);
  html = html.slice(0, a) + '\n        ' + block(m, SPEC.includes(m)) + '\n        ' + html.slice(b);
}
const chapter = id => { const a = html.indexOf('id="' + id + '"'); return [a, html.indexOf('</article>', a)]; };

// first time: the markers go where the old figure and list (Spectrums) or table (ZX81, ZX80) are
if (!html.includes(open('48'))) {
  const [a] = chapter('ch-desk');
  const from = html.indexOf('</p>', html.indexOf('The screen is laid out thus:', a)) + 4, to = html.indexOf('</ol>', from) + 5;
  html = html.slice(0, from) + '\n        ' + SPEC.map(m => open(m) + close(m)).join('\n        ') + html.slice(to);
}
for (const [m, id] of [['zx81', 'ch-z81desk'], ['zx80', 'ch-z80desk']]) {
  if (html.includes(open(m))) continue;
  const [a] = chapter(id), from = html.indexOf('<table>', a), to = html.indexOf('</table>', from) + 8;
  html = html.slice(0, from) + open(m) + close(m) + html.slice(to);
}
for (const m of Object.keys(ITEMS)) fill(m);
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('index.html: desk diagrams for', Object.keys(ITEMS).join(' '));
