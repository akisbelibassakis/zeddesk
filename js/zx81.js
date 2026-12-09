// Sinclair ZX81 (and, later, ZX80): the picture is made the way the real machine makes it. The CPU "runs" the display file
// at its address + 0x8000; the ULA answers each opcode fetch there whose bit 6 is clear with a NOP and turns the byte into
// 8 pixels (pattern = ROM[I*256 + code*8 + line counter], inverted when bit 7 is set). The end of each line is a HALT,
// and the interrupt comes when bit 6 of R drops (A6 on the address bus during refresh). The NMI generator (OUT FE on,
// OUT FD off) fires on every horizontal sync, every 207 T-states, to count the blank lines above and below the picture;
// IN from port FE starts the vertical sync and any OUT ends it. In FAST mode there are no syncs while the machine computes,
// so the television shows no picture: here a blank grey screen, as a set losing its signal.
'use strict';

if (typeof module !== 'undefined') global.Z80 = require('./z80.js').Z80;

const ZX81_HZ = 3250000, ZX81_LINE_T = 207, ZX81_FRAME_T = 65000;
const ZX81_W = 320, ZX81_H = 240;      // the picture handed to the page: 256 x 192 with a border, as the Spectrum's
const ZX81_X0 = 110, ZX81_Y0 = 33;      // where the first pixel of that picture is: T-state within the line * 2, raster line
const Z81_INK = 0xff101010, Z81_PAPER = 0xffe8e8e8, Z81_NOSIGNAL = 0xff8a8a8a;

class ZX81 {
  constructor(sampleRate) {
    this.rom = null;
    this.mem = new Uint8Array(65536);
    this.ramTop = 0x8000;           // 16K RAM pack fitted: RAM 0x4000-0x7FFF; without it 1K at 0x4000, repeated
    this.keys = new Uint8Array(8).fill(0xff);
    this.keyQueue = [];
    this.cpu = new Z80(this);
    this.cpu.trap = cpu => this.trapHandler(cpu);
    this.screen = new Uint32Array(ZX81_W * ZX81_H).fill(Z81_NOSIGNAL);
    this.draw = new Uint32Array(ZX81_W * ZX81_H);
    this.sampleRate = sampleRate || 44100;
    this.audio = new Float32Array(Math.ceil(this.sampleRate / 50) + 2);
    this.name = 'Sinclair ZX81';
    this.machine = 'zx81';
    this.frames = 0;
    this.tape = null;
    this.tapePaused = false;        // the recorder's PAUSE: a LOAD waits (the CPU idles at the trap) until it is released
    this.onSave = null;             // (bytes) => void: a SAVE from BASIC (instant, through the ROM trap)
    this.printer = true;            // the ZX Printer is plugged in
    this.onPrint = null;            // (row) => void: a line of 256 dots (32 bytes, bit 7 first) printed
    this.reset();
  }
  get romLoaded() { return !!this.rom; }
  loadROM(bytes) { this.rom = bytes.slice(0, 8192); this.reset(); return 'zx81'; }
  get romMask() { return 0x1fff; }
  get y0() { return ZX81_Y0; }

  reset() {
    this.cpu.reset();
    this.mem.fill(0, 0x4000);
    this.nmiOn = false; this.vsync = false; this.lcntr = 0;
    this.lineT = 0; this.rasterY = 0; this.sinceVsync = 0;
    this.draw.fill(Z81_PAPER);
    this.keyQueue.length = 0;
    this.prMotor = false; this.prRow = null; this.prCol = 0;
  }

  // ---- memory: ROM 0-8K (and again at 8-16K), RAM from 16K, the upper 32K repeats the lower ----
  read(a) {
    a &= 0x7fff;
    if (a < 0x4000) return this.rom ? this.rom[a & this.romMask] : 0xff;
    if (this.ramTop === 0x4400) a = 0x4000 | (a & 0x3ff);
    return this.mem[a];
  }
  write(a, v) {
    a &= 0x7fff;
    if (a < 0x4000) return;
    if (this.ramTop === 0x4400) a = 0x4000 | (a & 0x3ff);
    this.mem[a] = v;
  }
  set ramPack(on) { this.ramTop = on ? 0x8000 : 0x4400; }
  get ramPack() { return this.ramTop === 0x8000; }

