// The +3's disk drive: the uPD765A floppy disk controller (status port 0x2FFD, data port 0x3FFD) and .DSK disk images
// (the standard "MV - CPC" and the extended CPC/+3 formats). +3DOS drives the controller without DMA, polling the
// main status register for every byte; the controller here has each byte ready at once, so disks load instantly.
// As on the real +3, the terminal count line is not connected: a read or write runs to the end of the cylinder and ends
// with "end of cylinder" in ST1, which +3DOS expects. Only drive select line US0 is wired: units 0 and 2 are drive A,
// units 1 and 3 drive B (not fitted here).
'use strict';

// ---------- .DSK images ----------
class Disk {
  // tracks[cyl * sides + side] = { sectors: [{ c, h, r, n, st1, st2, data: [Uint8Array, ...copies of a weak sector] }], gap, filler } or null
  constructor(bytes, name) {
    this.name = name || 'disk.dsk';
    const txt = (o, n) => String.fromCharCode(...bytes.subarray(o, o + n));
    const ext = txt(0, 8) === 'EXTENDED';
    if (!ext && txt(0, 8) !== 'MV - CPC') throw new Error('Not a .DSK disk image');
    this.cyls = bytes[0x30]; this.sides = Math.max(1, Math.min(2, bytes[0x31]));
    this.tracks = [];
    let off = 0x100;
    for (let t = 0; t < this.cyls * this.sides; t++) {
      const size = ext ? bytes[0x34 + t] * 256 : bytes[0x32] | (bytes[0x33] << 8);
      if (!size || off + 0x100 > bytes.length || txt(off, 10) !== 'Track-Info') { this.tracks.push(null); off += size; continue; }
      const count = bytes[off + 0x15], trackN = bytes[off + 0x14];
      const track = { sectors: [], gap: bytes[off + 0x16] || 0x4e, filler: bytes[off + 0x17] };
      let d = off + 0x100;
      for (let s = 0; s < count && s < 29; s++) {
        const i = off + 0x18 + s * 8, n = bytes[i + 3];
        const len = ext ? bytes[i + 6] | (bytes[i + 7] << 8) : 128 << Math.min(trackN, 6);
        const real = 128 << Math.min(n, 7), data = [];
        // an extended image keeps every reading of a weak sector: the stored length is a multiple of the sector size
        const copies = ext && n < 6 && len > real && len % real === 0 ? len / real : 1;
        const each = copies > 1 ? real : len;
        for (let k = 0; k < copies; k++) data.push(bytes.slice(d + k * each, d + (k + 1) * each));
        track.sectors.push({ c: bytes[i], h: bytes[i + 1], r: bytes[i + 2], n, st1: bytes[i + 4], st2: bytes[i + 5], data });
        d += len;
      }
      this.tracks.push(track);
      off += size;
    }
    this.changed = false;
  }
  track(cyl, side) { return cyl < this.cyls ? this.tracks[cyl * this.sides + Math.min(side, this.sides - 1)] : null; }
  // a freshly formatted track (FORMAT): the cylinder count grows if needed
  setTrack(cyl, side, track) {
    side = Math.min(side, this.sides - 1);
    while (this.cyls <= cyl) { for (let s = 0; s < this.sides; s++) this.tracks.push(null); this.cyls++; }
    this.tracks[cyl * this.sides + side] = track;
  }
  // back to an extended .DSK image (after the computer has written to it)
  toDSK() {
    const parts = [], head = new Uint8Array(0x100), tag = 'EXTENDED CPC DSK File\r\nDisk-Info\r\n', creator = 'ZX Spectrum';
    for (let i = 0; i < tag.length; i++) head[i] = tag.charCodeAt(i);
    for (let i = 0; i < creator.length; i++) head[0x22 + i] = creator.charCodeAt(i);
    head[0x30] = this.cyls; head[0x31] = this.sides;
    parts.push(head);
    this.tracks.forEach((t, k) => {
      if (!t) return;
      const info = new Uint8Array(0x100), id = 'Track-Info\r\n';
      for (let i = 0; i < id.length; i++) info[i] = id.charCodeAt(i);
      info[0x10] = Math.floor(k / this.sides); info[0x11] = k % this.sides;
      info[0x14] = t.sectors.length ? t.sectors[0].n : 2; info[0x15] = t.sectors.length; info[0x16] = t.gap; info[0x17] = t.filler;
      let len = 0x100;
      t.sectors.forEach((s, j) => {
        const i = 0x18 + j * 8, sl = s.data.reduce((a, d) => a + d.length, 0);
        info.set([s.c, s.h, s.r, s.n, s.st1, s.st2, sl & 0xff, sl >> 8], i);
        len += sl;
      });
      const size = Math.ceil(len / 256) * 256, block = new Uint8Array(size);
      block.set(info);
      let o = 0x100;
      for (const s of t.sectors) for (const d of s.data) { block.set(d, o); o += d.length; }
      head[0x34 + k] = size / 256;
      parts.push(block);
    });
    const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  static isDSK(bytes) {
    const t = String.fromCharCode(...bytes.subarray(0, 8));
    return t === 'EXTENDED' || t === 'MV - CPC';
  }
}

// ---------- the controller ----------
const FDC_CMD_LEN = { 2: 9, 3: 3, 4: 2, 5: 9, 6: 9, 7: 2, 8: 1, 9: 9, 10: 2, 12: 9, 13: 6, 15: 3, 17: 9, 25: 9, 30: 9 };

class UPD765 {
  constructor() {
    this.drives = [{ disk: null, cyl: 0, present: true, protect: false }, { disk: null, cyl: 0, present: false, protect: false }];
    this.motor = false;
    this.onActivity = null; // called with true while the drive reads or writes
    this.reset();
  }
  reset() {
    this.phase = 'cmd'; this.cmd = []; this.result = []; this.data = null; this.dataPos = 0; this.writing = null;
    this.pending = []; // seek / recalibrate ends waiting for SENSE INTERRUPT STATUS: [st0, pcn]
    this.rotate = 0;   // which sector passes the head next (READ ID)
    this.speedlock = 0; this.lastRead = -1;
    for (const d of this.drives) d.cyl = 0;
    this.motor = false;
  }
  insert(disk, unit = 0) { this.drives[unit].disk = disk; this.drives[unit].cyl = Math.min(this.drives[unit].cyl, 79); }
  eject(unit = 0) { this.drives[unit].disk = null; }
  get disk() { return this.drives[0].disk; }

