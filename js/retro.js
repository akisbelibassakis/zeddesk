// The 80s television (power, channels, knobs, CRT static), the rubber-key 48K keyboard, the 128's keyboard and the +2's (in grey, and in black for the +3).
'use strict';

// ---------- keyboard ----------
// Layout measured from the 48K: positions in key pitches (--p) from the keyboard plate's top-left.
// [key, legend, keyword on key, red symbol on key, label above (green), label below (red)]
const KB_ROWS = [
  {
    x: 0.42, y: 0.63, keys: [
      ['1', '1', '', '!', 'EDIT', 'DEF FN'], ['2', '2', '', '@', 'CAPS LOCK', 'FN'],
      ['3', '3', '', '#', 'TRUE VIDEO', 'LINE'], ['4', '4', '', '$', 'INV. VIDEO', 'OPEN #'],
      ['5', '5', '', '%', '⇦', 'CLOSE #'], ['6', '6', '', '&', '⇩', 'MOVE'],
      ['7', '7', '', "'", '⇧', 'ERASE'], ['8', '8', '', '(', '⇨', 'POINT'],
      ['9', '9', '', ')', 'GRAPHICS', 'CAT'], ['0', '0', '', '_', 'DELETE', 'FORMAT'],
    ],
  },
  {
    x: 0.915, y: 1.63, keys: [
      ['Q', 'Q', 'PLOT', '≤', 'SIN', 'ASN'], ['W', 'W', 'DRAW', '<>', 'COS', 'ACS'],
      ['E', 'E', 'REM', '≥', 'TAN', 'ATN'], ['R', 'R', 'RUN', '<', 'INT', 'VERIFY'],
      ['T', 'T', 'RAND', '>', 'RND', 'MERGE'], ['Y', 'Y', 'RETURN', 'AND', 'STR $', '['],
      ['U', 'U', 'IF', 'OR', 'CHR $', ']'], ['I', 'I', 'INPUT', 'AT', 'CODE', 'IN'],
      ['O', 'O', 'POKE', ';', 'PEEK', 'OUT'], ['P', 'P', 'PRINT', '"', 'TAB', '©'],
    ],
  },
  {
    x: 1.16, y: 2.61, keys: [
      ['A', 'A', 'NEW', 'STOP', 'READ', '~'], ['S', 'S', 'SAVE', 'NOT', 'RESTORE', '|'],
      ['D', 'D', 'DIM', 'STEP', 'DATA', '\\'], ['F', 'F', 'FOR', 'TO', 'SGN', '{'],
      ['G', 'G', 'GOTO', 'THEN', 'ABS', '}'], ['H', 'H', 'GOSUB', '↑', 'SQR', 'CIRCLE'],
      ['J', 'J', 'LOAD', '-', 'VAL', 'VAL $'], ['K', 'K', 'LIST', '+', 'LEN', 'SCREEN $'],
      ['L', 'L', 'LET', '=', 'USR', 'ATTR'], ['ENTER', 'ENTER', '', '', '', ''],
    ],
  },
  {
    x: 1.63, y: 3.61, keys: [
      ['CAPS', 'CAPS SHIFT', '', '', '', '', 0.37, 1.02], ['Z', 'Z', 'COPY', ':', 'LN', 'BEEP'],
      ['X', 'X', 'CLEAR', '£', 'EXP', 'INK'], ['C', 'C', 'CONT', '?', 'L PRINT', 'PAPER'],
      ['V', 'V', 'CLS', '/', 'L LIST', 'FLASH'], ['B', 'B', 'BORDER', '*', 'BIN', 'BRIGHT'],
      ['N', 'N', 'NEXT', ',', 'INKEY $', 'OVER'], ['M', 'M', 'PAUSE', '.', 'PI', 'INVERSE'],
      ['SYM', 'SYMBOL SHIFT', '', '', '', ''], ['SPACE', 'BREAK SPACE', '', '', '', '', 9.58, 1.27],
    ],
  },
];
// colour names printed above the number row, in their own colour
const KEY_COLOURS = { 1: ['BLUE', '#4a78d8'], 2: ['RED', '#e2442f'], 3: ['MAGENTA', '#da4f9e'], 4: ['GREEN', '#86b43c'],
  5: ['CYAN', '#57a8dc'], 6: ['YELLOW', '#f2d21d'], 7: ['WHITE', '#f2f2f2'], 0: ['BLACK', ''] };
// block graphic on keys 1-8 (CHR$ 129-135, and the solid block on 8): bit 1 = top right, 2 = top left, 4 = bottom right
const KEY_GRAPHICS = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 15 };

const keyEls = []; // { el, keys: [[row, bit], ...] }: lit while all its matrix keys are down
const latched = new Set(); // CAPS / SYM clicked once: held for the next key, like a sticky shift

function keyFace(name, legend, word, sym) {
  if (name === 'CAPS') return '<span class="mid">CAPS<br>SHIFT</span>';
  if (name === 'SYM') return '<span class="mid red">SYMBOL<br>SHIFT</span>';
  if (name === 'ENTER') return '<span class="mid small">ENTER</span>';
  if (name === 'SPACE') return '<span class="mid"><small>BREAK</small>SPACE</span>';
  let html = `<span class="legend">${esc(legend)}</span>`;
  if (KEY_GRAPHICS[name] !== undefined) {
    const g = KEY_GRAPHICS[name];
    html += `<span class="gfx">${[2, 1, 8, 4].map(bit => `<i${g & bit ? ' class="on"' : ''}></i>`).join('')}</span>` +
      `<span class="sym numsym">${esc(sym)}</span>`;
  } else {
    html += `<span class="sym${sym.length > 2 ? ' word' : ''}">${esc(sym)}</span><span class="kw">${esc(word)}</span>`;
  }
  return html;
}

