// The television version (the Android TV app in apps/tv, or ?tv in the address): the remote control's D-pad.
// Nothing here runs on the website: without the app's user agent or ?tv this file only defines Tv.on = false.
// ?tv=remote: the PC's arrows, Enter and Esc act as the remote (to try it without a television).
//
// The app sends the remote's keys to zdRemote(), never as key events, so they cannot be taken for a Bluetooth keyboard's
// arrows, which belong to the Spectrum. Where a key goes:
//   the desk    a ring moves between the things; OK presses one, or goes in to its keys (BACK comes out)
//   play        OK on the television's picture: up close, arrows + OK are the joystick (none plugged in: cursor keys + ENTER)
//   a menu on the television's picture (catalogue, Multiface...), the manual, the opening screen: their own arrows and Enter
//   MENU, or OK held down: a short list of everything (also the way in for a keyboard: Ctrl + Enter)
'use strict';

const Tv = (() => {
  const param = new URLSearchParams(location.search).get('tv'), app = /ZeddeskTV/.test(navigator.userAgent);
  if (!app && param === null) return { on: false };
  // Google TV gives an app a page only 960 x 540 (at two or four dots to the pixel): too small for the desk. The app always gets
  // a page this wide, scaled to the whole screen, whatever the television says.
  const PAGE_WIDTH = 1280;
  // The scale is given too: without it Android shrinks the page until things that wait outside its edges fit in as well.
  if (app) { const k = screen.width / PAGE_WIDTH; document.querySelector('meta[name="viewport"]').content = `width=${PAGE_WIDTH}, initial-scale=${k}, minimum-scale=${k}, maximum-scale=${k}`; }
  document.documentElement.classList.add('tv');
  try { for (const k of ['zxFullHint', 'zxFullHint48']) localStorage.setItem(k, '1'); } catch (e) { /* no storage */ } // "double click for full screen": not with a remote

  const LONG = 550; // ms: OK held down this long opens the menu
  let active = false, byKeyboard = false, playing = false, zoomedByPlay = false, typing = false, inside = null, cur = null, bookRing = false;
  let ring, tag, card, okTimer = 0, okDown = null, lastKey = 'none yet', cardByBack = false;
  const held = new Set(); // the play keys that are down

  // ---- what can be reached ----
  const shown = e => {
    if (!e || !e.isConnected) return false;
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.right < 4 || r.bottom < 4 || r.left > innerWidth - 4 || r.top > innerHeight - 4) return false;
    if (getComputedStyle(e).visibility === 'hidden') return false;
    for (let p = e; p && p !== document.body; p = p.parentElement) if (+getComputedStyle(p).opacity < .05) return false;
    return true;
  };
  const LEAF = 'button, .k81, .pk81, .pack81, .chk, #door, #speed, #diskPanel, #microdrive, .paperwrap81, #tapeBlocks li, .tv span[data-tip]';
  const leaves = root => [...root.querySelectorAll(LEAF)].filter(e => !e.disabled && shown(e));
  // the things on the desk: [selector, what OK does, name]. keys: its own keys only (the picture inside the television is a thing by itself)
  const THINGS = [
    ['#shelfTop, .shelf81', 'in', 'The shelf: other computers'],
    ['#crt, .slot81', 'play', 'Play'],
    ['#tv', 'keys', 'The television\'s buttons'], ['.chk', 'press', 'Next channel'],
    ['.kbd, #keysPlus, #keysPlus2, .zx81, .zx80m', 'in', 'The keyboard'],
    ['#rack, .rackwrap81', 'in', 'The rack'], ['#deck, .rec81', 'in', 'The recorder'], ['.remote48', 'in', 'The remote'],
    ['.multiface', 'in', 'Multiface: freeze'], ['#manualBook, .manual81, .manual80', 'press', 'The manual'],
    ['#joystick', 'press', ''], ['.printer81', 'press', 'ZX Printer'], ['.pack81', 'press', ''], ['#microdrive', 'press', ''], ['#diskPanel', 'press', ''],
    ['#btnReset', 'press', ''], ['.glass48, .zoom81', 'press', ''], ['.dskback', 'press', 'Put back'],
  ];
  function things() {
    const list = [];
    for (const [sel, act, name] of THINGS) for (const el of document.querySelectorAll(sel)) {
      if (el.closest('#manual, #timeline') || el.parentElement.closest(sel)) continue; // not twice, when one is inside the other
      if (act === 'keys') {
        const keys = leaves(el).filter(k => !k.closest('#crt'));
        if (keys.length) list.push({ el: keys[0], keys, act: 'in', name });
      } else if (shown(el)) {
        const keys = act === 'in' ? leaves(el) : null;
        if (act === 'in' && !keys.length) continue;
        list.push(keys && keys.length === 1 ? { el, target: keys[0], act: 'press', name } : { el, keys, act, name });
      }
    }
    return list;
  }
  const boxOf = t => {
    if (!t.keys || t.el !== t.keys[0]) return t.el.getBoundingClientRect();
    const b = t.keys.map(k => k.getBoundingClientRect()), l = Math.min(...b.map(r => r.left)), y = Math.min(...b.map(r => r.top));
    return new DOMRect(l, y, Math.max(...b.map(r => r.right)) - l, Math.max(...b.map(r => r.bottom)) - y);
  };
  // where the ring can go now
  function targets() {
    if (card && !card.hidden) return [...card.querySelectorAll('button')].map(el => ({ el, act: 'press' }));
    const book = document.getElementById('manual');
    if (book.open) return [...book.querySelectorAll('button')].filter(shown).map(el => ({ el, act: 'press' }));
    const all = things();
    if (inside) {
      const t = all.find(x => x.act === 'in' && x.name === inside);
      if (t) return t.keys.map(el => ({ el, act: 'press' }));
      inside = null;
    }
    return all;
  }
  const same = (a, b) => a && b && a.el === b.el;
  function current() {
    const list = targets();
    let t = list.find(x => same(x, cur));
    if (!t) { // it is gone (another desk, a menu closed): the picture, or the first
      t = list.find(x => x.el === cur) || list.find(x => x.act === 'play') || list[0];
      cur = t || null;
    }
    return t;
  }
  // the nearest thing that way: how far it is, and more for being off to the side
  function step(dir) {
    const from = current(); if (!from) return;
    const a = boxOf(from), ax = a.left + a.width / 2, ay = a.top + a.height / 2, across = dir === 'LEFT' || dir === 'RIGHT', sign = dir === 'RIGHT' || dir === 'DOWN' ? 1 : -1;
    let best = null, bd = Infinity;
    for (const t of targets()) {
      if (same(t, from)) continue;
      const b = boxOf(t), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay, ahead = (across ? dx : dy) * sign;
      if (ahead <= 3) continue;
      const gap = across ? Math.max(0, sign > 0 ? b.left - a.right : a.left - b.right) : Math.max(0, sign > 0 ? b.top - a.bottom : a.top - b.bottom);
      const off = across ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
      const d = gap + ahead * .25 + off * 3 + Math.abs(across ? dy : dx) * .3;
      if (d < bd) { bd = d; best = t; }
    }
    if (best) cur = best;
  }

  // ---- the ring and its label ----
  function draw() {
    if (!ring) return;
    const menuUp = typeof screenMenu !== 'undefined' && screenMenu && !typing, book = document.getElementById('manual');
    const cardUp = card && !card.hidden, hide = !active || (!cardUp && (playing || menuUp || !Timeline.el.hidden || (book.open && !bookRing)));
    ring.hidden = tag.hidden = !!hide;
    if (!hide) {
      const t = current();
      if (!t) { ring.hidden = tag.hidden = true; } else {
        const host = book.open ? book : document.body; // an open <dialog> is above everything else on the page
        if (ring.parentNode !== host) host.append(ring, tag);
        const r = boxOf(t), o = ring.offsetParent && host === book ? book.getBoundingClientRect() : { left: 0, top: 0 };
        const fixedInBook = host === book && getComputedStyle(book).transform !== 'none', ox = fixedInBook ? o.left : 0, oy = fixedInBook ? o.top : 0;
        const l = Math.max(4, r.left - 5), y = Math.max(4, r.top - 5), w = Math.min(innerWidth - 4, r.right + 5) - l, h = Math.min(innerHeight - 4, r.bottom + 5) - y;
        ring.style.cssText = `left:${l - ox}px;top:${y - oy}px;width:${w}px;height:${h}px`;
        const label = (t.name || (t.target || t.el).dataset.tip || t.el.dataset.k || t.el.getAttribute('aria-label') || '').replace(/\s*\((F\d+|Pause|Home|End)[^)]*\)/, '').replace(/Click(ing)?:/, 'OK:').replace(/\bclick\b/g, 'OK');
        tag.hidden = !label || cardUp || !!t.el.closest('#manual, .kbd, .keysplus, .keysplus2, .mach');
        if (!tag.hidden) {
          tag.textContent = label;
          const tw = tag.offsetWidth, th = tag.offsetHeight, below = y + h + 6 + th < innerHeight - 6;
          tag.style.left = Math.max(8, Math.min(innerWidth - tw - 8, l + w / 2 - tw / 2)) - ox + 'px';
          tag.style.top = (below ? y + h + 6 : y - th - 6 > 6 ? y - th - 6 : y + h - th - 10) - oy + 'px';
        }
      }
    }
  }
  let loop = 0;
  const run = () => { loop = 0; draw(); if (active) loop = setTimeout(() => requestAnimationFrame(run), 60); }; // things move (up close, a new desk): follow them
  const wake = () => { active = true; if (!loop) run(); };

  // ---- pressing things ----
  const isKey = el => !!el.closest('.kbd, .keysplus, .keysplus2, .mach');
  // a key of the computer or a button that works by pointer: press and let go, as a mouse would
  function pointer(el, type) {
    const r = el.getBoundingClientRect(), opts = { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'mouse', button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    el.setPointerCapture = () => {}; // there is no real pointer to capture
    el.dispatchEvent(new PointerEvent(type, opts));
    delete el.setPointerCapture;
  }
  function press(t) {
    const el = t.target || t.el;
    if (el.classList.contains('printer81')) { const p = el.querySelector('.paperwrap81'); if (p && !p.hidden) { p.click(); return; } }
    if (el.click) el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  }
  const glass = () => [...document.querySelectorAll('.glass48, .zoom81')].find(shown);
  const isZoomed = () => document.body.classList.contains('d48z') || document.getElementById('desk81').classList.contains('zoomed') && on81();
  function play(go) {
    if (go === playing) return;
    letGo();
    playing = go;
    if (go) {
      inside = null; typing = false; startAudio();
      zoomedByPlay = !isZoomed();
      if (zoomedByPlay && glass()) glass().click();
      status(settings.joy && !on81() ? 'ARROWS + OK: JOYSTICK. BACK: DESK' : 'ARROWS: CURSOR KEYS. OK: ENTER. BACK: DESK');
      if (byKeyboard) { byKeyboard = active = false; playing = false; } // a keyboard plays by itself
    } else {
      if (zoomedByPlay && isZoomed() && glass()) glass().click();
      cur = things().find(t => t.act === 'play') || null;
    }
  }
  const CODE = { UP: 'ArrowUp', DOWN: 'ArrowDown', LEFT: 'ArrowLeft', RIGHT: 'ArrowRight', OK: 'Enter' };
  const fake = (code, repeat) => ({ code, key: code, repeat: !!repeat, altKey: false, ctrlKey: false, shiftKey: false, target: document.body, preventDefault() {} });
  function playKey(k, down, repeat) {
    const code = k === 'OK' && settings.joy && !on81() ? 'AltLeft' : CODE[k];
    if (down) held.add(code); else held.delete(code);
    onKey(fake(code, repeat), down);
  }
  function letGo() { for (const code of held) onKey(fake(code), false); held.clear(); if (okDown && okDown.key) pointer(okDown.key, 'pointerup'); okDown = null; clearTimeout(okTimer); }

  // ---- the menu ----
  const ENTRIES = [ // [name, action, label that changes, shown when, the menu stays open]
    ['Play', () => play(true)],
    ['Find a game', () => { openCatalogue(); }],
    ['Open a file', () => openFile()],
    ['Joystick', () => nextJoy(), () => 'Joystick: ' + (settings.joy ? JOY_NAMES[settings.joy].toLowerCase() : 'unplugged'), () => !on81(), true],
    ['Tape: play / stop', () => SHORTCUTS.F6[1](), null, () => !on81()],
    ['Type on the computer', () => { inside = 'The keyboard'; cur = null; }],
    ['Manual', () => { bookRing = false; document.getElementById('manualBook').click(); }],
    ['Reset the computer', () => { reset(); status('Reset'); }],
    ['Change computer', () => Timeline.open()],
    ['About this television', () => info(), null, null, true],
    ['Leave Zeddesk', () => { location.href = 'zeddesk:leave'; }, null, () => app],
  ];
  const HELP = '<h3>Remote</h3><p><b>Arrows</b> move the ring</p><p><b>OK</b> press, or go in</p><p><b>OK held</b> this menu</p><p><b>BACK</b> out, one step</p>'
    + '<h3>Keyboard</h3><p><b>Ctrl + Enter</b> the ring</p><p><b>F1</b> manual &nbsp;<b>F2</b> catalogue</p><p><b>F3</b> open a file &nbsp;<b>F6</b> tape</p><p><b>F8</b> reset &nbsp;<b>F12</b> computers</p><p><b>Esc</b> BREAK</p>';
  function menu(open, back) {
    if (!open) { card.hidden = true; cardByBack = false; return; }
    letGo(); if (playing) play(false);
    cardByBack = !!back;
    card.innerHTML = '<div class="tvlist"></div><div class="tvhelp"></div>';
    const list = card.querySelector('.tvlist');
    for (const [name, act, label, when, stay] of ENTRIES) {
      if (when && !when()) continue;
      const b = document.createElement('button');
      b.textContent = label ? label() : name;
      b.onclick = () => { if (stay) { act(); if (label) b.textContent = label(); } else { menu(false); act(); } };
      list.append(b);
    }
    card.querySelector('.tvhelp').innerHTML = (back && app ? '<p class="tvbye">Press BACK again to leave Zeddesk</p>' : '') + HELP;
    card.hidden = false;
    cur = { el: list.firstChild };
  }
  // what this television gives the page: for the owner to read out (or photograph) when something looks wrong
  function info() {
    const box = card.querySelector('.tvhelp'), v = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || '?', an = (navigator.userAgent.match(/Android [\d.]+; ([^;)]*)/) || [])[0] || 'no Android';
    const show = fps => {
      box.innerHTML = '<h3>This television</h3>';
      for (const [name, value] of [['Page', innerWidth + ' x ' + innerHeight], ['Screen', screen.width + ' x ' + screen.height], ['Dots per pixel', devicePixelRatio], ['WebView', v], ['System', an], ['Pictures a second', fps], ['Last key', lastKey]]) {
        const p = document.createElement('p'), b = document.createElement('b');
        b.textContent = name + ' '; p.append(b, String(value)); box.append(p);
      }
    };
    show('...');
    let n = 0; const t0 = performance.now(), count = t => { n++; if (t - t0 < 1000) requestAnimationFrame(count); else if (!card.hidden && box.isConnected) show(Math.round(n * 1000 / (t - t0))); };
    requestAnimationFrame(count);
  }

  // ---- the remote's keys: UP DOWN LEFT RIGHT OK MENU ----
  function key(k, down, repeat, from) {
    if (from) lastKey = from;
    if (!ring) return;
    const was = active;
    if (down) wake();
    if (k === 'MENU') { if (down && !repeat) menu(card.hidden); draw(); return; }
    const cardUp = !card.hidden, book = document.getElementById('manual');
    if (!cardUp && !Timeline.el.hidden) { if (down) dispatchEvent(new KeyboardEvent('keydown', { code: CODE[k], key: CODE[k], bubbles: true, cancelable: true })); draw(); return; }
    if (!cardUp && playing && !(typeof screenMenu !== 'undefined' && screenMenu)) { playKey(k, down, repeat); return; }
    if (!cardUp && !book.open && screenMenu && !typing) { // the catalogue, the Multiface menu...
      if (!down) return;
      if (k === 'OK') {
        if (repeat) return;
        if (screenMenu === catalogue && catalogue.mode === 'search' && !catalogue.busy && !catalogue.query) { typing = true; inside = 'The keyboard'; cur = null; status('OK: TYPE. ENTER: SEARCH. BACK: LIST'); } // words to look for: with the computer's own keys
        else menuKey('ENTER');
      } else menuKey(k);
      draw(); return;
    }
    if (typing && !screenMenu) { typing = false; inside = null; cur = null; }
    if (!was && down && k !== 'OK') { draw(); return; } // the first press only shows where the ring is
    if (!cardUp && book.open && !bookRing) {
      if (!down) return;
      if (k === 'LEFT' || k === 'RIGHT') showPage(pageNo + (k === 'LEFT' ? -1 : 1) * spreadSize());
      else if (!repeat) { bookRing = true; cur = null; }
      draw(); return;
    }
    if (k !== 'OK') { if (down) step(k); draw(); return; }
    // OK: a key of the computer is held as long as OK is; anything else acts when OK is let go, and held down it is the menu
    if (down) {
      if (repeat || okDown) return;
      const t = current(); if (!t) return;
      if (!cardUp && isKey(t.el) && t.act === 'press' && inside) { okDown = { key: t.el }; pointer(t.el, 'pointerdown'); return; }
      okDown = { t };
      if (!cardUp) okTimer = setTimeout(() => { okDown = null; menu(true); draw(); }, LONG);
      return;
    }
    clearTimeout(okTimer);
    const d = okDown; okDown = null;
    if (!d) return;
    if (d.key) {
      pointer(d.key, 'pointerup');
      if (typing && d.key.dataset.k === 'ENTER' || typing && /ENTER/.test(d.key.textContent)) { typing = false; inside = null; cur = null; }
    } else if (d.t.act === 'play') play(true);
    else if (d.t.act === 'in') { inside = d.t.name; cur = null; }
    else { press(d.t); if (book.open && !cardUp && !d.t.el.closest('#manual')) bookRing = false; }
    draw();
  }
  // BACK, one step at a time; false = nothing is left to close: the app may go. Also called for Esc while a keyboard moves the ring
  function back() {
    if (!ring) return false;
    if (!Timeline.el.hidden && Timeline.el.classList.contains('opening')) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', cancelable: true })); return true; }
    if (!card.hidden) { if (cardByBack) return false; menu(false); cur = null; draw(); return true; }
    if (document.fullscreenElement) { document.exitFullscreen(); return true; }
    const book = document.getElementById('manual');
    if (book.open) { if (bookRing) { bookRing = false; draw(); } else book.close(); return true; }
    if (screenMenu) { if (typing) { typing = false; inside = null; cur = null; } else menuKey('BREAK'); draw(); return true; }
    if (!Timeline.el.hidden) { let seen = false; try { seen = !!localStorage.getItem('zxTimelineSeen'); } catch (e) { /* no storage */ } if (seen) Timeline.close(); return seen; }
    if (playing) { play(false); draw(); return true; }
    if (inside) { const name = inside; letGo(); inside = null; cur = things().find(t => t.name === name) || null; draw(); return true; }
    if (byKeyboard) { byKeyboard = active = false; draw(); return true; }
    if (isZoomed() && glass()) { glass().click(); return true; }
    wake(); menu(true, true); draw();
    return true;
  }

  // a keyboard moves the ring too: Ctrl + Enter (or its Menu key) starts and stops it
  const NAMES = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'OK', NumpadEnter: 'OK' };
  function keyboard(e) {
    if (!e.isTrusted || (e.target.tagName === 'INPUT' && e.code !== 'Escape')) return;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }, down = e.type === 'keydown';
    if (e.code === 'ContextMenu' || (e.ctrlKey && NAMES[e.code] === 'OK')) {
      stop();
      if (down && !e.repeat) { if (byKeyboard) { byKeyboard = active = false; menu(false); inside = null; } else { byKeyboard = true; wake(); } draw(); }
      return;
    }
    if (!byKeyboard && param !== 'remote' && card.hidden) return; // an open menu takes any keyboard's arrows
    if (NAMES[e.code]) { stop(); key(NAMES[e.code], down, e.repeat, 'keyboard ' + e.code); }
    else if (e.code === 'Escape') { stop(); if (down && !e.repeat) { if (!back() && !app) menu(false); draw(); } }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('tv');
    const make = c => { const d = document.createElement('div'); d.className = c; d.hidden = true; document.body.append(d); return d; };
    ring = make('tvring'); tag = make('tvtag'); card = make('tvmenu');
    addEventListener('blur', letGo);
    if (app) { // a line in Android's log whenever something changes (apps/tv/smoke.sh reads it)
      let was = '';
      setInterval(() => {
        const now = `ZDTV opening=${!Timeline.el.hidden} active=${active} playing=${playing} card=${!card.hidden} page=${innerWidth}x${innerHeight}@${devicePixelRatio} webview=${(navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1]}`;
        if (now !== was) console.log(was = now);
      }, 500);
    }
  });
  addEventListener('keydown', keyboard, true); addEventListener('keyup', keyboard, true);
  window.zdRemote = key;
  // for test/tv-test.js: put the ring on a key; and which things the arrows cannot reach from the television's picture
  const go = k => { cur = targets().find(t => t.el.dataset.k === k || t.el.textContent.trim().startsWith(k) || keyName(t.el) === k) || cur; };
  const keyName = el => (el.getAttribute('aria-label') || '').toUpperCase();
  function reach() {
    const all = things(), seen = [all.find(t => t.act === 'play')], name = t => t.name || t.el.id || String(t.el.className);
    for (let i = 0; i < seen.length; i++) for (const d of ['UP', 'DOWN', 'LEFT', 'RIGHT']) { cur = seen[i]; step(d); if (!seen.some(s => same(s, cur))) seen.push(cur); }
    cur = seen[0];
    return { all: all.map(name), missing: all.filter(t => !seen.some(s => same(s, t))).map(name) };
  }
  return { on: true, back, key, go, reach, state: () => ({ active, playing, typing, inside, cur: cur && cur.el, card: card && !card.hidden }) };
})();