  // main status register: RQM (ready for a byte), DIO (byte goes to the computer), EXM (execution), CB (busy)
  status() {
    if (this.phase === 'cmd') return 0x80 | (this.cmd.length ? 0x10 : 0);
    if (this.phase === 'read') return 0xf0;
    if (this.phase === 'write') return 0xb0;
    return 0xd0; // result
  }
  readData() {
    if (this.phase === 'read') {
      const v = this.data[this.dataPos++];
      if (this.dataPos >= this.data.length) this.endExec();
      return v;
    }
    if (this.phase === 'result') {
      const v = this.result.shift();
      if (!this.result.length) this.phase = 'cmd';
      return v;
    }
    return 0xff;
  }
  writeData(v) {
    if (this.phase === 'write') {
      this.data[this.dataPos++] = v;
      if (this.dataPos >= this.data.length) this.endExec();
      return;
    }
    if (this.phase !== 'cmd') return;
    this.cmd.push(v);
    const len = FDC_CMD_LEN[this.cmd[0] & 0x1f];
    if (!len) { this.cmd = []; this.setResult([0x80]); return; } // invalid command
    if (this.cmd.length >= len) { const c = this.cmd; this.cmd = []; this.execute(c); }
  }
  setResult(bytes) { this.result = bytes; this.phase = 'result'; this.activity(false); }
  activity(on) { if (this.onActivity) this.onActivity(on); }