  // ---- ports ----
  input(port) {
    if (!(port & 4)) return this.printerIn();   // port FB: the ZX Printer
    if (port & 1) return 0xff;
    // keyboard: the high byte picks half-rows (active low), bits 0-4; bit 6: 1 = 50 Hz television (UK); bit 7: the tape (EAR)
    let v = 0x1f;
    const hi = port >> 8;
    for (let r = 0; r < 8; r++) if (!(hi & (1 << r))) v &= this.keys[r];
    if (!this.nmiOn) { this.vsync = true; this.lcntr = 0; }
    return v | 0x60 | (this.ear ? 0x80 : 0);
  }
  output(port, v) {
    if (!(port & 4)) this.printerOut(v);
    if (!(port & 1)) this.nmiOn = true;        // OUT (FE): the NMI generator on (SLOW mode)
    else if (!(port & 2)) this.nmiOn = false;  // OUT (FD): off
    if (this.vsync) this.endVsync();
  }
  endVsync() {
    this.vsync = false;
    this.lcntr = 0;
    if (this.rasterY > 100) {                  // a whole picture has been drawn: show it
      this.screen.set(this.draw);
      this.draw.fill(Z81_PAPER);
      this.sinceVsync = 0;
    }
    this.rasterY = 0;
  }

  // ---- the ZX Printer (port FB). The ROM's COPY (0x0869) waits for the stylus at the start of a line (IN bit 7), then
  // for each of 256 dots waits for the encoder (bit 0) and sends the dot (OUT bit 7: burn black), then one more OUT at
  // the line's end. Bit 6 low: a printer is plugged in; OUT bit 2 stops the motor. Here the stylus is always ready, so
  // a line prints as fast as the ROM sends it; each finished line of 256 dots goes onto the paper (onPrint) ----
  printerIn() {
    if (!this.printer) return 0xff;              // no printer: bit 6 high
    // the ROM asking for the start of a line (its IN at 0x088A), or anyone once a line is done: the stylus is at the left edge
    if (this.prMotor && (!this.prRow || this.cpu.pc === 0x088c)) { this.prRow = new Uint8Array(32); this.prCol = 0; return 0xbf; }
    return this.prRow ? 0x3f : 0xbf;
  }
  printerOut(v) {
    if (!this.printer) return;
    this.prMotor = !(v & 4);
    if (!this.prMotor) { this.prRow = null; return; }
    if (!this.prRow) return;
    if (this.prCol < 256 && (v & 0x80)) this.prRow[this.prCol >> 3] |= 0x80 >> (this.prCol & 7);
    if (++this.prCol > 256) { const row = this.prRow; this.prRow = null; if (this.onPrint) this.onPrint(row); }
  }

  hsync() {
    this.lineT -= ZX81_LINE_T;
    if (this.lineT < 0) this.lineT = 0;
    this.rasterY++;
    if (!this.vsync) this.lcntr = (this.lcntr + 1) & 7;
    if (this.nmiOn) this.cpu.nmi();
  }

  // 8 pixels of a character from the display file, at the beam's place
  drawChar(code) {
    const cpu = this.cpu;
    let bits = this.read((cpu.i << 8) | ((code & 0x3f) << 3) | ((this.lcntr - 1) & 7)); // the counter has already moved on at the line's start
    if (code & 0x80) bits ^= 0xff;
    const y = this.rasterY - this.y0, x = this.lineT * 2 - ZX81_X0;
    if (y < 0 || y >= ZX81_H || x < 0 || x > ZX81_W - 8) return;
    let o = y * ZX81_W + x;
    for (let k = 0; k < 8; k++, bits <<= 1) this.draw[o++] = bits & 0x80 ? Z81_INK : Z81_PAPER;
  }

