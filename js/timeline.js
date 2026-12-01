// The opening page: Sinclair's computers from 1980 to 1987, their boxes standing to scale on two shelves (one long column
// on a phone held upright), with what each cost. Shown on the first visit; afterwards the page opens on the computer used
// last, and the timeline comes back from the sign at the end of the shelf (or F12). Clicking a box unboxes that computer:
// the box comes forward, opens, and the desk appears.
'use strict';

const Timeline = (() => {
  const A = window.Art81;
  // [box, name, date, what it was, model on the desk (null: not yet)]
  const MACHINES = [
    ['zx80', 'ZX80', 'February 1980', '£99.95 built · 1K · Z80', 'zx80'],
    ['zx81', 'ZX81', 'March 1981', '£69.95 built · 1K · Z80', 'zx81'],
    ['spec48', 'ZX Spectrum', 'April 1982', '£175 · 48K · Z80A', '48'],
    ['md', 'Interface 1 + Microdrive', 'July 1983', '£49.95 each', 'if1'],
    ['ql', 'QL', 'January 1984', '£399 · 128K · 68008', null],
    ['plus', 'ZX Spectrum+', 'October 1984', '£179.95 · 48K', 'plus'],
    ['128', 'ZX Spectrum 128', 'February 1986', '£179.95 · 128K', '128'],
    ['plus2', 'ZX Spectrum +2', '1986, by Amstrad', '£149 · 128K · tape built in', 'plus2'],
    ['plus3', 'ZX Spectrum +3', '1987, by Amstrad', '£249 · 128K · 3" disk', 'plus3']];
  const LATER = { ql: 'Coming in version 2.1' };
  const EVENTS = ['1985: the Sinclair C5', 'April 1986: Amstrad buys Sinclair\'s computers'];

  const el = document.createElement('div');
  el.id = 'timeline';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Sinclair 1980 to 1987: choose a computer');
  document.body.appendChild(el);

  const seen = () => { try { return !!localStorage.getItem('zxTimelineSeen'); } catch (e) { return true; } };
  const setSeen = () => { try { localStorage.setItem('zxTimelineSeen', '1'); } catch (e) { /* storage unavailable */ } };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function build() {
    const W = innerWidth, H = innerHeight, portrait = W < H, low = !portrait && H < 500;
    let h = `<div class="tlhead"><h1>Sinclair 1980 – 1987</h1><p>Unbox a computer to play: click its box.</p></div>`;
    const box = (m, x, y, w, ht) => {
      const [k, name, date, spec, model] = m, later = !model;
      return `<button class="tlbox${later ? ' later' : ''}" data-model="${model || ''}" data-box="${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${ht}px"`
        + ` aria-label="${name}, ${date}${later ? ': ' + LATER[k] : ''}">${A.BOX[k]().replace('<svg', '<svg preserveAspectRatio="none"')}</button>`;
    };
    const cap = (m, x, y, w, small) => {
      const [k, name, date, spec, model] = m;
      return `<div class="tlcap${small ? ' small' : ''}" style="left:${x}px;top:${y}px;width:${w}px"><b>${name}</b><br>${date}${small ? '' : '<br>' + spec}${model ? '' : '<br><i>' + LATER[k] + '</i>'}</div>`;
    };
    if (!portrait) {
      // two shelves, 1980-84 and 1984-87; the boxes to scale (real sizes in mm: Art81.BOXMM)
      const top = low ? 46 : Math.max(84, H * .1), rows = [MACHINES.slice(0, 5), MACHINES.slice(5)];
      const capH = low ? 24 : 70, shelfH = (H - top - 2 * capH - 30) / 2, gap = low ? 14 : 30;
      const k = Math.min((W - 60 - gap * 4) / 1891, (shelfH - 12) / 387);
      rows.forEach((row, ri) => {
        const y0 = top + shelfH * (ri + 1) + capH * ri;
        h += `<div class="tlplank" style="top:${y0}px;height:${low ? 9 : 16}px"></div>`;
        const rw = row.reduce((t, m) => t + A.BOXMM[m[0]][0] * k, 0) + gap * (row.length - 1);
        let x = (W - rw) / 2;
        for (const m of row) {
          const [mw, mh] = A.BOXMM[m[0]], bw = mw * k, bh = mh * k;
          h += box(m, x, y0 - bh, bw, bh) + cap(m, x + bw / 2 - 95, y0 + (low ? 11 : 22), 190, low);
          x += bw + gap;
        }
      });
      if (!low) h += `<div class="tlevents">${EVENTS.join(' &nbsp;·&nbsp; ')}</div>`;
    } else {
      // a phone held upright: one long column, the year down the left, each box to scale beside its caption
      let y = 96;
      const sc = Math.min(.24, (W - 190) / 575);
      for (const m of MACHINES) {
        const [mw, mh] = A.BOXMM[m[0]], bw = mw * sc, bh = mh * sc, rowH = Math.max(64, bh + 16);
        h += `<div class="tlyear" style="top:${y + rowH / 2 - 12}px">${m[2].match(/\d{4}/)[0]}</div><div class="tlline" style="top:${y}px;height:${rowH}px"></div>`;
        h += box(m, 76, y + rowH - 8 - bh, bw, bh) + cap(m, 88 + bw, y + rowH / 2 - 26, W - 96 - bw, false).replace('class="tlcap', 'class="tlcap left');
        y += rowH;
      }
      h += `<div class="tlevents" style="top:${y + 6}px;position:absolute">${EVENTS.join('<br>')}</div>`;
      el.style.setProperty('--tlh', y + 70 + 'px');
    }
    if (seen()) h += `<button class="tlclose" aria-label="Back to the desk">✕</button>`;
    el.innerHTML = `<div class="tlin">${h}</div>`;
    el.classList.toggle('portrait', portrait);
    for (const b of el.querySelectorAll('.tlbox')) b.onclick = () => unbox(b);
    const c = el.querySelector('.tlclose');
    if (c) c.onclick = close;
  }

  // ---- unboxing: the box comes off the shelf to the middle and tips back as if laid on a table; its lid swings
  // open on a white polystyrene tray holding the computer; the computer lifts out and flies to its place on the desk,
  // as the desk appears behind it. A click or a key skips to the end. ----
  const WALL = { zx80: '#dfe4ea', zx81: '#17181c', spec48: '#151515', md: '#141414', plus: '#121212', 128: '#c91b18', plus2: '#101010', plus3: '#101010' };
  const machineEl = m => m === 'zx81' ? document.querySelector('#desk81 .zx81') : m === 'zx80' ? document.querySelector('#desk81 .zx80m')
    : document.getElementById(m === 'plus' || m === '128' ? 'spectrumPlus' : m === 'plus2' || m === 'plus3' ? 'spectrumPlus2' : 'spectrum48');
  // a copy of the computer on the desk, at its size there, in a wrapper carrying the sizes its CSS needs
  function copyOf(target) {
    const wrap = document.createElement('div'), from = target.parentElement, cs = getComputedStyle(from);
    wrap.className = target.closest('#desk81') ? 'umach z81' : 'umach ' + from.className;
    for (const v of ['--p', '--q', '--P', '--W', '--cq']) { const x = cs.getPropertyValue(v); if (x) wrap.style.setProperty(v, x); }
    const c = target.cloneNode(true);
    c.removeAttribute('id'); c.hidden = false;
    Object.assign(c.style, { position: 'static', left: '', top: '', margin: 0, width: target.offsetWidth + 'px', height: target.offsetHeight + 'px' });
    wrap.style.width = target.offsetWidth + 'px'; wrap.style.height = target.offsetHeight + 'px';
    wrap.appendChild(c);
    return wrap;
  }
  let skip = null;
  function unbox(b) {
    const m = b.dataset.model;
    if (!m) { status(LATER[b.dataset.box]); return; }
    if (el.classList.contains('opening')) return;
    setSeen();
    if (m !== model) setModel(m); else showMachine(); // the desk is ready behind the timeline
    const target = machineEl(m);
    if (reduceMotion.matches || !target || !target.offsetWidth) { el.hidden = true; return; }
    el.classList.add('opening');
    const r = b.getBoundingClientRect(), k = b.dataset.box, W = innerWidth, H = innerHeight;
    const bw = Math.min(W * .5, H * .62 * r.width / r.height, 560), bh = bw * r.height / r.width, depth = Math.min(bw, bh) * .22;
    const st = document.createElement('div');
    st.className = 'unbox';
    st.innerHTML = `<div class="ubox" style="width:${bw}px;height:${bh}px;left:${(W - bw) / 2}px;top:${(H - bh) / 2}px;--d:${depth}px;--wall:${WALL[k] || '#151515'}">
      <div class="ubase"><div class="utray"></div></div>
      <div class="uwall n"></div><div class="uwall s"></div><div class="uwall w"></div><div class="uwall e"></div>
      <div class="ulid"><div class="ufront">${A.BOX[k]().replace('<svg', '<svg preserveAspectRatio="none"')}</div><div class="uinside"></div></div></div>
      <div class="ushadow"></div><div class="uhint">click to skip</div>`;
    document.body.appendChild(st);
    b.style.visibility = 'hidden';
    const box = st.querySelector('.ubox'), lid = st.querySelector('.ulid'), tray = st.querySelector('.utray');
    // the computer, shrunk to lie in the tray
    const mach = copyOf(target), tw = bw * .84, th = bh * .8, f = Math.min(tw / target.offsetWidth, th / target.offsetHeight);
    mach.style.transform = `translate(-50%, -50%) scale(${f})`;
    tray.appendChild(mach);
    const fromShelf = `translate(${r.left + r.width / 2 - W / 2}px, ${r.top + r.height / 2 - H / 2}px) scale(${r.width / bw})`;
    const steps = [];
    const run = (node, frames, opts) => { const a = node.animate(frames, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.45,0,.25,1)' }, opts)); steps.push(a); return a.finished; };
    let flying = null;
    const finish = () => {
      if (!st.isConnected) return;
      steps.forEach(a => { try { a.cancel(); } catch (e) { /* done */ } });
      st.remove(); if (flying) flying.remove();
      target.style.visibility = '';
      b.style.visibility = '';
      el.hidden = true; el.classList.remove('opening', 'fade');
      removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
    };
    skip = e => { e.preventDefault(); e.stopPropagation(); finish(); };
    setTimeout(() => { addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); }, 50);
    target.style.visibility = 'hidden';
    el.classList.add('dim');
    (async () => {
      // 1. off the shelf, to the middle, tipping back onto the table
      await run(box, [{ transform: fromShelf + ' rotateX(0deg)' }, { offset: .55, transform: 'translate(0,-4%) scale(1.04) rotateX(8deg)' }, { transform: 'translate(0,4%) scale(1) rotateX(52deg)' }], { duration: 1100 });
      // 2. the lid swings open on its back edge
      await run(lid, [{ transform: 'translateZ(var(--d)) rotateX(0deg)' }, { transform: 'translateZ(var(--d)) rotateX(-128deg)' }], { duration: 850, easing: 'cubic-bezier(.3,.1,.2,1)' });
      // 3. the computer lifts out of the tray
      await run(mach, [{ transform: `translate(-50%, -50%) scale(${f}) translateZ(0)` }, { transform: `translate(-50%, -50%) scale(${f * 1.06}) translateZ(${depth * 3}px)` }], { duration: 600 });
      if (!st.isConnected) return;
      // 4. it flies to its place on the desk; the box and the timeline fade away, the desk shows behind
      const from = mach.getBoundingClientRect(), to = target.getBoundingClientRect();
      flying = copyOf(target);
      flying.classList.add('uflying');
      Object.assign(flying.style, { left: to.left + 'px', top: to.top + 'px' });
      document.body.appendChild(flying);
      const sx = from.width / to.width, sy = from.height / to.height;
      el.classList.add('fade');
      run(st, [{ opacity: 1 }, { opacity: 0 }], { duration: 450 });
      await run(flying, [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy}) rotateX(40deg)`, transformOrigin: '0 0' },
        { transform: 'translate(0,0) scale(1) rotateX(0deg)', transformOrigin: '0 0' }], { duration: 900, easing: 'cubic-bezier(.3,0,.15,1)' });
      finish();
    })().catch(finish);
  }
  function open() { build(); el.hidden = false; el.scrollTop = 0; }
  function close() { setSeen(); el.hidden = true; }
  addEventListener('resize', () => { if (!el.hidden && !el.classList.contains('opening')) build(); });
  addEventListener('keydown', e => { if (!el.hidden && e.code === 'Escape' && seen()) close(); });
  // the first visit (and ?timeline in the address) opens on the timeline
  const first = !seen() || new URLSearchParams(location.search).has('timeline');
  return { open, close, first, el };
})();