function buildKeyboard() {
  const kb = document.getElementById('keys');
  for (const row of KB_ROWS) {
    row.keys.forEach(([name, legend, word, sym, above, below, x, w], i) => {
      const isShift = name === 'CAPS' || name === 'SYM';
      // keys after CAPS SHIFT on the bottom row start at the row's x
      const col = row.keys[0][6] !== undefined ? i - 1 : i;
      const cell = document.createElement('div');
      cell.className = 'kcell';
      cell.style.cssText = `--x:${x !== undefined ? x : row.x + col};--y:${row.y};--w:${w || 0.76}`;
      let top = esc(above);
      if (KEY_COLOURS[name]) {
        const [cname, colour] = KEY_COLOURS[name];
        top = (colour ? `<span style="color:${colour}">${cname}</span>` : `<span class="black">${cname}</span>`) + '<br>' + top;
      } else if (row === KB_ROWS[0]) {
        top = '<br>' + top;
      }
      cell.innerHTML =
        `<div class="above${row === KB_ROWS[0] ? ' fn' : ''}">${top}</div>` +
        `<button class="key${isShift ? ' shift' : ''}" aria-label="${esc(legend)}">${keyFace(name, legend, word, sym)}</button>` +
        `<div class="below">${esc(below)}</div>`;
      const key = cell.querySelector('.key');
      keyEls.push({ el: key, keys: [K[name]] });
      attachKey(key, name, isShift);
      kb.appendChild(cell);
    });
  }
}

function unlatchBoth() { // both shifts latched (Extended mode asked for): let go of them
  if (!(latched.has('CAPS') && latched.has('SYM'))) return;
  for (const s of ['CAPS', 'SYM']) { latched.delete(s); virtualKey(s, false); }
  document.querySelectorAll('.latched').forEach(k => k.classList.toggle('latched', false));
}

function attachKey(el, name, isShift) {
  let down = false;
  const press = e => {
    e.preventDefault();
    if (down) return;
    if (isShift && !e.shiftKey && !e.ctrlKey) {
      // a click/tap on a shift key latches it for the next key press
      if (latched.has(name)) { latched.delete(name); virtualKey(name, false); }
      else { latched.add(name); virtualKey(name, true); }
      el.classList.toggle('latched', latched.has(name));
      // CAPS SHIFT + SYMBOL SHIFT together is the Extended mode key: the ROM sees both held and switches mode, and a real finger then lets go
      // (with both shifts still down the next key would be ignored: the ROM reads at most two keys at a time), so let go for the user
      if (latched.has('CAPS') && latched.has('SYM')) setTimeout(unlatchBoth, 250);
      return;
    }
    down = true;
    el.setPointerCapture && el.setPointerCapture(e.pointerId);
    virtualKey(name, true);
  };
  const release = () => {
    if (!down) return;
    down = false;
    virtualKey(name, false);
    if (!isShift && latched.size) {
      for (const s of latched) virtualKey(s, false);
      latched.clear();
      document.querySelectorAll('.latched').forEach(k => k.classList.remove('latched'));
    }
  };
  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('contextmenu', e => e.preventDefault());
}

// ---------- Spectrum+ / 128 keyboard (hard black keys) ----------
// Positions in key pitches (--q) from the top-left of the key area, measured from photos of the 128.
// The extra keys press two matrix keys at once (see COMBOS in main.js).
// [name, x, y, width, face]
const KB128 = [
  ['TRUEVID', 0, 0, 1, 'TRUE<br>VIDEO'], ['INVVID', 1, 0, 1, 'INV.<br>VIDEO'],
  ...'1234567890'.split('').map((k, i) => [k, 2 + i, 0, 1]), ['BREAK', 12, 0, 1.5, 'BREAK'],
  ['DELETE', 0, 1, 1.5, 'DELETE'], ['GRAPH', 1.5, 1, 1, 'GRAPH'],
  ...'QWERTYUIOP'.split('').map((k, i) => [k, 2.5 + i, 1, 1]),
  ['EXTEND', 0, 2, 1.75, 'EXTEND<br>MODE'], ['EDIT', 1.75, 2, 1, 'EDIT'],
  ...'ASDFGHJKL'.split('').map((k, i) => [k, 2.75 + i, 2, 1]), ['ENTER', 11.75, 2, 1.75, 'ENTER'],
  ['CAPS', 0, 3, 2.25, 'CAPS SHIFT'], ['CAPSLOCK', 2.25, 3, 1, 'CAPS<br>LOCK'],
  ...'ZXCVBNM'.split('').map((k, i) => [k, 3.25 + i, 3, 1]), ['DOT', 10.25, 3, 1, '<b>.</b>'], ['CAPS', 11.25, 3, 2.25, 'CAPS SHIFT'],
  ['SYM', 0, 4, 1, 'SYMBOL<br>SHIFT'], ['SEMI', 1, 4, 1, '<b>;</b>'], ['QUOTE', 2, 4, 1, '<b>"</b>'],
  ['LEFT', 3, 4, 1, '<b>⇦</b>'], ['RIGHT', 4, 4, 1, '<b>⇨</b>'], ['SPACE', 5, 4, 4.5, ''],
  ['UP', 9.5, 4, 1, '<b>⇧</b>'], ['DOWN', 10.5, 4, 1, '<b>⇩</b>'], ['COMMA', 11.5, 4, 1, '<b>,</b>'], ['SYM', 12.5, 4, 1, 'SYMBOL<br>SHIFT'],
];
// colour names printed on the 128's digit keys (8 and 9 have none)
const COLOUR_NAMES = { 1: 'BLUE', 2: 'RED', 3: 'MAGENTA', 4: 'GREEN', 5: 'CYAN', 6: 'YELLOW', 7: 'WHITE', 0: 'BLACK' };

