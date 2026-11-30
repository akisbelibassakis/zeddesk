// The ZX Interface 1 and its Microdrives: the shadow ROM's ports (0xE7 data, 0xEF control and status, 0xF7 network and
// RS232) and .MDR cartridges. After Fuse (peripherals/if1.c): the tape loop moves on as the computer reads and writes,
// so a cartridge works as fast as the computer asks; the GAP and SYNC status bits come and go as the status port is read.
// A cartridge: up to 254 sectors of 543 bytes (a 15-byte header block, then a 528-byte record: 15 bytes of record
// header, 512 of data and a checksum), then one byte, the write protect tab.
'use strict';

const MDR_BLOCK = 543, MDR_HEAD = 15, MDR_DATA = 512;

class Cartridge {
  constructor(bytes, name) {
    this.name = name || 'cartridge.mdr';
    if (!bytes) { // a new cartridge, unformatted: all 0xFF, as long as a real one (about 180 sectors)
      this.blocks = 180;
      this.data = new Uint8Array(this.blocks * MDR_BLOCK).fill(0xff);
      this.protect = false;
      this.formatted = new Uint8Array(512); // nothing written yet
      this.changed = true;
      return;
    }
    const blocks = Math.min(254, Math.floor(bytes.length / MDR_BLOCK));
    if (blocks < 1) throw new Error('Not a .MDR Microdrive cartridge');
    this.blocks = blocks;
    this.data = bytes.slice(0, blocks * MDR_BLOCK);
    this.protect = bytes.length > blocks * MDR_BLOCK ? bytes[blocks * MDR_BLOCK] !== 0 : false;
    this.formatted = new Uint8Array(512).fill(1); // a cartridge from a file is taken as formatted
    this.changed = false;
  }
  get length() { return this.blocks * MDR_BLOCK; }
  // a new cartridge, formatted as FORMAT "m";1;"name" leaves it (checked byte for byte against the Interface 1 ROM):
  // 180 sectors numbered 180 down to 1, each header with the cartridge's name, every record free, and sector 180
  // marked as not to be used, full of FORMAT's test pattern
  static blank(name) {
    const c = new Cartridge(null, name + '.mdr'), d = c.data, nm = (name + '          ').slice(0, 10);
    const sum = (o, n) => { let t = 0; for (let k = 0; k < n; k++) { t += d[o + k]; if (t >= 255) t -= 255; } return t; };
    d.fill(0);
    for (let i = 0; i < 180; i++) {
      const o = i * MDR_BLOCK, num = (73 - i + 180) % 180 + 1;
      d[o] = 1; d[o + 1] = num;
      for (let k = 0; k < 10; k++) d[o + 4 + k] = nm.charCodeAt(k) & 0x7f;
      d[o + 14] = sum(o, 14);
      if (num === 180) { const r = o + MDR_HEAD; d[r] = 2; d[r + 14] = 2; d.fill(0xfc, r + 15, r + 527); d[r + 527] = 252; }
    }
    c.formatted.fill(0xff);
    return c;
  }
  toMDR() {
    const out = new Uint8Array(254 * MDR_BLOCK + 1).fill(0xff);
    out.set(this.data);
    out[254 * MDR_BLOCK] = this.protect ? 1 : 0;
    return out;
  }
  // .MDR files are often just their size: 137,923 bytes (254 sectors and the tab), or a multiple of 543 (+1)
  static looksLikeMDR(bytes) { return bytes.length >= MDR_BLOCK && (bytes.length % MDR_BLOCK === 0 || bytes.length % MDR_BLOCK === 1); }
}

class Interface1 {
  constructor() {
    this.drives = Array.from({ length: 8 }, () => ({ cart: null, motor: false, head: 0, transferred: 0, max: MDR_HEAD, gap: 15, sync: 15 }));
    this.clk = 0; this.commsData = 0;
    this.onMotor = null; // called with true while a Microdrive's motor runs
    this.onWrite = null; // called with the cartridge after the computer has written to it
    this.reset();
  }
  reset() {
    for (const d of this.drives) { d.motor = false; d.head = 0; d.transferred = 0; d.gap = 15; d.sync = 15; d.max = MDR_HEAD; }
    this.clk = 0; this.commsData = 0;
    this.running = false;
    if (this.onMotor) this.onMotor(false);
  }
  insert(cart, n = 0) { this.drives[n].cart = cart; this.drives[n].head = 0; }
  eject(n = 0) { this.drives[n].cart = null; }
  get cart() { return this.drives[0].cart; }

