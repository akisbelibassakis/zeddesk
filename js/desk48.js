// The ZX Spectrum 48K's desk: the room (index.html) laid out in pixels by this script, everything to the real scale of
// life on a PC (TV 380 mm, the 48K 233 mm, rack 110, manual 150, Datacorder 157, ZX Printer 160, Multiface One 98, joystick
// about 108), with the 48K under the television. The other Spectrums keep the room's own CSS grid (css/room.css).
// Phones: the gadgets are in rows, bigger than life (upright: the television over the gadgets over the keyboard; sideways:
// the television at the left, the 48K at the right with the gadgets above it).
'use strict';

const Desk48 = (() => {
  const room = document.querySelector('.room');
  const $ = s => room.querySelector(s);
  let spec = $('#spectrum48');
  const tv = $('.tv'), desk = $('.desk'), mf = $('.multiface'), man = $('#manualBook'), rack = $('#rack'),
    joy = $('#joystick'), rec = $('.recwrap');
  // the ZX Printer: its own drawing, ids made unique (the ZX81 desk has the same drawing)
  const prn = document.createElement('div');
  prn.className = 'printer81 p48'; prn.dataset.tip = 'ZX Printer';
  prn.innerHTML = Art81.printerSvg([]).replace('<svg', '<svg preserveAspectRatio="none"').replace(/id="(\w+)"/g, 'id="$1-p48"').replace(/url\(#(\w+)\)/g, 'url(#$1-p48)');
  room.appendChild(prn);
  const printer = Printer.attach(prn);
  // the remote of the +2's set: its keys work the television (power, channels 1-6, volume, full screen)
  const remote = document.createElement('div');
  remote.className = 'remote48'; remote.dataset.tip = 'Spectrovision remote';
  remote.innerHTML = '<span class="rled"></span><button class="rpow" data-r="pow">POWER</button><div class="rgrid">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-r="${n}">${n}</button>`).join('') + '</div><div class="rvol"><button data-r="vd">VOL -</button><button data-r="vu">VOL +</button></div><button class="rpow" style="background:linear-gradient(#4a4c50,#2b2c2f)" data-r="full">FULL</button><span class="rbrand">SPECTROVISION</span>';
  room.appendChild(remote);
  remote.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = b.dataset.r, led = remote.querySelector('.rled');
    led.classList.add('lit'); setTimeout(() => led.classList.remove('lit'), 150);
    if (r === 'pow') document.getElementById('btnPower').click();
    else if (r === 'vu') tvVolume(0.1); else if (r === 'vd') tvVolume(-0.1);
    else if (r === 'full') document.getElementById('btnZoom').click();
    else { const c = document.querySelector('.chan[data-ch="' + r + '"]'); if (c) c.click(); }
  };
  // kind: the 48K (233 mm wide), the Spectrum+ (318 mm) or the 48K on the Interface 1 with its Microdrive beside it ('if1': the
  // whole group, desk, is laid out as one thing; gf = its width in widths of the computer)
  // p2: the +2 or the +3 (one wide case, 439 and 440 mm; the +2 with its Datacorder inside, the +3 with its disk drive), each with its own
  // screen: the +2 a 21-inch set with a remote, the +3 a 14-inch monitor (css/tvs.css); neither has the ZX Printer
  let on = false, plus = false, is128 = false, if1 = false, p2 = false, p3 = false, gf = 1;   // plus: the Spectrum+ or the 128K (they share one case, the 128K a little wider)

  // ---- each thing is made a width in pixels; its height comes from its own drawing ----
  const SZ = {
    tv: w => { tv.style.setProperty('--W', w + 'px'); tv.style.setProperty('--tvw', w + 'px'); },
    // the computer's own width (the 48K is 11.3 key pitches wide, the Spectrum+ 17 of its own, q), and the whole group's
    specCase: w => {
      if (p2) desk.style.setProperty('--q', w / (p3 ? 23.2 : 23.3) + 'px');
      else if (plus) desk.style.setProperty('--q', w / (is128 ? 18.25 : 17) + 'px');
      else { const p = w / 11.3; desk.style.setProperty('--p', p + 'px'); desk.style.setProperty('--P', p + 'px'); desk.style.setProperty('--q', p * 7.06 / 7.3 + 'px'); }
    },
    spec: w => SZ.specCase(w / gf),
    rack: w => rack.style.setProperty('--P', w / 2.6 + 'px'),
    man: w => man.style.setProperty('--mh', w / .706 + 'px'),
    rec: w => { rec.style.fontSize = w / (rec.classList.contains('turned') ? 509 : 330) + 'px'; },
    mf: w => { mf.style.fontSize = w / 124 + 'px'; },
    joy: w => { joy.style.fontSize = w / 130 + 'px'; },
    prn: w => { prn.style.width = w + 'px'; },
    rem: w => { remote.style.fontSize = w / 11.5 + 'px'; },
    glass: () => {},
  };
  const EL = { tv, spec, rack, man, rec, mf, joy, prn, rem: remote };
  const ratio = (k, w = 1000) => { SZ[k](w); return EL[k].offsetHeight / w; }; // height / width, at a width (small things have paddings in pixels)
  const put = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
  // the case (desk) of the 48K has the reset button at its left: place the desk so that the computer itself is at x, y
  const putSpec = (x, y) => put(desk, x - spec.offsetLeft, y - spec.offsetTop);      // the computer itself at x, y
  const putGroup = (x, y) => if1 ? put(desk, x, y) : putSpec(x, y);                // the computer with what stands beside it
  const shown = k => getComputedStyle(EL[k]).display !== 'none';

  // ---- the magnifying glass: lies on the desk; a click brings the television and the 48K up close ----
  const glass = document.createElement('button');
  glass.className = 'glass48';
  glass.innerHTML = `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="mgl48" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#cfe3ef" stop-opacity=".35"/><stop offset="1" stop-color="#8fb0c4" stop-opacity=".45"/></radialGradient></defs>
    <g filter="drop-shadow(3px 6px 5px rgba(0,0,0,.6))"><rect x="70" y="66" width="16" height="52" rx="6" fill="#1b1b1d" transform="rotate(-45 78 92)"/><circle cx="48" cy="48" r="38" fill="url(#mgl48)" stroke="#2a2a2c" stroke-width="8"/><circle cx="48" cy="48" r="34" fill="none" stroke="#9a9a9f" stroke-width="1.5"/><path d="M28 34 Q36 22 50 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g></svg>`;
  room.appendChild(glass);
  EL.glass = glass; SZ.glass = w => { glass.style.width = glass.style.height = w + 'px'; };
  const ratioOf = (k, w) => k === 'glass' ? 1 : ratio(k, w);

  const MM = { tv: 380, spec: 233, rack: 110, man: 150, rec: 120, mf: 98, joy: 129, prn: 184, rem: 62 }; // joy: its box; prn: the drawing (the case is 160)
  const PRN_CASE_L = 12, PRN_CASE_W = 160, PRN_FOOT = 18 / 234;   // the case in the printer's drawing (mm), and the drawing's part below the case
  let zoomed = false, animT = 0, curModel = '48';

  // PC: all to one scale; the 48K under the television, the rack at the top left over the manual at the bottom left, the
  // Datacorder at the top right with the Multiface One under it, and beside the 48K the ZX Printer then the joystick
  function pc(W, H, T) {
    const R = {}; for (const k of Object.keys(MM)) R[k] = ratio(k);
    if (shown('rec') && shown('prn') && !p2 && !p3 && !if1) return pcL(W, H, T, R);
    const G = 8, GL = 16, GR = 16, COLL = 150, h = H - T;
    const tvh = MM.tv * R.tv, sh = MM.spec * R.spec, left = COLL + GL + Math.max(MM.tv, MM.spec) / 2, right = Math.max(MM.tv / 2 + GR + (shown('rec') ? MM.rec : MM.mf), MM.spec / 2 + G + (shown('prn') ? PRN_CASE_W + G : 0) + MM.joy - 6);
    const s = Math.min((W - 24) / (left + right), (h - 16) / (tvh + G + sh), (h - 16) / ((MM.rack * R.rack) + 10 + (MM.man * R.man)), 3.1);
    const cx = (W - (left + right) * s) / 2 + left * s;
    const top = T + Math.max(8, (h - (tvh + G + sh) * s) / 2), by = top + (tvh + G) * s, sb = by + sh * s;
    for (const k of Object.keys(MM)) SZ[k](MM[k] * s);
    put(tv, cx - MM.tv * s / 2, top);
    putGroup(cx - MM.spec * s / 2, by);
    const x0 = cx - left * s;
    put(rack, x0 + (COLL - MM.rack) / 2 * s, top);
    put(man, x0 + (COLL - MM.man) / 2 * s, sb - man.offsetHeight);   // on the line of the computer's bottom, as the printer and the joystick
    const rx = cx + (MM.tv / 2 + GR) * s;
    if (shown('rec')) put(rec, rx, top);
    // the Multiface halfway between the Datacorder and the joystick (the printer and the joystick stand on the computer's line)
    const mfY = shown('rec') ? Math.max(top + rec.offsetHeight + 8 * s, (top + rec.offsetHeight + sb - joy.offsetHeight - mf.offsetHeight) / 2) : top;
    put(mf, rx, mfY);
    if (shown('rem')) put(remote, rx, mfY + mf.offsetHeight + 12 * s);   // the +2's remote under the Multiface
    const px = cx + (MM.spec / 2 + G) * s;
    if (shown('prn')) put(prn, px - PRN_CASE_L * s, sb - prn.offsetHeight * (1 - PRN_FOOT));
    put(joy, px + (shown('prn') ? (PRN_CASE_W + G) * s : 0), sb - joy.offsetHeight);
    // the glass lies left of the computer, in the gap before the manual (the Spectrum+ is wider, the gap smaller)
    const gap = (cx - MM.spec / 2 * s) - (x0 + COLL * s) - 24, gs = Math.max(44, Math.min(170, 58 * s, gap));
    if ((shown('rec') || p2) && gap >= 70) { SZ.glass(gs); put(glass, cx - MM.spec / 2 * s - gs - 12, sb - gs); }
    else if (shown('rec') || p2) {   // a wide computer leaves no room beside it: the glass lies to the right of the Multiface, else in the left column
      const g3 = Math.max(44, Math.min(120, 40 * s)), gx = rx + mf.offsetWidth + 14 * s;
      if (gx + g3 <= W - 8) { SZ.glass(g3); put(glass, gx, mfY + (mf.offsetHeight - g3) / 2); }
      else { const y0 = top + rack.offsetHeight + 10, y1 = sb - man.offsetHeight - 10, g4 = Math.max(44, Math.min(120, 40 * s, y1 - y0)); SZ.glass(g4); put(glass, x0 + (COLL * s - g4) / 2, y0 + (y1 - y0 - g4) / 2); }
    } else { const g2 = Math.min(170, 58 * s); SZ.glass(g2); put(glass, rx + 12, top + mf.offsetHeight + 24 * s); }   // no Datacorder: under the Multiface
  }

  // The roomier PC arrangement (48K, Spectrum+, 128K): only the Datacorder and the rack may turn; the Multiface, printer, joystick, manual stay flat.
  // Left of the television: the Datacorder (upright) over the Multiface over the printer, which stands against the computer's left side.
  // Right: the manual beside the television, the magnifying glass under it, the joystick on the computer's right, the rack beyond the joystick.
  function pcL(W, H, T, R) {
    const G = 10, h = H - T, K = MM.spec, tvh = MM.tv * R.tv, sh = K * R.spec;
    const left = Math.max(MM.tv / 2 + G + MM.rec, K / 2 + G + PRN_CASE_W) + 4, right = Math.max(MM.tv / 2 + G + MM.man, K / 2 + G + MM.joy + G + MM.rack) + 4;
    const s = Math.min((W - 24) / (left + right), (h - 16) / (tvh + 8 + sh), 3.6);
    const cx = (W - (left + right) * s) / 2 + left * s;
    const top = T + Math.max(8, (h - (tvh + 8 + sh) * s) / 2), by = top + (tvh + 8) * s, sb = by + sh * s;
    for (const k of Object.keys(MM)) SZ[k](MM[k] * s);
    put(tv, cx - MM.tv * s / 2, top);
    putGroup(cx - K * s / 2, by);
    put(rec, cx - (MM.tv / 2 + G + MM.rec) * s, top);
    const px = cx - (K / 2 + G + PRN_CASE_W) * s;
    put(prn, px - PRN_CASE_L * s, sb - prn.offsetHeight * (1 - PRN_FOOT));
    const mfTop = top + rec.offsetHeight + (G + 12) * s, mfBot = sb - prn.offsetHeight * (1 - PRN_FOOT) + (PRN_CASE_L ? 0 : 0) - 87 * s - G * s;
    put(mf, cx - (MM.tv / 2 + G + MM.mf) * s, Math.max(mfTop, Math.min(mfBot - mf.offsetHeight, (mfTop + mfBot - mf.offsetHeight) / 2)));
    put(man, cx + (MM.tv / 2 + G) * s, top);
    put(joy, cx + (K / 2 + G) * s, sb - joy.offsetHeight);
    put(rack, cx + (K / 2 + G + MM.joy + G) * s, sb - rack.offsetHeight);
    // the magnifying glass under the manual, never nearer to the joystick than the gap
    const gy = top + man.offsetHeight + 8 * s, gs = Math.max(40, Math.min(56 * s, 170, sb - joy.offsetHeight - 10 * s - gy));
    SZ.glass(gs); put(glass, cx + (MM.tv / 2 + G) * s, gy);
  }
  // rows of things of one height: each is as wide as its own drawing makes it at that height
  const ROWS1 = ['man', 'rack', 'rec'], ROWS2 = ['prn', 'mf', 'joy', 'rem', 'glass'], GAP = 6;
  let ROW1 = ROWS1, ROW2 = ROWS2;      // without the Datacorder when it is not on the desk (the Microdrive machine has none)
  const rowF = (items, R) => items.reduce((a, k) => a + 1 / R[k], 0);
  // each thing is made the width at which its own height is h (small things have paddings in pixels, so a few tries), then
  // the row is centred in w; if it comes out too wide, h is made smaller
  function fitItem(k, h, R) {
    let w = h / R[k];
    for (let i = 0; i < 4; i++) { SZ[k](w); w *= h / (EL[k].offsetHeight || h); }
    SZ[k](w);
    return w;
  }
  function placeRow(items, R, x, y, h, w) {
    let ws;
    for (let t = 0; t < 4; t++) {
      ws = items.map(k => fitItem(k, h, R));
      const tot = ws.reduce((a, b) => a + b, 0) + GAP * (items.length - 1);
      if (tot <= w + .5) { x += (w - tot) / 2; break; }
      h *= w / tot;
    }
    items.forEach((k, i) => { put(EL[k], x, y + (h - EL[k].offsetHeight) / 2); x += ws[i] + GAP; });
  }
  const allR = () => { ROW1 = ROWS1.filter(shown); ROW2 = ROWS2.filter(shown); const R = {}; for (const k of [...ROW1, ...ROW2, 'tv', 'spec']) R[k] = ratioOf(k); return R; };
  // the gadgets' heights depend a little on their widths (paddings in pixels): measure each again at about the width it gets
  function refine(R, w1, w2) {
    for (let i = 0; i < 2; i++) {
      const h1 = (w1 - GAP * (ROW1.length - 1)) / rowF(ROW1, R), h2 = (w2 - GAP * (ROW2.length - 1)) / rowF(ROW2, R);
      for (const k of ROW1) R[k] = ratioOf(k, h1 / R[k]);
      for (const k of ROW2) R[k] = ratioOf(k, h2 / R[k]);
    }
    return R;
  }

  // phone, upright: the television over two rows of gadgets over the keyboard, all across the width
  function port(W, H, T) {
    const tw0 = W - 8, h = H - T, R = refine(allR(), tw0, tw0);
    const tvh0 = tw0 * R.tv, mh0 = tw0 * R.spec, h10 = (tw0 - 2 * GAP) / rowF(ROW1, R), h20 = (tw0 - 3 * GAP) / rowF(ROW2, R);
    const btn0 = ROW2.includes('mf') ? 12 * (h20 / R.mf) / 124 + 3 : 0;   // the Multiface's red button stands above its case: keep room for it
    const f = Math.min(1, (h - 8 - 3 * GAP - btn0) / (tvh0 + mh0 + h10 + h20)), tw = tw0 * f, x0 = (W - tw) / 2;
    const tvh = tw * R.tv, mh = tw * R.spec, h1 = h10 * f, h2 = h20 * f;
    SZ.tv(tw); SZ.spec(tw);
    put(tv, x0, T + 4);
    putGroup(x0, T + h - 4 - mh);
    const btn = ROW2.includes('mf') ? 12 * (h2 / R.mf) / 124 + 3 : 0;
    const y0 = T + 4 + tvh, gap = T + h - 4 - mh - y0, ry = y0 + (gap - h1 - h2 - GAP - btn) / 2;
    placeRow(ROW1, R, x0, ry, h1, tw);
    placeRow(ROW2, R, x0, ry + h1 + GAP + btn, h2, tw);
  }
  // the things split into two rows of one height each, as tall as they can be: every way of dividing them is tried (the
  // order within a row stays the one of the list); the printer, the Multiface and the joystick come out bigger than
  // when each kind had a row of its own
  function bestRows(items, R, w, room) {
    let best = null;
    for (let m = 1; m < (1 << items.length); m++) {   // m with every bit set = all in one row (the best when the room is a low strip)
      const a = items.filter((_, i) => m >> i & 1), b = items.filter((_, i) => !(m >> i & 1)), one = !b.length;
      const ha = (w - GAP * (a.length - 1)) / rowF(a, R), hb = one ? Infinity : (w - GAP * (b.length - 1)) / rowF(b, R), h = Math.min(ha, hb, one ? room : (room - GAP) / 2), slack = one ? 0 : Math.abs(ha - hb);
      if (!best || h > best.h + .5 || (Math.abs(h - best.h) <= .5 && slack < best.slack)) best = { a, b, h, slack };
    }
    return best;
  }
  // phone, sideways: the television big at the left, the 48K at the right, the gadgets in two rows above the 48K
  function land(W, H, T) {
    const R = allR(), h = H - T, all = [...ROW1, ...ROW2];
    const tw = Math.min((h - 8) / R.tv, W * .64 - 20), mw = Math.min(W - tw - 16, Math.max(W * (p3 ? .56 : p2 ? .47 : plus ? .44 : .36), 280));
    SZ.tv(tw); SZ.spec(mw);
    // the column right of the television: the rows of gadgets use all of its width; in a low window the tape rack, a tall thin thing,
    // stands by itself in the free strip left of the computer, as tall as the computer, where a finger can reach it
    const gx = tw + 10, gw = W - 4 - gx, mh = mw * R.spec, tvh = tw * R.tv, x0 = W - mw - 4, room0 = h - 8 - mh - GAP;
    const lw = x0 - gx - GAP, strip = all.includes('rack') && lw >= 30 && room0 < 110;
    // in a very low band the Datacorder lies on its side (long and flat) instead of standing: it comes out bigger
    if (all.includes('rec') && room0 < 90) { rec.classList.add('turned'); R.rec = ratioOf('rec'); }
    const items = strip ? all.filter(k => k !== 'rack') : all;
    // the Datacorder stands upright and as tall as both rows of gadgets together, at the left of the column; the rest are in rows beside it
    const hasRec = items.includes('rec'), rest = items.filter(k => k !== 'rec');
    let room = room0, gwE = gw, recW = 0, part;
    // as tall as both rows; when the rest is one row, as tall as the whole free height (the recorder is the biggest thing up there)
    const recH = pt => pt.b.length ? 2 * pt.h + GAP : Math.max(pt.h, Math.min(room - 2, W * .2));
    for (let it = 0; it < (hasRec ? 3 : 1); it++) {
      part = bestRows(rest, R, gwE, room);
      for (let i = 0; i < 2; i++) { for (const k of rest) R[k] = ratioOf(k, part.h / R[k]); part = bestRows(rest, R, gwE, room); }   // paddings in pixels: measure again at the width each gets
      if (hasRec) { const rh = recH(part); R.rec = ratioOf('rec', rh / R.rec); recW = rh / R.rec; gwE = gw - recW - GAP; }
    }
    // the Multiface's red button stands 12 units above its case: room is kept free for it, above its row (top row) or in the gap
    // between the two rows (bottom row), so it never goes under the shelf or a neighbour and can be tapped
    const btnRoom = pt => pt.a.includes('mf') || pt.b.includes('mf') ? 12 * (pt.h / R.mf) / 124 + 3 : 0;
    let btn = btnRoom(part);
    if (btn) { part = bestRows(rest, R, gwE, room - btn); for (const k of rest) R[k] = ratioOf(k, part.h / R[k]); btn = btnRoom(part); }
    put(tv, 4, T + 4 + (h - 8 - tvh) / 2);
    putGroup(x0, T + h - 4 - mh);
    const two = part.b.length > 0, rowsH = two ? 2 * part.h + GAP : part.h;
    const y0 = T + 4 + (room - btn - rowsH) / 2 + (part.a.includes('mf') ? btn : 0);
    const gxE = hasRec ? gx + recW + GAP : gx;
    if (hasRec) { const rh = Math.min(recH(part), room - 2), wr = fitItem('rec', rh, R); put(rec, gx + (recW - wr) / 2, T + 4 + (room - rec.offsetHeight) / 2); }
    placeRow(part.a, R, gxE, y0, part.h, gwE);
    if (two) placeRow(part.b, R, gxE, y0 + part.h + GAP + (part.b.includes('mf') ? btn : 0), part.h, gwE);
    if (strip) {
      const hr = Math.min(mh, lw * R.rack), wr = fitItem('rack', hr, R);
      put(rack, gx + (lw - wr) / 2, T + h - 4 - mh + (mh - rack.offsetHeight) / 2);
    }
  }

  // phone, up close: only the television's screen in its frame (the bezel) and only the 48K's keyboard (.kbd), the rest
  // clipped away; the glass between them (upright) or above the keyboard (sideways)
  const FR = () => tv.querySelector('.bezel'), KB = () => spec.querySelector(p2 ? '.p2frame' : plus ? '.keybed' : '.kbd');
  const relRect = (el, box) => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return { l: a.left - b.left, t: a.top - b.top, r: b.right - a.right, b: b.bottom - a.bottom, w: a.width, h: a.height }; };
  let clips = null;
  function applyClips() {
    if (!clips) { tv.style.clipPath = spec.style.clipPath = ''; return; }
    const f = relRect(FR(), tv), k = relRect(KB(), spec), ins = r => `inset(${r.t}px ${r.r}px ${r.b}px ${r.l}px round 8px)`;
    tv.style.clipPath = ins(f); spec.style.clipPath = ins(k);
  }
  function phoneZoom(W, H, T, portrait) {
    const h = H - T;
    SZ.tv(1000); SZ.specCase(1000);
    const f1 = relRect(FR(), tv), k1 = relRect(KB(), spec);          // at 1000 px wide
    const fr = f1.w / f1.h, kr = k1.w / k1.h;
    let fw, fh, kw, kh, fx, fy, kx, ky, mag, mx, my;
    if (portrait) {
      fw = W - 8; fh = fw / fr; kw = 1.12 * (W - 4); kh = kw / kr; mag = Math.min(64, W * .16);
      const g = Math.max(4, (h - fh - kh) * .1), zh = h - 2 * g - fh - kh;      // the free band between the screen and the keyboard
      mag = Math.max(40, Math.min(zh * .8, W * .3));
      fx = 4; fy = T + g; kx = (W - kw) / 2; ky = T + h - g - kh; mx = W * .27 - mag / 2; my = fy + fh + (zh - mag) / 2;
    } else {
      mag = Math.min(56, h * .16);
      const room = W - 36;
      fh = h - 8; fw = fh * fr;                       // the screen takes the whole height; the keyboard gets what is left
      if (fw > room - 160) { fw = room - 160; fh = fw / fr; }
      kw = Math.min(room - fw, (h - 24 - mag) * kr); kh = kw / kr;
      const g = (W - fw - kw) / 3;
      fx = g; fy = T + (h - fh) / 2; kx = W - g - kw; ky = T + h - 4 - kh;       // the keyboard at the bottom, the free band above it
      const zh = ky - T - 8; mag = Math.max(40, Math.min(zh * .85, 110)); mx = kx + kw * .3 - mag / 2; my = T + 4 + (zh - mag) / 2;
    }
    // the television at the width that gives its frame fw, the computer at the one that gives its keyboard kw
    const tw = 1000 * fw / f1.w, sw = 1000 * kw / k1.w;
    SZ.tv(tw); SZ.specCase(sw);
    put(tv, fx - f1.l * tw / 1000, fy - f1.t * tw / 1000);
    putSpec(kx - k1.l * sw / 1000, ky - k1.t * sw / 1000);
    if (p2) { // the +2: the remote stands between the glass and the joystick in the free band (its keys work the set: power, channels, volume)
      const zone = portrait ? [W * .1, W * .9] : [kx, kx + kw], bandTop = portrait ? fy + fh : T + 4, bandBot = portrait ? ky : ky - 4, zh2 = bandBot - bandTop - 8;
      const rh = Math.max(60, Math.min(zh2 * .96, portrait ? 190 : 170)); SZ.rem(rh / 2.16);
      mag = Math.max(40, Math.min(zh2 * .7, portrait ? 100 : 86)); mx = zone[0] + (zone[1] - zone[0]) * .17 - mag / 2; my = bandTop + (zh2 - mag) / 2 + 4;
      SZ.glass(mag); put(glass, mx, my);
      put(remote, (zone[0] + zone[1]) / 2 - remote.offsetWidth / 2, bandTop + 4 + (zh2 - remote.offsetHeight) / 2);
      const jw = Math.min(mag * 1.25, (zone[1] - zone[0]) * .3); SZ.joy(jw);
      put(joy, zone[0] + (zone[1] - zone[0]) * .83 - jw / 2, my + mag / 2 - joy.offsetHeight / 2);
      clips = true;
      return;
    }
    SZ.glass(mag); put(glass, mx, my);
    // a small joystick beside the glass: a click plugs it in (and changes its kind), which shows the touch stick and FIRE
    const jw = mag * 1.25; SZ.joy(jw);
    put(joy, (portrait ? W * .73 : kx + kw * .72) - jw / 2, my + mag / 2 - joy.offsetHeight / 2);
    clips = true;
  }

  // PC, up close: the whole television with the 48K under it, to the same scale as on the desk, as big as the window allows
  // (the shelf has slid away, so the window's full height is theirs)
  function pcZoom(W, H) {
    const tvh = MM.tv * ratio('tv'), sh = MM.spec * ratio('spec'), G = 4;
    const s = Math.min((W - 40) / MM.tv, (H - 14) / (tvh + G + sh));
    SZ.tv(MM.tv * s); SZ.spec(MM.spec * s);
    const top = (H - (tvh + G + sh) * s) / 2;
    put(tv, (W - MM.tv * s) / 2, top);
    putGroup((W - MM.spec * s) / 2, top + (tvh + G) * s);
    const gs = Math.max(60, Math.min(170, 58 * s));
    SZ.glass(gs); put(glass, 18, H - gs - 14);
  }

  // dragging (js/drag.js): the things are picked up by their bodies; the computer is the thing with its reset button (and, on the
  // Microdrive desk, its Interface 1, Microdrive and ribbon: one piece)
  const drag = Drag.create({
    host: room, key: () => curModel + '|' + room.dataset.kind, top: () => shelfPx(), zoomed: () => zoomed, active: () => on, relayout: () => layout(),
    items: () => [
      { id: 'tv', els: [tv] }, { id: 'man', els: [man] }, { id: 'rack', els: [rack] }, { id: 'rec', els: [rec] }, { id: 'mf', els: [mf] },
      { id: 'joy', els: [joy], inset: [.063, 0, .063, 0] }, { id: 'prn', els: [prn], inset: [.065, 0, .065, .078] },
      { id: 'rem', els: [remote] }, { id: 'glass', els: [glass] },
      { id: 'spec', els: [desk], boxEls: [spec, $('#btnReset'), ...(if1 ? [$('#microdrive'), $('.mdcable'), $('.if1wedge')] : [])] }],
  });
  const phoneKind = () => {
    const W = room.clientWidth, H = room.clientHeight;
    return H <= 520 && W > H ? 'land' : W <= 700 ? 'port' : 'pc';
  };
  const shelfPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--shelf')) || 0;
  function layout() {
    if (!on || drag.dragging) return;
    rec.classList.remove('turned');   // land() turns the Datacorder a quarter turn when the free band is low
    // the Microdrive machine: the computer, the Interface 1's Microdrive and its cable are one group, so many computer widths wide
    gf = 1; MM.spec = p3 ? 440 : p2 ? 439 : is128 ? 344 : plus ? 319 : 233;   // mm: the +3 (440 x 174), the +2 (439 x 174), the 128K (344 x 151), the Spectrum+ (319 x 149), the 48K (233 x 144)
    MM.tv = p3 ? 365 : p2 ? 440 : 380;       // mm: the +3's 14-inch monitor (365), the +2's 21-inch set (440: a squarer cabinet than before, the same screen), the 14-inch set (380)
    if (if1) { document.body.classList.add('d48'); SZ.specCase(1000); gf = desk.offsetWidth / 1000; MM.spec *= gf; }
    const W = room.clientWidth, H = room.clientHeight, T = shelfPx(), kind = phoneKind();
    clips = null;
    room.classList.toggle('zoomed', zoomed); document.body.classList.toggle('d48z', zoomed);
    room.dataset.kind = kind;
    room.classList.toggle('clipz', zoomed && kind !== 'pc');   // up close on a phone the Microdrive is put away before the keyboard is placed
    glass.dataset.tip = zoomed ? 'Back to the desk' : 'Look closer'; glass.setAttribute('aria-label', glass.dataset.tip);
    if (kind === 'pc') (zoomed ? pcZoom : pc)(W, H, T);
    else if (zoomed) phoneZoom(W, H, T, kind === 'port');
    else if (kind === 'port') port(W, H, T);
    else land(W, H, T);
    if (!animT) applyClips();
    drag.apply();
  }
  // the rest of the desk slides away, then the television and the 48K come closer (and back the other way); FLIP: the
  // new layout is made at once, then the two are drawn where they were and let go to their new places
  glass.onclick = () => {
    const els = [tv, desk], before = els.map(e => e.getBoundingClientRect());
    const wasClipped = !!clips;
    zoomed = !zoomed;
    clearTimeout(animT);
    tv.style.clipPath = spec.style.clipPath = '';
    layout();
    const delay = zoomed ? '.4s' : '0s';
    els.forEach((e, i) => {
      const a = e.getBoundingClientRect(), b = before[i], sc = b.width / a.width;
      e.style.transition = 'none'; e.style.transformOrigin = '0 0';
      e.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${sc})`;
    });
    room.offsetWidth; // let the browser take the starting place
    room.classList.add('anim');
    els.forEach(e => { e.style.transition = `transform .6s ease-in-out ${delay}`; e.style.transform = ''; });
    animT = setTimeout(() => {
      animT = 0; room.classList.remove('anim');
      els.forEach(e => { e.style.transition = ''; e.style.transformOrigin = ''; });
      applyClips();
    }, 1300);
    if (zoomed) fullHint();
  };
  // the first time up close, the hint appears on the television's picture in the Spectrum's own letters, inverse (white on
  // black, like a Dymo strip): drawn from the ROM's character set (at 0x3D00)
  function fullHint() {
    try { if (localStorage.getItem('zxFullHint48')) return; localStorage.setItem('zxFullHint48', '1'); } catch (e) { return; }
    // the font is in the 48 BASIC ROM at 0x3D00 (the 128K's menu ROM, paged in at the start, has other things there)
    const rom = zx.roms[zx.romSet === 'if1' ? 48 : zx.romSet], basic = rom && (rom[zx.basicIdx] || rom[0] || rom);
    const font = basic ? basic.subarray ? basic.subarray(0x3c00) : basic.slice(0x3c00) : new Uint8Array(0x400);
    const text = 'DOUBLE CLICK FOR FULL SCREEN', c = document.createElement('canvas');
    c.width = text.length * 8; c.height = 8; c.className = 'hint48';
    const x = c.getContext('2d'), img = x.createImageData(c.width, 8);
    [...text].forEach((ch, i) => { for (let r = 0; r < 8; r++) { const bits = font[ch.charCodeAt(0) * 8 + r];
      for (let b = 0; b < 8; b++) { const o = (r * c.width + i * 8 + b) * 4, v = bits & (0x80 >> b) ? 255 : 0;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = v; img.data[o + 3] = 255; } } });
    x.putImageData(img, 0, 0);
    const crt = document.getElementById('crt');
    crt.appendChild(c);
    setTimeout(() => c.classList.add('on'), 1100);
    setTimeout(() => { c.classList.remove('on'); setTimeout(() => c.remove(), 600); }, 6500);
  }
  // v: the 48K, the Spectrum+ or the Microdrive machine is on the desk (m: 'plus', 'if1', else the 48K)
  function setOn(v, m) {
    const p = m === 'plus' || m === '128', i = m === 'if1', t = m === '128', w2 = m === 'plus2' || m === 'plus3', w3 = m === 'plus3';
    if (v === on && (!v || (p === plus && i === if1 && t === is128 && w2 === p2 && w3 === p3))) return;
    const all = [tv, desk, mf, man, rack, joy, rec, prn, glass, remote, $('#spectrum48'), $('#spectrumPlus'), $('#spectrumPlus2')];
    if (v && on) { zoomed = false; room.classList.remove('zoomed', 'clipz'); document.body.classList.remove('d48z'); for (const e of all) e.removeAttribute('style'); }
    on = v;
    if (v) {
      curModel = m || '48';
      plus = p; if1 = i; is128 = t; p2 = w2; p3 = w3; spec = $(p2 ? '#spectrumPlus2' : plus ? '#spectrumPlus' : '#spectrum48');
      tv.classList.toggle('s21', m === 'plus2'); tv.classList.toggle('smon', p3);
      tv.querySelector('.brand').innerHTML = p3 ? 'Datavision<small>RGB 14</small>' : m === 'plus2' ? 'Spectrovision<small>Colour 21</small>' : 'Spectrovision<small>Colour 14</small>';
      document.body.classList.toggle('dnoprn', p2); document.body.classList.toggle('dremote', m === 'plus2');
      for (const e of all) e.removeAttribute('style');
      document.body.classList.add('d48');
      EL.spec = if1 ? desk : spec;
    }
    document.body.classList.toggle('d48', v);
    drag.update();
    if (v) layout();
    else { // give the room's own CSS back everything this script set
      zoomed = false; clearTimeout(animT); animT = 0; clips = null;
      room.classList.remove('zoomed', 'anim', 'clipz'); document.body.classList.remove('d48z', 'dnoprn', 'dremote');
      tv.classList.remove('s21', 'smon');
      for (const e of all) e.removeAttribute('style');
    }
  }
  addEventListener('resize', layout);
  new ResizeObserver(() => { if (on) requestAnimationFrame(layout); }).observe(rack);
  return { setOn, layout, print: printer.print, get on() { return on; } };
})();