// all the legends of a 48K key, stacked on one 128 key: E mode, E + shift, keyword and symbol, then the key itself
function keyFace128(name) {
  const k = KB_ROWS.flatMap(r => r.keys).find(key => key[0] === name);
  const [, legend, word, sym, above, below] = k;
  let lines;
  if (KEY_GRAPHICS[name] !== undefined) {
    const g = KEY_GRAPHICS[name];
    const gfx = `<span class="gfx">${[2, 1, 8, 4].map(bit => `<i${g & bit ? ' class="on"' : ''}></i>`).join('')}</span>`;
    lines = [esc(COLOUR_NAMES[name] || ''), esc(below), gfx + ' ' + esc(sym)];
  } else if (/^\d$/.test(name)) {
    lines = [esc(COLOUR_NAMES[name] || ''), esc(below), esc(sym)];
  } else {
    lines = [esc(above), esc(below), esc(word) + ' ' + esc(sym)];
  }
  return `<span class="small">${lines.map(l => l || '&nbsp;').join('<br>')}</span><span class="main">${esc(legend)}</span>`;
}

// the +2's grey keys (Amstrad, 1986): the same layout with far fewer legends, in white italics: the letter or digit,
// the symbol above it on some, and RUN, CODE and LOAD; the special keys are named in the bottom-left corner
const PLUS2_SYMBOLS = { 1: '!', 2: '@', 3: '#', 4: '$', 5: '%', 6: '&amp;', 7: "'", 8: '(', 9: ')', 0: '_',
  R: '&lt; RUN', T: '&gt;', I: 'CODE', H: '&uarr;', J: '&minus; LOAD', K: '+', L: '=', Z: ':', X: '&pound;', C: '?', V: '/', B: '*' };
const PLUS2_LABELS = { TRUEVID: 'TRUE<br>VIDEO', INVVID: 'INV<br>VIDEO', BREAK: 'BREAK', DELETE: 'DELETE', GRAPH: 'GRAPH',
  EXTEND: 'EXTEND MODE', EDIT: 'EDIT', ENTER: 'ENTER<i class="ret"></i>', CAPS: 'CAPS SHIFT', CAPSLOCK: 'CAPS<br>LOCK', SYM: 'SYMB<br>SHIFT',
  SEMI: '<b>;</b>', QUOTE: '<b>"</b>', DOT: '<b>.</b>', COMMA: '<b>,</b>',
  LEFT: '<b class="chev l"></b>', RIGHT: '<b class="chev r"></b>', UP: '<b class="chev u"></b>', DOWN: '<b class="chev d"></b>', SPACE: '' };
function keyFacePlus2(name) {
  if (PLUS2_LABELS[name] !== undefined) return `<span class="p2lab">${PLUS2_LABELS[name]}</span>`;
  const sym = PLUS2_SYMBOLS[name];
  return (sym ? `<span class="p2sym">${sym}</span>` : '') + `<span class="p2main">${name === '0' ? '&Oslash;' : name}</span>`;
}

// plus2: the +2's grey keys (in its own case), otherwise the black keys of the Spectrum+ and 128
function buildKeyboard128(plus2) {
  const kb = document.getElementById(plus2 ? 'keysPlus2' : 'keysPlus');
  for (const [name, x, y, w, face] of KB128) {
    const key = document.createElement('button');
    key.className = 'key128' + (plus2 ? ' kp2' : '') + (name === 'ENTER' ? ' enter' : '') + (name === 'SPACE' ? ' space' : '');
    key.style.cssText = `--x:${x};--y:${y};--w:${w}`;
    key.setAttribute('aria-label', name);
    key.innerHTML = plus2 ? '<i class="cap"></i>' + keyFacePlus2(name) : face !== undefined ? `<span class="label">${face}</span>` : keyFace128(name);
    const combo = COMBOS[name] || [name];
    keyEls.push({ el: key, keys: combo.map(n => K[n]) });
    attachKey(key, name, name === 'CAPS' || name === 'SYM');
    kb.appendChild(key);
  }
}

// show the case and keyboard of the chosen model: '48', 'plus', '128', 'plus2', 'plus3' or 'if1'.
// The +2 has the Datacorder built in: the recorder (and its insert card) moves into the +2's case and leaves the desk.
// The +3 is the same case in black with the disk drive instead, and takes disks only: no recorder on the desk at all.
function showKeyboard(model) {
  const plus3 = model === 'plus3', plus2 = model === 'plus2', plusKeys = model === 'plus' || model === '128';
  document.querySelector('.desk').classList.toggle('mplus', plusKeys);
  document.querySelector('.desk').classList.toggle('mplus2', plus2 || plus3);
  document.querySelector('.desk').classList.toggle('mplus3', plus3);
  document.documentElement.classList.toggle('plus2', plus2);
  document.documentElement.classList.toggle('plus3', plus3);
  document.getElementById('spectrumPlus2').classList.toggle('p3', plus3);
  const if1 = model === 'if1'; // the 48K on the Interface 1, with the Microdrive beside it
  document.querySelector('.desk').classList.toggle('mif1', if1);
  document.querySelector('.desk').classList.toggle('mnr', model === '48' || if1); // the 48K never had a reset button (you pulled the plug); the Spectrum+ and later did
  document.documentElement.classList.toggle('if1', if1);
  document.getElementById('microdrive').hidden = !if1;
  document.querySelector('.mdcable').hidden = !if1;
  document.getElementById('spectrum48').hidden = model !== '48' && model !== 'if1';
  const caseEl = document.getElementById('spectrumPlus');
  caseEl.hidden = !plusKeys;
  caseEl.classList.toggle('is128', model === '128');
  document.getElementById('spectrumPlus2').hidden = !(plus2 || plus3);
  const deck = document.getElementById('deck'), card = document.getElementById('tapeBlocks');
  const home = plus2 ? document.querySelector('#spectrumPlus2 .deckslot') : document.querySelector('.recwrap');
  if (deck.parentElement !== home) { home.append(deck, card); }
  deck.classList.toggle('builtin', plus2);
  setManualBook(model);
  latched.clear();
  document.querySelectorAll('.latched').forEach(k => k.classList.remove('latched'));
  if (typeof Desk48 !== 'undefined') Desk48.layout(); // the 48K desk is laid out again for this computer
}

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// light up keys from the emulated key matrix, whatever pressed them
const shownKeys = new Uint8Array(8).fill(0xff);
function syncKeyboard() {
  let same = true;
  for (let i = 0; i < 8; i++) if (shownKeys[i] !== zx.keys[i]) { same = false; break; }
  if (same) return;
  shownKeys.set(zx.keys);
  for (const k of keyEls) k.el.classList.toggle('down', k.keys.every(([r, b]) => !(zx.keys[r] & (1 << b))));
}