  // ports: A3 and A4 pick data (00), control/status (01) or network (10)
  input(port) {
    switch (port & 0x18) {
      case 0x00: return this.dataIn();
      case 0x08: return this.statusIn();
      case 0x10: return 0xff; // nothing on the network or the RS232 port: TX and NET idle
    }
    return 0xff;
  }
  output(port, v) {
    switch (port & 0x18) {
      case 0x00: this.dataOut(v); break;
      case 0x08: this.controlOut(v); break;
    }
  }
  advance(d) { if (++d.head >= d.cart.length) d.head = 0; }
  active(d) { return d.motor && d.cart; }
  blockOf(d) { return Math.floor(d.head / MDR_BLOCK) + (d.max === MDR_HEAD ? 0 : 256); }

  dataIn() {
    let v = 0xff;
    for (const d of this.drives) {
      if (!this.active(d)) continue;
      if (d.transferred < d.max) { d.last = d.cart.data[d.head]; this.advance(d); }
      d.transferred++;
      v &= d.last;
    }
    return v;
  }
  // status: bit 0 write protect (low), bit 1 SYNC, bit 2 GAP (low while the gap passes), bit 3 DTR, bit 4 BUSY
  statusIn() {
    let v = 0xff;
    for (const d of this.drives) {
      if (!this.active(d)) continue;
      if (d.cart.formatted[this.blockOf(d)]) {
        if (d.gap) d.gap--;
        else {
          v &= 0xf9;
          if (d.sync) d.sync--; else { d.gap = 15; d.sync = 15; }
        }
      }
      if (d.cart.protect) v &= 0xfe;
    }
    v &= 0xef; // not busy
    this.restart();
    return v;
  }
  dataOut(v) {
    for (const d of this.drives) {
      if (!this.active(d)) continue;
      const block = this.blockOf(d), f = d.cart.formatted;
      // the preamble (10 zeros, 2 x 0xFF) marks the block as formatted; the bytes after it go onto the tape
      if (d.transferred === 0 && v === 0) f[block] = 1;
      else if (d.transferred > 0 && d.transferred < 10 && v === 0) f[block]++;
      else if (d.transferred > 9 && d.transferred < 12 && v === 0xff) f[block]++;
      else if (d.transferred === 12 && f[block] === 12) f[block] = 0xff;
      if (d.transferred > 11 && d.transferred < d.max + 12) {
        d.cart.data[d.head] = v; this.advance(d);
        d.cart.changed = true;
        if (this.onWrite) this.onWrite(d.cart);
      }
      d.transferred++;
    }
  }
  // control: bit 0 COMMS DATA, bit 1 COMMS CLK (its falling edge shifts the motor bits along the drives),
  // bit 2 R/W, bit 3 ERASE, bit 4 CTS, bit 5 WAIT
  controlOut(v) {
    if (!(v & 2) && this.clk) {
      for (let m = 7; m > 0; m--) this.drives[m].motor = this.drives[m - 1].motor;
      this.drives[0].motor = !(v & 1);
      const on = this.drives.some(d => d.motor);
      if (on !== this.running) { this.running = on; if (this.onMotor) this.onMotor(on); }
    }
    this.clk = v & 2; this.commsData = v & 1;
    this.restart();
  }
  // the head to the start of the next block (a header or a record), ready for the next transfer
  restart() {
    for (const d of this.drives) {
      if (!d.cart) continue;
      while (d.head % MDR_BLOCK !== 0 && d.head % MDR_BLOCK !== MDR_HEAD) this.advance(d);
      d.transferred = 0;
      d.max = d.head % MDR_BLOCK === 0 ? MDR_HEAD : MDR_HEAD + MDR_DATA + 1;
    }
  }
}

if (typeof module !== 'undefined') module.exports = { Cartridge, Interface1, MDR_BLOCK };