  // the drive for a unit number; ready: a disk is in it
  unit(us) { return this.drives[us & 1]; }
  ready(d) { return d.present && !!d.disk; }

  execute(c) {
    const op = c[0] & 0x1f, us = c[1] & 3, hd = (c[1] >> 2) & 1, d = this.unit(us);
    switch (op) {
      case 3: this.phase = 'cmd'; return; // SPECIFY: step rate, head load and unload times, DMA (the +3 has none)
      case 4: { // SENSE DRIVE STATUS: ST3
        let st3 = us | (hd << 2);
        if (d.present) { st3 |= 0x20 * this.ready(d) | (d.cyl === 0 ? 0x10 : 0) | (d.protect || !d.disk ? 0x40 : 0); }
        this.setResult([st3]); return;
      }
      case 7: // RECALIBRATE
      case 15: { // SEEK
        if (!d.present) { this.pending.push([0x70 | us, 0]); this.phase = 'cmd'; return; } // no track 0 signal: equipment check
        d.cyl = op === 7 ? 0 : c[2];
        this.pending.push([0x20 | us | (this.ready(d) ? 0 : 0x48), d.cyl]);
        this.phase = 'cmd'; return;
      }
      case 8: { // SENSE INTERRUPT STATUS
        const p = this.pending.shift();
        this.setResult(p ? [p[0], p[1]] : [0x80]); return;
      }
      case 10: { // READ ID: the next sector to pass the head
        const base = us | (hd << 2);
        if (!this.ready(d)) { this.setResult([0x48 | base, 0, 0, 0, 0, 0, 0]); return; }
        const t = d.disk.track(d.cyl, hd);
        if (!t || !t.sectors.length) { this.setResult([0x40 | base, 0x01, 0, 0, 0, 0, 0]); return; }
        const s = t.sectors[this.rotate++ % t.sectors.length];
        this.setResult([base, 0, 0, s.c, s.h, s.r, s.n]); return;
      }
      case 6: case 12: case 17: case 25: case 30: this.readSectors(c, op === 12, op >= 17); return;
      case 5: case 9: this.writeSectors(c, op === 9); return;
      case 2: this.readTrack(c); return;
      case 13: this.format(c); return;
    }
    this.setResult([0x80]);
  }

  // find sector R (with matching C, H, N) on the track under the head
  findSector(t, c, h, r, n) {
    if (!t || !t.sectors.length) return { st1: 0x01, st2: 0 }; // no address mark: unformatted
    for (let k = 0; k < t.sectors.length; k++) {
      const i = (this.rotate + k) % t.sectors.length, s = t.sectors[i];
      if (s.c === c && s.h === h && s.r === r && s.n === n) { this.rotate = i + 1; return { s }; }
    }
    const wrong = t.sectors.find(s => s.r === r && s.c !== c);
    return { st1: 0x04, st2: wrong ? (wrong.c === 0xff ? 0x12 : 0x10) : 0 }; // no data; wrong cylinder
  }
  sectorBytes(s, n, dtl, filler) {
    const size = n === 0 ? Math.max(1, dtl) : 128 << Math.min(n, 7);
    const src = s.data[s.data.length > 1 ? Math.floor(Math.random() * s.data.length) : 0]; // a weak sector reads differently each time
    const out = new Uint8Array(size).fill(filler);
    out.set(src.subarray(0, size));
    return out;
  }