// ---------- television ----------
const tv = document.getElementById('tv');
const noise = document.getElementById('noise'), noiseCtx = noise.getContext('2d');
const noiseImg = noiseCtx.createImageData(noise.width, noise.height), noise32 = new Uint32Array(noiseImg.data.buffer);
let channel = 1, powered = true, colourLevel = 1;

function drawNoise() {
  for (let i = 0; i < noise32.length; i++) {
    const v = Math.random() * 255 | 0;
    noise32[i] = 0xff000000 | (v << 16) | (v << 8) | v;
  }
  noiseCtx.putImageData(noiseImg, 0, 0);
}

function setPower(on) {
  powered = on;
  tv.classList.toggle('off', !on);
  tv.classList.remove('warming');
  if (on) { void tv.offsetWidth; tv.classList.add('warming'); }
  paused = !on;
  document.getElementById('powerLed').classList.toggle('lit', on);
}

// Nine channels, numbered in the order the computers came out (CHANNELS in main.js): 1 ZX80, 2 ZX81, 3 48K, 4 Microdrive machine,
// 5 QL (coming), 6 Spectrum+, 7 128, 8 +2, 9 +3. The colour sets have the buttons (a number window with left and right arrows on a phone
// held upright), the +2 its remote, the +3 monitor a SOURCE button, the black and white set a numbered knob (js/desk81.js); Alt + 1 to 9.
const CHANNEL_NAMES = ['ZX80', 'ZX81', 'ZX Spectrum 48K', 'ZX Spectrum + Interface 1 + Microdrive', 'QL: coming in version 2.1', 'ZX Spectrum+', 'ZX Spectrum 128K', 'ZX Spectrum +2', 'ZX Spectrum +3'];
let staticTimer = 0;
const flashStatic = ms => { const c = document.getElementById('crt'); c.classList.add('static'); clearTimeout(staticTimer); staticTimer = setTimeout(() => c.classList.remove('static'), ms); }; // a flash of snow, as the set tunes
function tuneTo(n) {
  channel = n;
  document.querySelectorAll('.chan').forEach(b => b.classList.toggle('on', +b.dataset.ch === n));
  showDigit(n);
  if (typeof Desk81 !== 'undefined' && Desk81.setChannel) Desk81.setChannel(n);
}
function setChannel(n) {
  const m = CHANNELS[n - 1];
  if (!m) { status('QL: coming in version 2.1', true); flashStatic(300); return; } // channel 5: nothing there yet
  if (m === model) { status('CH ' + n + '  ' + MODELS[m].name); return; }
  flashStatic(220);
  setModel(m); startAudio();
}
const nextChannel = step => { let n = channelOf(model); do { n = (n - 1 + step + 9) % 9 + 1; } while (!CHANNELS[n - 1]); return n; }; // the QL's place is skipped
// the number window: seven bars, three across and four up and down, as on an old calculator
const SEG7 = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function buildDigits() {
  const w = 16, h = 26, t = 3.4, g = .8, x0 = 1.5, y0 = 1.5, W = w - 3, H = h - 3, mid = y0 + H / 2;
  const hz = y => `${x0 + t / 2 + g},${y} ${x0 + t + g},${y - t / 2} ${x0 + W - t - g},${y - t / 2} ${x0 + W - t / 2 - g},${y} ${x0 + W - t - g},${y + t / 2} ${x0 + t + g},${y + t / 2}`;
  const vt = (x, ya, yb) => `${x},${ya + t / 2 + g} ${x + t / 2},${ya + g} ${x + t},${ya + t / 2 + g} ${x + t},${yb - t / 2 - g} ${x + t / 2},${yb - g} ${x},${yb - t / 2 - g}`;
  const P = { a: hz(y0 + t / 2), g: hz(mid), d: hz(y0 + H - t / 2), f: vt(x0, y0 + t / 2, mid), b: vt(x0 + W - t, y0 + t / 2, mid), e: vt(x0, mid, y0 + H - t / 2), c: vt(x0 + W - t, mid, y0 + H - t / 2) };
  document.querySelectorAll('.digwin').forEach(d => {
    d.innerHTML = `<svg class="seg7" viewBox="0 0 ${w} ${h}" aria-hidden="true">${Object.entries(P).map(([k, pts]) => `<polygon class="s${k}" points="${pts}"/>`).join('')}</svg>`;
  });
}
function showDigit(n) {
  document.querySelectorAll('.digwin').forEach(d => d.setAttribute('aria-label', 'Channel ' + n));
  for (const poly of document.querySelectorAll('.seg7 polygon')) poly.classList.toggle('on', !!n && SEG7[n].includes(poly.getAttribute('class')[1]));
}

// rotary knob: drag up/down or use the wheel; value 0..1 maps to -135..135 degrees
function knob(el, value, onChange) {
  const set = v => {
    value = Math.max(0, Math.min(1, v));
    el.style.setProperty('--angle', (value * 270 - 135) + 'deg');
    el.setAttribute('aria-valuenow', Math.round(value * 100));
    onChange(value);
  };
  let startY = 0, startV = 0;
  el.knob = { set, get: () => value };
  el.addEventListener('pointerdown', e => {
    startY = e.clientY; startV = value;
    el.setPointerCapture(e.pointerId);
    const move = ev => set(startV + (startY - ev.clientY) / 150);
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  });
  el.addEventListener('wheel', e => { e.preventDefault(); set(value - Math.sign(e.deltaY) * 0.05); }, { passive: false });
  el.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { set(value + 0.05); e.preventDefault(); e.stopPropagation(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { set(value - 0.05); e.preventDefault(); e.stopPropagation(); }
  });
  set(value);
}

