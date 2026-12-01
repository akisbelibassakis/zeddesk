// The ZX81 manual's TV pictures, taken from the emulator: node tools/manual-figures81.js (writes manual/fig81-*.bmp;
// convert them to PNG with any image tool). Each types into a freshly started ZX81 as the manual says.
'use strict';
const fs = require('fs'), path = require('path');
const { ZX81, ZX80, ZX81_W, ZX81_H } = require('../js/zx81.js');
const KM = {};
['\u0001ZXCV', 'ASDFG', 'QWERT', '12345', '09876', 'POIUY', '\nLKJH', ' .MNB'].forEach((r, ri) => [...r].forEach((c, b) => { KM[c] = [ri, b]; }));
// keys: plain characters, {S+x} for SHIFT+x, {NL} for NEWLINE, {F} for FUNCTION (SHIFT+NEWLINE)
function shot(name, seq, frames = 300, m = 81) {
  const zx = m === 80 ? new ZX80() : new ZX81();
  zx.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', 'zx' + m + '.rom'))));
  for (let i = 0; i < 150; i++) zx.runFrame();
  let w = 0;
  for (const t of seq.match(/\{[^}]+\}|./g) || []) {
    const keys = t === '{NL}' ? [KM['\n']] : t === '{F}' ? [[0, 0], KM['\n']] : t.startsWith('{S+') ? [[0, 0], KM[t[3]]] : [KM[t]];
    zx.typeKeys([{ keys, wait: w }]);
    w = t === '{NL}' ? 60 : 0;
  }
  for (let i = 0; i < 5000 && zx.keyQueue.length; i++) zx.runFrame();
  for (let i = 0; i < frames; i++) zx.runFrame();
  const rowBytes = ZX81_W * 3, size = 54 + rowBytes * ZX81_H, bmp = Buffer.alloc(size);
  bmp.write('BM'); bmp.writeUInt32LE(size, 2); bmp.writeUInt32LE(54, 10); bmp.writeUInt32LE(40, 14);
  bmp.writeInt32LE(ZX81_W, 18); bmp.writeInt32LE(-ZX81_H, 22); bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28);
  for (let i = 0; i < ZX81_W * ZX81_H; i++) { const c = zx.screen[i] & 0xff; bmp[54 + i * 3] = bmp[55 + i * 3] = bmp[56 + i * 3] = c > 128 ? 255 : 0; }
  fs.writeFileSync(path.join(__dirname, '..', 'manual', 'fig' + m + '-' + name + '.bmp'), bmp);
  console.log('fig' + m + '-' + name);
}
shot('start', '');
shot('print', 'P2{S+K}2{NL}');
shot('squares', '10F N{S+L}1{S+4}10{NL}20P N{S+.}N{S+B}N{NL}30N N{NL}R{NL}', 600);
shot('sine', '10F N{S+L}0{S+4}63{NL}20QN{S+.}21{S+K}20{S+B}{F}Q{S+I}N{S+V}10{S+O}{NL}30N N{NL}R{NL}', 600);
shot('load', 'J{S+P}{S+P}');
// the ZX80's (its keywords are on other keys: O is PRINT, F FOR, N NEXT, W LOAD)
shot('start', '', 300, 80);
shot('print', 'O2{S+K}2{NL}', 300, 80);
shot('squares', '10F N{S+L}1{S+4}10{NL}20O N{S+.}N{S+P}N{NL}30N N{NL}R{NL}', 600, 80);