  // READ DATA / READ DELETED DATA (and the SCANs, which read the same way here): sectors R to EOT
  readSectors(c, deleted, scan) {
    const mt = c[0] & 0x80, sk = c[0] & 0x20, us = c[1] & 3, d = this.unit(us);
    let hd = (c[1] >> 2) & 1, C = c[2], H = c[3], R = c[4];
    const N = c[5], EOT = c[6], DTL = c[8];
    if (!this.ready(d)) { this.setResult([0x48 | us | (hd << 2), 0, 0, C, H, R, N]); return; }
    // Speedlock's +3 protection reads sector 2 of track 0 (a CRC error) over and over and wants it to read differently
    // each time; most images keep only one reading of it. After Fuse: from the second read on, some bytes are spoilt.
    if (C === 0 && H === 0 && R === 2 && EOT === 2) this.speedlock = this.lastRead === 2 ? this.speedlock + 1 : 0;
    else this.speedlock = 0;
    this.lastRead = R === EOT ? R | (C << 8) : -1;
    this.activity(true);
    const out = [];
    let st0 = 0, st1 = 0, st2 = 0;
    for (let guard = 0; guard < 256; guard++) {
      const t = d.disk.track(d.cyl, hd), f = this.findSector(t, C, H, R, N);
      if (!f.s) { st0 = 0x40; st1 |= f.st1; st2 |= f.st2; break; }
      const s = f.s, isDel = (s.st2 & 0x40) !== 0;
      let stop = false;
      if (isDel !== deleted) {
        st2 |= 0x40; // control mark
        if (!sk) { out.push(this.sectorBytes(s, N, DTL, t.filler)); stop = true; }
      } else out.push(this.sectorBytes(s, N, DTL, t.filler));
      if ((s.st1 & 0x20 || s.st2 & 0x20) && this.speedlock > 0 && s.data.length === 1) this.spoil(out[out.length - 1]);
      if (s.st1 & 0x20 || s.st2 & 0x20) { st0 = 0x40; st1 |= s.st1 & 0x20; st2 |= s.st2 & 0x20; stop = true; } // CRC error
      if (stop) break;
      if (R === EOT) {
        if (mt && hd === 0) { hd = 1; H = 1; R = 1; continue; }
        st0 = 0x40; st1 |= 0x80; C++; R = 1; break; // no terminal count on the +3: end of cylinder
      }
      R = (R + 1) & 0xff;
    }
    if (scan) st2 |= 0x08; // scan hit: equal
    const res = [st0 | us | (hd << 2), st1, st2, C & 0xff, H, R, N];
    const total = out.reduce((a, b) => a + b.length, 0);
    if (!total || scan) { this.setResult(res); return; }
    this.data = new Uint8Array(total); let o = 0;
    for (const b of out) { this.data.set(b, o); o += b.length; }
    this.dataPos = 0; this.pendingResult = res; this.writing = null;
    this.phase = 'read';
  }

  spoil(b) {
    for (let o = 0; o < b.length; o++) {
      if (o < 64 && b[o] !== 0xe5) this.speedlock = 2; // the W.E.C. Le Mans kind
      else if ((this.speedlock > 1 || o < 64) && o % 29 === 0) b[o] ^= o;
    }
  }

  // WRITE DATA / WRITE DELETED DATA: the computer sends each sector's bytes, R to EOT
  writeSectors(c, deleted) {
    const us = c[1] & 3, hd = (c[1] >> 2) & 1, d = this.unit(us);
    const C = c[2], H = c[3], R = c[4], N = c[5], EOT = c[6], DTL = c[8];
    const base = us | (hd << 2);
    if (!this.ready(d)) { this.setResult([0x48 | base, 0, 0, C, H, R, N]); return; }
    if (d.protect) { this.setResult([0x40 | base, 0x02, 0, C, H, R, N]); return; }
    this.activity(true);
    this.writing = { d, hd, C, H, R, N, EOT, DTL, deleted, base };
    this.startWriteSector();
  }
  startWriteSector() {
    const w = this.writing, t = w.d.disk.track(w.d.cyl, w.hd), f = this.findSector(t, w.C, w.H, w.R, w.N);
    if (!f.s) { this.writing = null; this.setResult([0x40 | w.base, f.st1, f.st2, w.C, w.H, w.R, w.N]); return; }
    w.s = f.s;
    this.data = new Uint8Array(w.N === 0 ? Math.max(1, w.DTL) : 128 << Math.min(w.N, 7));
    this.dataPos = 0;
    this.phase = 'write';
  }