  // one step of the machine: an instruction, or a character of the display file
  step() {
    const cpu = this.cpu, t0 = cpu.tstates;
    if ((cpu.pc & 0x8000) && !cpu.halted) {
      const b = this.read(cpu.pc);
      if (!(b & 0x40)) {
        this.drawChar(b);
        cpu.pc = (cpu.pc + 1) & 0xffff; cpu.incR(); cpu.tstates += 4; cpu.eiDelay = false;
      } else cpu.step();
    } else cpu.step();
    this.lineT += cpu.tstates - t0;
    // the maskable interrupt: A6 low during the refresh cycle; its answer starts a new line
    if (cpu.iff1 && !cpu.eiDelay && !(cpu.r & 0x40)) {
      const t1 = cpu.tstates;
      cpu.interrupt();
      this.lineT = cpu.tstates - t1;
      this.rasterY++;
      if (!this.vsync) this.lcntr = (this.lcntr + 1) & 7;
    }
    while (this.lineT >= ZX81_LINE_T) this.hsync();
  }

  // ---- frame: 1/50 s of the machine ----
  runFrame(quick) {
    const cpu = this.cpu;
    this.processKeyQueue();
    while (cpu.tstates < ZX81_FRAME_T) this.step();
    cpu.tstates -= ZX81_FRAME_T;
    this.sinceVsync += ZX81_FRAME_T;
    if (this.sinceVsync > 2 * ZX81_FRAME_T) this.screen.fill(Z81_NOSIGNAL); // FAST mode, or computing: no picture
    this.frames++;
    const n = Math.round(this.sampleRate / 50);
    this.audio.fill(0, 0, n);
    return this.audio.subarray(0, n);
  }

  // ---- keyboard: the same eight half-rows as the Spectrum's (SHIFT for CAPS SHIFT, . for SYMBOL SHIFT) ----
  setKey(row, bit, down) { if (down) this.keys[row] &= ~(1 << bit); else this.keys[row] |= 1 << bit; }
  typeKeys(seq) { this.keyQueue.push(...seq); }
  processKeyQueue() {
    const q = this.keyQueue;
    if (!q.length) return;
    const item = q[0];
    if (item.wait > 0) { item.wait--; return; }
    if (!item.pressed) { for (const [r, b] of item.keys) this.setKey(r, b, true); item.pressed = true; item.hold = item.holdFrames || 4; return; }
    if (--item.hold > 0) return;
    for (const [r, b] of item.keys) this.setKey(r, b, false);
    q.shift();
    if (q.length) q[0].wait = Math.max(q[0].wait || 0, 6);
  }

  // ---- tapes: instant LOAD and SAVE through the ROM ----
  // A tape here is a list of programs, each the bytes from 0x4009 (VERSN) to the end of the variables, as in a .P file.
  // LOAD (0x0340) has read the name when it reaches 0x0347: the next program on the tape goes in and the ROM carries on at
  // SLOW/FAST (0x0207), as its own loader does at the end. SAVE reaches 0x02FC with HL on the name.
  insertTape(tape) { this.tape = tape; this.tapePaused = false; }
  trapHandler(cpu) {
    if (cpu.pc === 0x0347 && this.tape && this.fastLoad !== false) {
      if (this.tapePaused) { cpu.tstates += 4; return true; }   // tape held: wait here, as a real LOAD waits for the tape to run
      const prog = this.tape.next();
      if (!prog) return false;              // nothing left on the tape: the ROM waits, as a real one would
      for (let i = 0; i < prog.data.length && 0x4009 + i < 0x8000; i++) this.write(0x4009 + i, prog.data[i]);
      cpu.pc = 0x0207;
      return true;
    }
    if (cpu.pc === 0x02fc && this.onSave) {
      let a = cpu.hl, name = '';
      for (let i = 0; i < 128; i++, a++) { const c = this.read(a); name += ZX81_CHARS[c & 0x3f] || '?'; if (c & 0x80) break; }
      const eLine = this.read(0x4014) | (this.read(0x4015) << 8), data = new Uint8Array(Math.max(0, eLine - 0x4009));
      for (let i = 0; i < data.length; i++) data[i] = this.read(0x4009 + i);
      this.onSave({ name, data });
      cpu.pc = 0x0207;
      return true;
    }
    return false;
  }
}

