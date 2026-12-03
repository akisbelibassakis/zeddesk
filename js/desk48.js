// The ZX Spectrum 48K's desk: the room (index.html) laid out in pixels by this script, everything to the real scale of
// life on a PC (TV 380 mm, the 48K 233 mm, rack 110, manual 150, Datacorder 201, ZX Printer 160, Multiface One 98, joystick
// about 108), with the 48K under the television. The other Spectrums keep the room's own CSS grid (css/room.css).
// Phones: the gadgets are in rows, bigger than life (upright: the television over the gadgets over the keyboard; sideways:
// the television at the left, the 48K at the right with the gadgets above it).
'use strict';

const Desk48 = (() => {
  const room = document.querySelector('.room');
  const $ = s => room.querySelector(s);
  const tv = $('.tv'), desk = $('.desk'), spec = $('#spectrum48'), mf = $('.multiface'), man = $('#manualBook'), rack = $('#rack'),
    joy = $('#joystick'), rec = $('.recwrap');
  // the ZX Printer: its own drawing, ids made unique (the ZX81 desk has the same drawing)
  const prn = document.createElement('div');
  prn.className = 'printer81 p48'; prn.dataset.tip = 'ZX Printer';
  prn.innerHTML = Art81.printerSvg([]).replace('<svg', '<svg preserveAspectRatio="none"').replace(/id="(\w+)"/g, 'id="$1-p48"').replace(/url\(#(\w+)\)/g, 'url(#$1-p48)');
  room.appendChild(prn);
  const printer = Printer.attach(prn);
  let on = false;

  // ---- each thing is made a width in pixels; its height comes from its own drawing ----
  const SZ = {
    tv: w => { tv.style.setProperty('--W', w + 'px'); tv.style.setProperty('--tvw', w + 'px'); },
    spec: w => { const p = w / 11.3; desk.style.setProperty('--p', p + 'px'); desk.style.setProperty('--q', p * 7.06 / 7.3 + 'px'); },
    rack: w => rack.style.setProperty('--P', w / 2.6 + 'px'),
    man: w => man.style.setProperty('--mh', w / .706 + 'px'),
    rec: w => { rec.style.fontSize = w / 330 + 'px'; },
    mf: w => { mf.style.fontSize = w / 124 + 'px'; },
    joy: w => { joy.style.fontSize = w / 130 + 'px'; },
    prn: w => { prn.style.width = w + 'px'; },
    glass: () => {},
  };
  const EL = { tv, spec, rack, man, rec, mf, joy, prn };
  const ratio = k => { SZ[k](1000); return EL[k].offsetHeight / 1000; }; // height / width
  const put = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
  // the case (desk) of the 48K has the reset button at its left: place the desk so that the computer itself is at x, y
  const putSpec = (x, y) => put(desk, x - spec.offsetLeft, y - spec.offsetTop);

  // ---- the glass: the magnifying glass lies on the desk (the up-close view, js/desk48.js, is added later) ----
  const MM = { tv: 380, spec: 233, rack: 110, man: 150, rec: 201, mf: 98, joy: 129, prn: 184 }; // joy: its box; prn: the drawing (the case is 160)
  const PRN_CASE_L = 12, PRN_CASE_W = 160;                 // mm: the case in the printer's drawing

  // PC: all to one scale; the 48K under the television, the rack at the top left over the manual at the bottom left, the
  // Datacorder at the top right with the Multiface One under it, and beside the 48K the ZX Printer then the joystick
  function pc(W, H) {
    const R = {}; for (const k of Object.keys(MM)) R[k] = ratio(k);
    const G = 8, GL = 16, GR = 16, COLL = 150, ext = 421.5;
    const tvh = MM.tv * R.tv, sh = MM.spec * R.spec, left = COLL + GL + MM.tv / 2, right = Math.max(MM.tv / 2 + GR + MM.rec, MM.spec / 2 + G + PRN_CASE_W + G + MM.joy - 6);
    const s = Math.min((W - 24) / (left + right), (H - 16) / (tvh + G + sh), (H - 16) / ((MM.rack * R.rack) + 10 + (MM.man * R.man)), 3.1 * (window.zxK || 1));
    const cx = (W - (left + right) * s) / 2 + left * s;
    const top = Math.max(8, (H - (tvh + G + sh) * s) / 2), by = top + (tvh + G) * s, sb = by + sh * s;
    for (const k of Object.keys(MM)) SZ[k](MM[k] * s);
    SZ.glass(s);
    put(tv, cx - MM.tv * s / 2, top);
    putSpec(cx - MM.spec * s / 2, by);
    const x0 = cx - left * s;
    put(rack, x0 + (COLL - MM.rack) / 2 * s, top);
    put(man, x0 + (COLL - MM.man) / 2 * s, H - 8 - man.offsetHeight);
    const rx = cx + (MM.tv / 2 + GR) * s;
    put(rec, rx, top);
    put(mf, rx, top + rec.offsetHeight + 8 * s);
    const px = cx + (MM.spec / 2 + G) * s;
    put(prn, px - PRN_CASE_L * s, sb - prn.offsetHeight * (1 - 18 / 234));
    put(joy, px + (PRN_CASE_W + G) * s, sb - joy.offsetHeight);
    return { s, cx, by, sb, px };
  }

  function layout() {
    if (!on) return;
    const W = room.clientWidth, H = room.clientHeight;
    pc(W, H);
  }
  function setOn(v) {
    if (v === on) return;
    on = v;
    document.body.classList.toggle('d48', v);
    if (v) layout();
    else { // give the room's own CSS back everything this script set
      for (const e of [tv, desk, mf, man, rack, joy, rec, prn]) e.removeAttribute('style');
      prn.hidden = true;
    }
    if (v) prn.hidden = false;
  }
  addEventListener('resize', layout);
  new ResizeObserver(() => { if (on) requestAnimationFrame(layout); }).observe(rack);
  return { setOn, layout, print: printer.print, get on() { return on; } };
})();
