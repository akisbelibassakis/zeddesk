// Loads a .P on the ZX81 with LOAD "" and saves the screen: node test/zx81-game.js game.p out.bmp [frames] [keys after]
'use strict';
const fs = require('fs'), path = require('path');
const { ZX81, ZX81Tape, ZX81_W, ZX81_H } = require('../js/zx81.js');
const [file, out = 'game.bmp', fr = '300', keys = ''] = process.argv.slice(2);
const KEYMAP = {};
['\u0001ZXCV', 'ASDFG', 'QWERT', '12345', '09876', 'POIUY', '\nLKJH', ' .MNB'].forEach((r, ri) => [...r].forEach((c, b) => { KEYMAP[c] = [ri, b]; }));
const zx = new ZX81(44100);
zx.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', 'zx81.rom'))));
for (let i = 0; i < 150; i++) zx.runFrame();
zx.insertTape(ZX81Tape.fromP(new Uint8Array(fs.readFileSync(file)), path.basename(file)));
zx.typeKeys([{ keys: [KEYMAP.J] }, { keys: [[0, 0], KEYMAP.P] }, { keys: [[0, 0], KEYMAP.P] }, { keys: [KEYMAP['\n']] }]);
for (let i = 0; i < +fr; i++) zx.runFrame();
// keys: 'S:100,1:100,W:1300' = key S after 100 frames, then 1 after 100 more, then W after 1300 more
for (const k of keys.split(',').filter(Boolean)) { const [c, w] = k.split(':'); zx.typeKeys([{ keys: [KEYMAP[c === 'NL' ? '\n' : c]], wait: +(w || 10), holdFrames: 10 }]); }
for (let i = 0; i < 20000 && zx.keyQueue.length; i++) zx.runFrame();
for (let i = 0; i < +(process.env.AFTER || 100); i++) zx.runFrame();
const rowBytes = ZX81_W * 3, size = 54 + rowBytes * ZX81_H, bmp = Buffer.alloc(size);
bmp.write('BM'); bmp.writeUInt32LE(size, 2); bmp.writeUInt32LE(54, 10); bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(ZX81_W, 18); bmp.writeInt32LE(-ZX81_H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28);
for (let i = 0; i < ZX81_W * ZX81_H; i++) { const c = zx.screen[i]; bmp[54 + i * 3] = (c >> 16) & 255; bmp[55 + i * 3] = (c >> 8) & 255; bmp[56 + i * 3] = c & 255; }
fs.writeFileSync(out, bmp);
console.log('PC', zx.cpu.pc.toString(16), 'frames', zx.frames, 'tape at', zx.tape.pos);