// the ZX81's character set (codes 0-63) as text, for program names
const ZX81_CHARS = ' ??????????"£$:?()><=+-*/;,.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// A ZX81 tape: programs one after another. From .P / .81 (one program) or .P81 (name, then the program, repeated).
class ZX81Tape {
  constructor(progs, title) { this.progs = progs; this.pos = 0; this.title = title || ''; }
  next() { return this.pos < this.progs.length ? this.progs[this.pos++] : null; }
  rewind() { this.pos = 0; }
  // the end of a program: E_LINE (sysvar 0x4014, at offset 0x0B in the file) tells its length
  static progLength(d, o) { const eLine = d[o + 0x0b] | (d[o + 0x0c] << 8); return eLine - 0x4009; }
  static fromP(d, title) { return new ZX81Tape([{ name: title || '', data: d }], title); }
  static fromP81(d, title) {
    const progs = [];
    let o = 0;
    while (o < d.length) {
      let name = '';
      while (o < d.length) { const c = d[o++]; name += ZX81_CHARS[c & 0x3f] || '?'; if (c & 0x80) break; }
      const len = ZX81Tape.progLength(d, o);
      if (!(len > 0) || o + len > d.length) { progs.push({ name, data: d.subarray(o) }); break; }
      progs.push({ name, data: d.subarray(o, o + len) });
      o += len;
    }
    return new ZX81Tape(progs, title);
  }
}

// The ZX80 (1980): the same picture-making (the CPU running the display file), but a 4K ROM, no NMI generator and no
// SLOW mode: the ROM draws the picture only while it waits for a key, so the screen goes blank whenever a program runs
// or a key is taken. LOAD and SAVE have no names: a tape holds one program, the memory from 0x4000 to E_LINE (.o files).
class ZX80 extends ZX81 {
  constructor(sampleRate) {
    super(sampleRate);
    this.name = 'Sinclair ZX80';
    this.machine = 'zx80';
    this.printer = false; // the ZX Printer needs the ZX81's ROM (or the ZX80's 8K ROM upgrade)
  }
  loadROM(bytes) { this.rom = bytes.slice(0, 4096); this.reset(); return 'zx80'; }
  get romMask() { return 0x0fff; }
  get y0() { return ZX81_Y0 - 12; } // the ZX80's picture starts higher up
  output(port, v) { if (this.vsync) this.endVsync(); } // no NMI generator: any OUT just ends the vertical sync
  input(port) {
    const v = super.input(port);
    if (!(port & 1)) { this.vsync = true; this.lcntr = 0; }
    return v;
  }
  // LOAD (0x0206) and SAVE (0x01B6) both drop their return address and go back to the ROM's main loop at 0x0283
  trapHandler(cpu) {
    if (cpu.pc === 0x0206 && this.tape && this.fastLoad !== false) {
      if (this.tapePaused) { cpu.tstates += 4; return true; }
      const prog = this.tape.next();
      if (!prog) return false;
      for (let i = 0; i < prog.data.length && 0x4000 + i < 0x8000; i++) this.write(0x4000 + i, prog.data[i]);
      cpu.sp = (cpu.sp + 2) & 0xffff; cpu.pc = 0x0283;
      return true;
    }
    if (cpu.pc === 0x01b6 && this.onSave) {
      const eLine = this.read(0x400a) | (this.read(0x400b) << 8), data = new Uint8Array(Math.max(0, eLine - 0x4000));
      for (let i = 0; i < data.length; i++) data[i] = this.read(0x4000 + i);
      this.onSave({ name: '', data });
      cpu.sp = (cpu.sp + 2) & 0xffff; cpu.pc = 0x0283;
      return true;
    }
    return false;
  }
}

if (typeof module !== 'undefined') module.exports = { ZX81, ZX80, ZX81Tape, ZX81_W, ZX81_H, ZX81_CHARS };