// the picture: colour (its strength from the COLOUR knob), black and white, or a green-screen monitor
const PICTURES = { colour: 'Colour', mono: 'Black & white', green: 'Green screen' };
function applyPicture() {
  const mode = settings.picture;
  canvas.style.filter = mode === 'mono' ? 'grayscale(1) contrast(1.15) brightness(1.08)'
    : mode === 'green' ? 'grayscale(1) sepia(1) hue-rotate(65deg) saturate(5) contrast(1.1) brightness(.95)'
    : `saturate(${colourLevel * 1.15}) contrast(1.08) brightness(1.06)`;
}

function retroLoop() {
  requestAnimationFrame(retroLoop);
  syncKeyboard();
  if (powered && document.getElementById('crt').classList.contains('static')) drawNoise();
}

buildKeyboard();
buildKeyboard128();
buildKeyboard128(true);
showKeyboard(model);
document.getElementById('btnPower').onclick = () => setPower(!powered);
document.querySelectorAll('.chan').forEach(b => { b.onclick = () => setChannel(+b.dataset.ch); });
buildDigits();
document.querySelectorAll('.chprev').forEach(b => { b.onclick = () => setChannel(nextChannel(-1)); });
document.querySelectorAll('.chnext, .digwin').forEach(b => { b.onclick = () => setChannel(nextChannel(1)); });
document.getElementById('btnSource').onclick = () => setChannel(nextChannel(1));
const volKnob = document.getElementById('knobVolume'), colKnob = document.getElementById('knobColour');
knob(volKnob, settings.volume, v => { setVolume(v); settings.volume = v; saveSettings(); });
knob(colKnob, settings.colour, v => { colourLevel = v * 2; settings.colour = v; saveSettings(); applyPicture(); });
tuneTo(channelOf(model));
setPower(true);
retroLoop();

