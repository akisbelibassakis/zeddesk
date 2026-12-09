// ZX81 checks: boots, BASIC runs, SAVE and LOAD through the ROM traps: node test/zx81-test.js
'use strict';
const fs = require('fs'), path = require('path');
const { ZX81, ZX80, ZX81Tape } = require('../js/zx81.js');
const KEYMAP = {};
['\u0001ZXCV', 'ASDFG', 'QWERT', '12345', '09876', 'POIUY', '\nLKJH', ' .MNB'].forEach((r, ri) => [...r].forEach((c, b) => { KEYMAP[c] = [ri, b]; }));
function type(zx, text) { // " is SHIFT+P; after NEWLINE the ROM lists the program, so wait a second
  let after = 0;
  for (const c of text) {
    const w = after; after = c === '\n' ? 60 : 0;
    zx.typeKeys([{ keys: c === '"' ? [[0, 0], KEYMAP.P] : [KEYMAP[c]], wait: w }]);
  }
  for (let i = 0; i < 2000 && zx.keyQueue.length; i++) zx.runFrame();
  for (let i = 0; i < 60; i++) zx.runFrame();
}
// the screen as text: the display file, 24 lines of up to 32 characters
const CH = ' ??????????"£$:?()><=+-*/;,.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function screenText(zx) {
  let a = (zx.read(0x400c) | zx.read(0x400d) << 8) + 1, out = '', line = '';
  for (let n = 0; n < 24 * 33 && out.split('\n').length <= 24; a++) {
    const c = zx.read(a);
    if (c === 0x76) { out += line.trimEnd() + '\n'; line = ''; continue; }
    line += CH[c & 0x3f] || '?';
  }
  return out;
}
let fails = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails++; };
const zx = new ZX81(44100);
zx.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', 'zx81.rom'))));
for (let i = 0; i < 150; i++) zx.runFrame();
check(zx.read(0x4028) === 55, 'boots for a 50 Hz television (MARGIN 55)');
check(zx.screen.some(c => (c & 0xff) < 0x40), 'the K cursor is on the screen');
type(zx, '10P"HELLO WORLD"\n20G10\nR\n');
const t = screenText(zx);
check(t.startsWith('HELLO WORLD\nHELLO WORLD'), 'BASIC: PRINT in a loop fills the screen');
check(/5\/10/.test(t), 'report 5/10 (screen full)');
let saved = null;
zx.onSave = p => { saved = p; };
type(zx, 'S"DEMO"\n');
check(saved && saved.name === 'DEMO' && saved.data.length > 100, 'SAVE "DEMO" gives a program of ' + (saved ? saved.data.length : 0) + ' bytes');
zx.reset();
for (let i = 0; i < 150; i++) zx.runFrame();
zx.insertTape(ZX81Tape.fromP(saved.data, 'DEMO'));
type(zx, 'J""\n');
type(zx, 'R\n');
check(screenText(zx).startsWith('HELLO WORLD'), 'LOAD "" brings it back and it runs');
// the recorder's PAUSE: a LOAD waits while the tape is held, and goes on when it is released
zx.reset();
for (let i = 0; i < 150; i++) zx.runFrame();
zx.insertTape(ZX81Tape.fromP(saved.data, 'DEMO'));
zx.tapePaused = true;
type(zx, 'J""\n');
for (let i = 0; i < 100; i++) zx.runFrame();
check(zx.tape.pos === 0, 'PAUSE: LOAD "" waits, the tape is not read');
zx.tapePaused = false;
for (let i = 0; i < 100; i++) zx.runFrame();
check(zx.tape.pos === 1, 'PAUSE released: the LOAD goes on and reads the tape');
type(zx, 'R\n');
check(screenText(zx).startsWith('HELLO WORLD'), 'the program loaded after the pause runs');
// the ZX Printer: LPRINT prints a line of 8 rows of dots; COPY prints the whole screen (22 lines)
const rows = [];
zx.onPrint = r => rows.push(r);
zx.reset();
for (let i = 0; i < 150; i++) zx.runFrame();
rows.length = 0;
zx.typeKeys([{ keys: [[1, 1], [0, 0]], wait: 30 }]); // LPRINT: SHIFT+S
type(zx, '"ZX81"\n');
const dots = rows.reduce((n, r) => n + r.reduce((m, b) => m + (b.toString(2).split('1').length - 1), 0), 0);
check(rows.length === 8 && dots > 40, 'LPRINT "ZX81" prints 8 rows of dots (' + rows.length + ' rows, ' + dots + ' dots)');
for (let i = 0; i < 100; i++) zx.runFrame();
rows.length = 0;
type(zx, 'Z\n'); // COPY
check(rows.length === 22 * 8, 'COPY prints the screen: ' + rows.length + ' rows');
// the ZX80: boots, PRINT 2+2 (O is PRINT), SAVE (E) and LOAD (W) through its ROM's traps
const z0 = new ZX80(44100);
z0.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', 'zx80.rom'))));
for (let i = 0; i < 150; i++) z0.runFrame();
check(z0.screen.some(c => (c & 0xff) < 0x40), 'ZX80: the K cursor is on the screen');
type(z0, 'O2');
z0.typeKeys([{ keys: [[0, 0], [6, 2]] }]); // SHIFT+K: +
type(z0, '2\n');
check(screenText(z0).startsWith('4\n'), 'ZX80: PRINT 2+2 gives 4');
type(z0, '\n10O7\n'); // the first key after a result only brings the listing back
let saved80 = null;
z0.onSave = p => { saved80 = p; };
type(z0, 'E\n');
check(saved80 && saved80.data.length > 40, 'ZX80: SAVE gives ' + (saved80 ? saved80.data.length : 0) + ' bytes');
z0.reset();
for (let i = 0; i < 150; i++) z0.runFrame();
z0.insertTape(ZX81Tape.fromP(saved80.data));
type(z0, 'W\n');
type(z0, 'A\n'); // LIST
check(/10 PRINT/.test(screenText(z0).replace(/\s+/g, ' ')), 'ZX80: LOAD brings the program back (LIST shows it)');
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
