// The ZX Printer on the 48K (port FB): COPY prints the screen as 176 rows of 256 dots. node test/printer-test.js
'use strict';
const fs = require('fs'), path = require('path');
const { Spectrum } = require('../js/spectrum.js');
let fails = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails++; };
const zx = new Spectrum(44100);
zx.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', '48.rom')))); zx.reset();
const rows = []; zx.printer = true; zx.onPrint = r => rows.push(r);
for (let i = 0; i < 150; i++) zx.runFrame();
// type PRINT "HI" then COPY: P = [5,0] (PRINT), SYMBOL SHIFT+P = ", H = [6,4], I = [5,2]; COPY = Z [0,1]; ENTER = [6,0]
zx.typeKeys([{ keys: [[5, 0]] }, { keys: [[7, 1], [5, 0]] }, { keys: [[6, 4]] }, { keys: [[5, 2]] }, { keys: [[7, 1], [5, 0]] }, { keys: [[6, 0]] }]);
for (let i = 0; i < 100; i++) zx.runFrame();
zx.typeKeys([{ keys: [[0, 1]] }, { keys: [[6, 0]] }]); // COPY
for (let i = 0; i < 1500 && rows.length < 176; i++) zx.runFrame();
const dots = rows.reduce((n, r) => n + r.reduce((m, b) => m + (b.toString(2).split('1').length - 1), 0), 0);
check(rows.length === 176, 'COPY prints the 22 lines of the screen: 176 rows (' + rows.length + ')');
check(rows.every(r => r.length === 32), 'each row is 256 dots wide');
check(dots > 10, 'the "HI" is on the paper (' + dots + ' dots)');
// no printer plugged in: COPY does not hang the machine, nothing comes out
const z2 = new Spectrum(44100); z2.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', '48.rom')))); z2.reset();
let n2 = 0; z2.onPrint = () => n2++;
for (let i = 0; i < 150; i++) z2.runFrame();
z2.typeKeys([{ keys: [[0, 1]] }, { keys: [[6, 0]] }]);
for (let i = 0; i < 300; i++) z2.runFrame();
check(n2 === 0, 'without a printer nothing is printed');
console.log(fails ? 'FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
