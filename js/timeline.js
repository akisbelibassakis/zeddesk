// The opening page: Sinclair's computers from 1980 to 1987, their boxes standing to scale on two shelves (one long column
// on a phone held upright), with what each cost. Shown on the first visit; afterwards the page opens on the computer used
// last, and the timeline comes back from the sign at the end of the shelf (or F12). Clicking a box unboxes that computer:
// the box comes forward, opens, and the desk appears.
'use strict';

const Timeline = (() => {
  const A = window.Art81;
  // [box, name, date, what it was, model on the desk (null: not yet)]
  const MACHINES = [
    ['zx80', 'ZX80', 'February 1980', '£99.95 built · 1K · Z80', null],
    ['zx81', 'ZX81', 'March 1981', '£69.95 built · 1K · Z80', 'zx81'],
    ['spec48', 'ZX Spectrum', 'April 1982', '£175 · 48K · Z80A', '48'],
    ['md', 'Interface 1 + Microdrive', 'July 1983', '£49.95 each', 'if1'],
    ['ql', 'QL', 'January 1984', '£399 · 128K · 68008', null],
    ['plus', 'ZX Spectrum+', 'October 1984', '£179.95 · 48K', 'plus'],
    ['128', 'ZX Spectrum 128', 'February 1986', '£179.95 · 128K', '128'],
    ['plus2', 'ZX Spectrum +2', '1986, by Amstrad', '£149 · 128K · tape built in', 'plus2'],
    ['plus3', 'ZX Spectrum +3', '1987, by Amstrad', '£249 · 128K · 3" disk', 'plus3']];
  const LATER = { zx80: 'Coming soon', ql: 'Coming in version 2.1' };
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

  // the chosen box comes forward to the middle and opens; then the desk with that computer
  function unbox(b) {
    const m = b.dataset.model;
    if (!m) { status(LATER[b.dataset.box]); return; }
    setSeen();
    const done = () => { el.hidden = true; el.classList.remove('opening'); if (m !== model) setModel(m); else showMachine(); };
    if (reduceMotion.matches) { done(); return; }
    const r = b.getBoundingClientRect(), s = Math.min(innerWidth * .6 / r.width, innerHeight * .6 / r.height);
    b.style.transformOrigin = 'center';
    b.style.transition = 'transform .55s ease-in-out, opacity .35s ease-in .55s';
    b.style.zIndex = 5;
    el.classList.add('opening');
    requestAnimationFrame(() => {
      b.style.transform = `translate(${innerWidth / 2 - r.left - r.width / 2}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(${s})`;
      setTimeout(() => { b.style.opacity = 0; el.classList.add('fade'); }, 550);
      setTimeout(() => { el.classList.remove('fade'); done(); }, 950);
    });
  }
  function open() { build(); el.hidden = false; el.scrollTop = 0; }
  function close() { setSeen(); el.hidden = true; }
  addEventListener('resize', () => { if (!el.hidden && !el.classList.contains('opening')) build(); });
  addEventListener('keydown', e => { if (!el.hidden && e.code === 'Escape' && seen()) close(); });
  // the first visit (and ?timeline in the address) opens on the timeline
  const first = !seen() || new URLSearchParams(location.search).has('timeline');
  return { open, close, first, el };
})();