// ---------- the manual: two pages side by side on wide screens, one on phones ----------
// Every page is the same height (room.css). A chapter is written as one <article>; when it is longer than a page,
// paginate() flows the rest onto continuation pages, splitting tables and lists between rows, and numbers the pages.
const manual = document.getElementById('manual');
const pagesBox = manual.querySelector('.pages');
const chapters = [...manual.querySelectorAll('.page:not(.blank)')];
const pageParts = n => n.matches('.pn, .rh'); // fixed parts of a page (number, running head), not part of the text
// the text of each chapter, in order; tables and lists remember their rows so they can be split and put back
for (const ch of chapters) {
  ch.dataset.ch = ch.id.slice(3);
  ch.flow = [...ch.children].filter(n => !pageParts(n));
  for (const n of ch.flow) {
    const box = n.tagName === 'TABLE' ? n.tBodies[0] : n.tagName === 'OL' || n.tagName === 'UL' ? n : null;
    if (box) { n.box = box; n.items = [...box.children]; }
  }
}
// the text of an element as it shows: without what is hidden in it (words for the other machines' booklets, data-for)
function shownText(el) {
  let t = '';
  const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) t += c.data; else if (c.nodeType === 1 && !c.hidden) walk(c); } };
  walk(el);
  return t;
}
// the pages of the booklet on show: the ZX81's (data-in="zx81") or the Spectrums'
const inBook = p => (p.dataset.in || '') === (['zx81', 'zx80'].includes(manual.dataset.book) ? manual.dataset.book : '');
const allPages = () => [...pagesBox.querySelectorAll('.page')].filter(inBook);
const bookChapters = () => chapters.filter(inBook);
let pageNo = 0, shownPage = document.getElementById(['zx81', 'zx80'].includes(manual.dataset.book) ? 'ch-z' + manual.dataset.book.slice(2) + 'quick' : 'ch-quick'), paginatedFor = '';
manualReady = true;
const spreadSize = () => (innerWidth > innerHeight ? 2 : 1); // landscape: two pages side by side; portrait: one
// the size of the open book: pages of one shape (11:14) as large as fit, up to 550 x 700; the text scales with them
// down to 85%, below that a page holds less and the chapter takes more pages
const PAGE_W = 550, PAGE_H = 700;
function layoutBook() {
  const k = spreadSize(), W = innerWidth, H = innerHeight;
  const tabtop = k === 1 && W < 700; // phones held upright: the tabs go above the page
  const tabslim = !tabtop && H < 520; // phones held sideways: slim tabs with only the chapter number
  const availW = tabtop ? W - 40 : tabslim ? W - 112 : W - 236; // room for the tabs and the close button on the right
  const availH = tabtop ? H - 56 - 34 - 12 : H - 24;
  const ph = Math.floor(Math.min(PAGE_H, availH, availW / k * PAGE_H / PAGE_W)), pw = Math.floor(ph * PAGE_W / PAGE_H);
  const z = Math.min(1, Math.max(0.85, ph / PAGE_H));
  manual.style.setProperty('--pw', pw + 'px');
  manual.style.setProperty('--ph', ph + 'px');
  manual.style.setProperty('--z', z);
  manual.style.setProperty('--bw', k * pw + 'px');
  const desk = H <= 520 && W > H ? 'land' : W <= 700 ? 'port' : 'pc'; // as phoneKind() in desk48.js: which desk diagram (Chapter 2) shows
  manual.dataset.desk = desk;
  manual.classList.toggle('tabtop', tabtop);
  manual.classList.toggle('tabslim', tabslim);
  manual.classList.toggle('compact', pw / z < 480);
  manual.classList.toggle('single', k === 1); // one page at a time: the binding down its left edge
  return k + ':' + pw + 'x' + ph + ':' + desk + ':' + (manual.dataset.book || '');
}
// The manual on the desk is the computer's own: each machine has its booklet (the cover on the desk, the look of the
// pages: room.css, [data-book]) and its text: a passage marked data-for="48 plus ..." is only in those machines'
// booklets (tapes on the 48K, Spectrum+, 128 and +2; disks on the +3; cartridges on the Microdrive machine, "if1").
// The ZX81 has a booklet of its own: its chapters (data-in="zx81") and tabs replace the Spectrum's.
var manualReady; // set once the manual's code below has run
function setManualBook(model) { // may run before the manual's code below has (the first showKeyboard)
  const book = document.getElementById('manual');
  if (book.dataset.book === model) return;
  const own = m => (m === 'zx81' || m === 'zx80') ? m : ''; // the ZX81 and ZX80 have booklets of their own
  const was = own(book.dataset.book);
  book.dataset.book = model;
  book.querySelectorAll('.page').forEach(p => { if ((p.dataset.in || '') !== own(model)) p.hidden = true; });
  if (manualReady && was !== own(model)) { shownPage = document.getElementById(own(model) ? 'ch-z' + model.slice(2) + 'quick' : 'ch-quick'); paginatedFor = ''; }
  document.getElementById('manualBook').dataset.book = model;
  book.querySelectorAll('[data-for]').forEach(el => { el.hidden = !el.dataset.for.split(' ').includes(model); });
  if (book.open) showPage(shownPage);
}
// two pages side by side include the blank insides of the covers (the back one only to fill the last spread);
// one at a time skips them
function bookPages() {
  const all = allPages();
  if (spreadSize() === 1) return all.filter(p => !p.classList.contains('blank'));
  const end = all.filter(p => p.classList.contains('blank')).pop(); // the inside of the back cover
  return all.length % 2 ? all.filter(p => p !== end) : all;
}
function paginate() {
  const key = layoutBook();
  if (key === paginatedFor) return;
  paginatedFor = key;
  clearMarks(); // highlighted words of a search
  // put every chapter back together on its first page
  pagesBox.querySelectorAll('.page.cont, [data-piece]').forEach(p => p.remove());
  for (const ch of chapters) {
    for (const n of ch.flow) { if (n.items) n.box.append(...n.items); ch.insertBefore(n, ch.querySelector(':scope > .pn')); }
  }
  // measure one page at a time, at the width it has in the book
  pagesBox.querySelectorAll('.page').forEach(p => { p.hidden = true; });
  for (const ch of bookChapters()) {
    let page = ch;
    const show = p => { p.hidden = false; };
    const fits = () => page.scrollHeight <= page.clientHeight;
    const add = n => page.insertBefore(n, page.querySelector(':scope > .pn'));
    const text = () => [...page.children].filter(n => !pageParts(n) && n.tagName !== 'H1');
    const turn = () => { // a new page; a heading left at the foot of the old one comes along
      const p = document.createElement('article');
      p.className = 'page cont';
      p.dataset.ch = ch.dataset.ch;
      if (ch.dataset.in) p.dataset.in = ch.dataset.in;
      // the running head, as in the 1982 booklet: "Chapter 6" at the top of every page after the first
      // ("6. Title", or the ZX80's and ZX81's "Chapter 6 - Title"; the ZX80's book heads its pages with the title instead)
      const num = (ch.querySelector('h1') ? shownText(ch.querySelector('h1')) : '').replace(/\s+/g, ' ').trim().match(/^(?:Chapter )?(\d+)\.? ?-? ?(.*)$/);
      p.innerHTML = (num ? '<div class="rh" data-t="' + num[2].replace(/"/g, '&quot;') + '">Chapter ' + num[1] + '</div>' : '') + '<div class="pn"></div>';
      const last = text().pop(), keep = last && last.tagName === 'H2' && text().length > 1 ? last : null;
      page.hidden = true;
      page.after(p);
      page = p;
      show(page);
      if (keep) add(keep);
    };
    // the first words of a paragraph that fit on this page, and the rest of it
    const splitToFit = n => {
      const gaps = [], walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      for (let t; (t = walk.nextNode());) for (const m of t.data.matchAll(/\s+/g)) if (m.index) gaps.push([t, m.index]);
      const part = (from, to) => {
        const r = document.createRange(), p = n.cloneNode(false);
        if (from) r.setStart(...from); else r.setStart(n, 0);
        if (to) r.setEnd(...to); else r.setEnd(n, n.childNodes.length);
        p.append(r.cloneContents());
        p.dataset.piece = '';
        return p;
      };
      let lo = -1, hi = gaps.length - 1;
      while (lo < hi) { // binary search for the most words that fit
        const mid = (lo + hi + 1) >> 1, head = part(null, gaps[mid]);
        add(head);
        const ok = fits();
        head.remove();
        if (ok) lo = mid; else hi = mid - 1;
      }
      if (lo < 0) return null;
      const tail = part(gaps[lo], null);
      tail.classList.add('cont');
      return [part(null, gaps[lo]), tail];
    };
    show(page);
    ch.flow.forEach(n => n.remove());
    const queue = [...ch.flow];
    while (queue.length) {
      const n = queue.shift();
      add(n);
      if (fits()) continue;
      n.remove();
      if (!n.items) { // a paragraph is split between pages; a picture goes to the next page whole
        if (n.matches('.sign')) { // a signature never stands alone: the paragraph before it comes along
          const prev = text().pop();
          if (prev && text().length > 1) { prev.remove(); turn(); add(prev); add(n); continue; }
        }
        const parts = n.tagName === 'P' && !n.matches('.sign') ? splitToFit(n) : null;
        if (parts) { add(parts[0]); turn(); queue.unshift(parts[1]); continue; }
        if (text().length) turn();
        add(n); // longer than a whole page: it scrolls
        continue;
      }
      // a table or a list: as many rows as fit, the rest in a copy of it on the next page
      let piece = n, box = n.box;
      box.replaceChildren();
      add(piece);
      for (const item of n.items) {
        box.append(item);
        if (fits() || (box.children.length === 1 && !text().some(t => t !== piece))) continue;
        item.remove();
        if (!box.children.length) piece.remove();
        turn();
        piece = n.cloneNode(false);
        box = piece;
        if (n.box !== n) { box = n.box.cloneNode(false); piece.append(box); }
        if (n.tHead) piece.prepend(n.tHead.cloneNode(true)); // the column titles again on the next page
        add(piece);
        box.append(item);
      }
    }
    page.hidden = true;
  }
  // page numbers, in the corners and on the contents page
  bookPages().filter(p => !p.classList.contains('blank')).forEach((p, i) => { p.querySelector('.pn').textContent = i + 1; });
  manual.querySelectorAll('.toc button').forEach(b => { b.querySelector('b').textContent = chapter(b.dataset.ch).querySelector('.pn').textContent; });
}
// show a page (an element, or a number in the current list) with its facing page
function showPage(target) {
  paginate();
  if (!shownPage.isConnected) shownPage = chapter(shownPage.dataset.ch); // its page went away in a new layout
  const list = bookPages(), k = spreadSize();
  let i = typeof target === 'number' ? target : Math.max(0, list.indexOf(target && target.isConnected ? target : shownPage));
  i = Math.max(0, Math.min(list.length - 1, i));
  i -= i % k;
  pageNo = i;
  const shown = list.slice(i, i + k);
  shownPage = shown.find(p => !p.classList.contains('blank')) || shown[0];
  allPages().forEach(p => { p.hidden = !shown.includes(p); });
  manual.querySelectorAll('.tabs button').forEach(t => t.classList.toggle('on', shown.some(p => p.dataset.ch === t.dataset.ch)));
  manual.querySelector('.prev').hidden = i === 0;
  manual.querySelector('.next').hidden = i + k >= list.length;
}
const chapter = id => document.getElementById('ch-' + id);
// a manual opens on its Quick guide (the first page), not where it was left
const quickPage = () => document.getElementById(['zx81', 'zx80'].includes(manual.dataset.book) ? 'ch-z' + manual.dataset.book.slice(2) + 'quick' : 'ch-quick');
document.getElementById('manualBook').onclick = () => { manual.showModal(); showPage(quickPage()); };
manual.querySelectorAll('.tabs button, .toc button').forEach(b => { b.onclick = () => showPage(chapter(b.dataset.ch)); });
manual.querySelector('.prev').onclick = () => showPage(pageNo - spreadSize());
manual.querySelector('.next').onclick = () => showPage(pageNo + spreadSize());
manual.querySelector('.bclose').onclick = () => manual.close();
manual.addEventListener('click', e => { if (e.target === manual) manual.close(); });
addEventListener('resize', () => { if (manual.open) showPage(shownPage); });

// ---------- searching the manual: the words of this machine's own booklet only (allPages), listed with their page ----------
const sbox = manual.querySelector('.bsbox'), sinput = sbox.querySelector('input'), sres = sbox.querySelector('.bres');
const fold = t => t.split('').map(c => c.normalize('NFD')[0].toLowerCase()).join(''); // lower case, no accents, same length
function ranges(str, words) { // where the words are in the text, overlaps joined
  const f = fold(str), found = [];
  for (const w of words) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + w.length)) found.push([i, i + w.length]);
  found.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const r of found) { const l = out[out.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else out.push(r); }
  return out;
}
function markHtml(str, words) {
  let o = '', p = 0;
  for (const [a, b] of ranges(str, words)) { o += esc(str.slice(p, a)) + '<mark>' + esc(str.slice(a, b)) + '</mark>'; p = b; }
  return o + esc(str.slice(p));
}
let marked = [];
function clearMarks() {
  const parents = new Set();
  for (const m of marked) if (m.isConnected) { parents.add(m.parentNode); m.replaceWith(document.createTextNode(m.textContent)); }
  parents.forEach(n => n.normalize());
  marked = [];
}
function markBlock(block, words) { // the hit words in the page itself, in yellow
  const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT), nodes = [];
  for (let t; (t = walk.nextNode());) nodes.push(t);
  for (const t of nodes) {
    const rs = ranges(t.data, words);
    if (!rs.length) continue;
    const frag = document.createDocumentFragment();
    let p = 0;
    for (const [a, b] of rs) {
      if (a > p) frag.append(t.data.slice(p, a));
      const m = document.createElement('mark'); m.textContent = t.data.slice(a, b); frag.append(m); marked.push(m); p = b;
    }
    if (p < t.data.length) frag.append(t.data.slice(p));
    t.replaceWith(frag);
  }
}
const HIT_BLOCKS = 'p, li, td, th, h1, h2, h3, figcaption, .fig, dt, dd';
function findHits(words) {
  const hits = [];
  for (const page of allPages()) {
    if (page.classList.contains('blank') || page.classList.contains('contents')) continue;
    for (const b of page.querySelectorAll(HIT_BLOCKS)) {
      if (b.querySelector(HIT_BLOCKS) || b.closest('[data-for][hidden]')) continue; // the smallest block; not text of other machines' booklets
      const text = shownText(b).replace(/\s+/g, ' '), f = fold(text);
      if (words.every(w => f.includes(w))) hits.push({ page, block: b, text, at: Math.min(...words.map(w => f.indexOf(w))) });
    }
  }
  return hits;
}
const chapterName = page => { // "Chapter 4 - Programs on tape", as the contents page has it
  const b = manual.querySelector('.toc button[data-ch="' + page.dataset.ch + '"]');
  return b ? [...b.querySelectorAll('.cn, .ct')].map(n => shownText(n).trim()).join(' ').replace(/\.$/, '') : chapter(page.dataset.ch).matches('.quick') ? 'Quick guide' : '';
};
let hitList = [], searchTimer = 0;
const hideResults = () => { sres.hidden = true; };
function runSearch() {
  clearMarks();
  const words = fold(sinput.value.trim()).split(/\s+/).filter(Boolean);
  if (!words.length) { hitList = []; hideResults(); return; }
  paginate();
  hitList = findHits(words);
  hitList.words = words;
  const shown = hitList.slice(0, 40);
  sres.innerHTML = '<div class="cnt">' + (hitList.length ? hitList.length + (hitList.length === 1 ? ' place' : ' places') + ' in this ' + (manual.dataset.book === 'zx81' || manual.dataset.book === 'zx80' ? 'booklet' : 'manual') + (hitList.length > 40 ? ' (the first 40 are listed)' : '') : 'Nothing found') + '</div>'
    + shown.map((h, i) => {
      const from = Math.max(0, h.at - 30), cut = h.text.slice(from, from + 100);
      return '<button type="button" class="bhit" data-i="' + i + '"><small><span class="cn">' + esc(chapterName(h.page)) + '</span> &middot; page ' + esc(h.page.querySelector('.pn').textContent) + '</small>'
        + (from ? '&hellip;' : '') + markHtml(cut, words) + (from + 100 < h.text.length ? '&hellip;' : '') + '</button>';
    }).join('');
  sres.hidden = false;
}
function goToHit(h) { // turn to the page, the words in yellow
  clearMarks();
  hideResults();
  manual.classList.remove('searching');
  showPage(h.page);
  for (const x of hitList) if (x.page === h.page) markBlock(x.block, hitList.words);
  h.block.scrollIntoView({ block: 'nearest' });
}
sinput.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 120); });
sinput.addEventListener('focus', () => { if (sinput.value.trim() && sres.hidden) runSearch(); });
sinput.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (sinput.value || !sres.hidden)) { e.preventDefault(); e.stopPropagation(); sinput.value = ''; clearMarks(); hideResults(); }
  if (e.key === 'Enter') { e.preventDefault(); clearTimeout(searchTimer); runSearch(); if (hitList.length) goToHit(hitList[0]); }
});
sbox.querySelector('form').onsubmit = e => e.preventDefault();
sres.addEventListener('click', e => { const b = e.target.closest('.bhit'); if (b) goToHit(hitList[+b.dataset.i]); });
manual.querySelector('.bsbtn').onclick = () => { manual.classList.toggle('searching'); if (manual.classList.contains('searching')) sinput.focus(); else hideResults(); }; // short phones: the box opens on the button
manual.addEventListener('pointerdown', e => { if (!e.target.closest('.bsbox, .bsbtn')) hideResults(); });
manual.addEventListener('close', () => { clearTimeout(searchTimer); clearMarks(); hideResults(); sinput.value = ''; manual.classList.remove('searching'); });
addEventListener('resize', hideResults);

