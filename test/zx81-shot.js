// Boots the ZX81 headless, optionally types keys, and writes the screen as a PNG-less PPM/BMP: node test/zx81-shot.js out.bmp [frames] [keys]
'use strict';
const fs = require('fs'), path = require('path');
const { ZX81, ZX81_W, ZX81_H } = require('../js/zx81.js');
const zx = new ZX81(44100);
zx.loadROM(new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'roms', 'zx81.rom'))));
const [out = 'zx81.bmp', fr = '150', keys = ''] = process.argv.slice(2);
const KEYMAP = {}; // character -> [row, bit] on the ZX81 keyboard
['\u0001ZXCV', 'ASDFG', 'QWERT', '12345', '09876', 'POIUY', '\nLKJH', ' .MNB'].forEach((r, ri) => [...r].forEach((c, b) => { KEYMAP[c] = [ri, b]; }));
for (let i = 0; i < +fr; i++) zx.runFrame();
let after = 0;
for (const c of keys.replace(/\\n/g, '\n')) {
  const w = after; after = c === '\n' ? 60 : 0;
  if (c === '"') { zx.typeKeys([{ keys: [[0, 0], KEYMAP.P], wait: w }]); continue; }
  if (KEYMAP[c]) zx.typeKeys([{ keys: [KEYMAP[c]], wait: w }]);
}
for (let i = 0; i < 400 && zx.keyQueue.length; i++) zx.runFrame();
for (let i = 0; i < 50; i++) zx.runFrame();
const rowBytes = ZX81_W * 3, size = 54 + rowBytes * ZX81_H, bmp = Buffer.alloc(size);
bmp.write('BM'); bmp.writeUInt32LE(size, 2); bmp.writeUInt32LE(54, 10); bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(ZX81_W, 18); bmp.writeInt32LE(-ZX81_H, 22);
bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28);
for (let i = 0; i < ZX81_W * ZX81_H; i++) { const c = zx.screen[i]; bmp[54 + i * 3] = (c >> 16) & 255; bmp[55 + i * 3] = (c >> 8) & 255; bmp[56 + i * 3] = c & 255; }
fs.writeFileSync(out, bmp);
console.log('PC', zx.cpu.pc.toString(16), 'MARGIN', zx.mem[0x4028], 'RAMTOP', (zx.mem[0x4004] | zx.mem[0x4005] << 8).toString(16), 'DFILE', (zx.mem[0x400c] | zx.mem[0x400d] << 8).toString(16), 'frames', zx.frames);