  // READ TRACK: EOT sectors in the order they lie on the track, from the index hole, whatever their IDs
  readTrack(c) {
    const us = c[1] & 3, hd = (c[1] >> 2) & 1, d = this.unit(us), N = c[5], EOT = c[6], DTL = c[8];
    const base = us | (hd << 2);
    if (!this.ready(d)) { this.setResult([0x48 | base, 0, 0, c[2], c[3], c[4], N]); return; }
    const t = d.disk.track(d.cyl, hd);
    if (!t || !t.sectors.length) { this.setResult([0x40 | base, 0x01, 0, c[2], c[3], c[4], N]); return; }
    this.activity(true);
    const out = [];
    for (let k = 0; k < EOT && k < t.sectors.length; k++) out.push(this.sectorBytes(t.sectors[k], N, DTL, t.filler));
    this.data = new Uint8Array(out.reduce((a, b) => a + b.length, 0)); let o = 0;
    for (const b of out) { this.data.set(b, o); o += b.length; }
    this.dataPos = 0; this.writing = null;
    this.pendingResult = [0x40 | base, 0x80, 0, c[2] + 1, c[3], 1, N];
    this.phase = 'read';
  }

  // FORMAT TRACK: the computer sends C, H, R, N for each sector; every sector is filled with D
  format(c) {
    const us = c[1] & 3, hd = (c[1] >> 2) & 1, d = this.unit(us), N = c[2], SC = c[3], GPL = c[4], D = c[5];
    const base = us | (hd << 2);
    if (!this.ready(d)) { this.setResult([0x48 | base, 0, 0, 0, 0, 0, N]); return; }
    if (d.protect) { this.setResult([0x40 | base, 0x02, 0, 0, 0, 0, N]); return; }
    this.activity(true);
    this.writing = { format: true, d, hd, N, SC, GPL, D, base };
    this.data = new Uint8Array(SC * 4); this.dataPos = 0;
    this.phase = SC ? 'write' : 'cmd';
    if (!SC) this.setResult([base, 0, 0, 0, 0, 0, N]);
  }

  endExec() {
    const w = this.writing;
    if (!w) { this.setResult(this.pendingResult); return; }
    if (w.format) {
      const ids = this.data, sectors = [];
      for (let k = 0; k < w.SC; k++) {
        const [c, h, r, n] = ids.subarray(k * 4, k * 4 + 4);
        sectors.push({ c, h, r, n, st1: 0, st2: 0, data: [new Uint8Array(128 << Math.min(w.N, 7)).fill(w.D)] });
      }
      w.d.disk.setTrack(w.d.cyl, w.hd, { sectors, gap: w.GPL, filler: w.D });
      w.d.disk.changed = true;
      this.writing = null;
      this.setResult([w.base, 0, 0, ids[ids.length - 4], ids[ids.length - 3], ids[ids.length - 2], w.N]);
      return;
    }
    // a whole sector written: into the image, then the next one up to EOT
    const s = w.s;
    s.data = [this.data.slice()];
    s.st1 &= ~0x20; s.st2 = (s.st2 & ~0x60) | (w.deleted ? 0x40 : 0);
    w.d.disk.changed = true;
    if (this.onWrite) this.onWrite(w.d.disk);
    if (w.R === w.EOT) {
      this.writing = null;
      this.setResult([0x40 | w.base, 0x80, 0, (w.C + 1) & 0xff, w.H, 1, w.N]); // no terminal count: end of cylinder
      return;
    }
    w.R = (w.R + 1) & 0xff;
    this.startWriteSector();
  }
}

if (typeof module !== 'undefined') module.exports = { Disk, UPD765 };