// while the manual or the Multiface menu is open, keys work them instead of the Spectrum
function overlayKey(e, down) {
  if (manual.open) {
    if (down && e.code === 'ArrowLeft') showPage(pageNo - spreadSize());
    if (down && e.code === 'ArrowRight') showPage(pageNo + spreadSize());
    return true;
  }
  if (typeof screenMenuPCKey === 'function' && screenMenuPCKey(e, down)) return true; // Multiface menu or catalogue on the screen
  return false;
}

// ---------- hover labels, embossed on Dymo tape (mouse only) ----------
const dymo = document.getElementById('dymo');
let dymoTimer = 0;
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('pointerover', e => {
    const el = e.target.closest('[data-tip]');
    clearTimeout(dymoTimer);
    dymo.hidden = true;
    if (!el) return;
    dymoTimer = setTimeout(() => {
      dymo.textContent = el.dataset.tip;
      dymo.hidden = false;
      const r = el.getBoundingClientRect(), w = dymo.offsetWidth;
      dymo.style.left = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px';
      dymo.style.top = (r.bottom + 8 + dymo.offsetHeight > innerHeight ? r.top - dymo.offsetHeight - 8 : r.bottom + 8) + 'px';
    }, 500);
  });
  document.addEventListener('pointerdown', () => { clearTimeout(dymoTimer); dymo.hidden = true; });
}

// ?manual=<n> or ?manual=<chapter> (using, desk, keys, games, saving, basic, settings, about) opens the manual there
{
  const m = new URLSearchParams(location.search).get('manual');
  if (m) {
    manual.showModal();
    paginate();
    const numbered = allPages().filter(p => !p.classList.contains('blank'));
    showPage(/^\d+$/.test(m) ? numbered[parseInt(m, 10) - 1] || numbered[0] : chapter(m));
  }
}

// ---------- volume and picture: the knobs, the mouse wheel over the TV, the number pad, the knob labels ----------
let volumeBeforeMute = settings.volume || 0.7;
function tvVolume(step) {
  volKnob.knob.set(volKnob.knob.get() + step);
  status(volKnob.knob.get() ? 'Volume ' + Math.round(volKnob.knob.get() * 100) + '%' : 'Sound off');
}
function tvMute() {
  if (volKnob.knob.get() > 0) { volumeBeforeMute = volKnob.knob.get(); volKnob.knob.set(0); status('Sound off'); }
  else { volKnob.knob.set(volumeBeforeMute || 0.7); status('Sound on'); }
}
function tvPicture() {
  const modes = Object.keys(PICTURES);
  settings.picture = modes[(modes.indexOf(settings.picture) + 1) % modes.length];
  saveSettings(); applyPicture(); status(PICTURES[settings.picture]);
}
// the wheel anywhere over the TV: volume; with Shift, colour (the knobs' own wheel handling comes first)
tv.addEventListener('wheel', e => {
  if (e.target.closest('.knob')) return;
  e.preventDefault();
  const step = -Math.sign(e.deltaY || e.deltaX) * 0.05;
  if (e.shiftKey) { colKnob.knob.set(colKnob.knob.get() + step); status('Colour ' + Math.round(colKnob.knob.get() * 100) + '%'); }
  else tvVolume(step);
}, { passive: false });
const [volLabel, colLabel] = document.querySelectorAll('.knobwrap span');
volLabel.onclick = tvMute;
colLabel.onclick = tvPicture;
volLabel.dataset.tip = 'Sound off / on (Home or Num *)';
colLabel.dataset.tip = 'Colour, black & white, green screen (End or Num /)';
volKnob.dataset.tip = 'Volume: drag, or the wheel over the TV (PgUp PgDn or Num + -)';
colKnob.dataset.tip = 'Colour: drag, or Shift + wheel over the TV';
volKnob.removeAttribute('title'); colKnob.removeAttribute('title');
applyPicture();
