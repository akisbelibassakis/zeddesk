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

  // ---- unboxing: the box comes off the shelf to the middle and tips back as if laid on a table; its lid swings open on a
  // white polystyrene tray holding the computer as a real body (its own size, thickness and sloping top, the picture of the
  // desk on its top). The body lifts out, turns in the air over its shadow, travels to its place and lands, its top turning
  // flat to you; then it is the desk's own picture. The Microdrive machine: the Interface 1 (a long low slab) and the
  // Microdrive (a tall block) come out; the 48K lifts, the Interface 1 slides in under it, the 48K comes down on it, the
  // Microdrive lands a hand away on its ribbon and slides in to plug into the computer's left side. A click or a key skips. ----
  const WALL = { zx80: '#dfe4ea', zx81: '#17181c', spec48: '#151515', md: '#141414', plus: '#121212', 128: '#c91b18', plus2: '#101010', plus3: '#101010' };
  const machineEl = m => m === 'zx81' ? document.querySelector('#desk81 .zx81') : m === 'zx80' ? document.querySelector('#desk81 .zx80m')
    : document.getElementById(m === 'plus' || m === '128' ? 'spectrumPlus' : m === 'plus2' || m === 'plus3' ? 'spectrumPlus2' : 'spectrum48');
  // real sizes in mm: [width, height at the back, height at the front] (the case's footprint comes from the picture's own shape).
  // The +2, +3, ZX80 and ZX81 heights are estimates.
  const BODY = { zx80: [218, 45, 28], zx81: [167, 40, 24], 48: [233, 30, 14], plus: [319, 38, 20], 128: [344, 41, 22], plus2: [439, 70, 40], plus3: [440, 50, 28], if1: [233, 30, 14] };
  const IF1_MM = 26, MD_BACK = 48, MD_FRONT = 36;   // the Interface 1's height, the Microdrive's heights (mm)
  const SIDES = { zx80: ['#eef0f2', '#d2d5da', '#c3c7cd'], plus2: ['#4a4b4f', '#2c2d30', '#38393c'] }, DARK = ['#2a2a2d', '#0c0c0d', '#232326'];
  const reset = () => document.getElementById('btnReset');
  const sizeOf = e => ({ w: e.offsetWidth, h: e.offsetHeight });
  // a copy of a thing on the desk, at its size there, in a wrapper carrying the sizes its CSS needs
  function copyOf(target) {
    const wrap = document.createElement('div'), from = target.parentElement, cs = getComputedStyle(from);
    wrap.className = target.closest('#desk81') ? 'umach z81' : 'umach ' + from.className;
    for (const v of ['--p', '--q', '--P', '--W', '--cq']) { const x = cs.getPropertyValue(v); if (x) wrap.style.setProperty(v, x); }
    const c = target.cloneNode(true);
    c.removeAttribute('id'); c.hidden = false;
    for (const e of c.querySelectorAll('[id]')) e.removeAttribute('id');
    Object.assign(c.style, { position: 'static', left: '', top: '', margin: 0, width: target.offsetWidth + 'px', height: target.offsetHeight + 'px', visibility: 'visible' });
    Object.assign(wrap.style, { width: target.offsetWidth + 'px', height: target.offsetHeight + 'px', position: 'absolute', left: 0, top: 0, transform: 'none' });
    wrap.appendChild(c);
    return wrap;
  }
  // a body: footprint w x d px (centred on its own origin), back height hb, front height hf (px), the top face showing `face`
  // (a node w x d px) stretched along the slope; `rb` = the reset button on its left side [x, y, w, h] in footprint px
  function makeBody({ w, d, hb, hf, face, shade, rb, label }) {
    const L = Math.hypot(d, hb - hf), th = Math.asin((hb - hf) / L), mid = (hb + hf) / 2;
    const el = document.createElement('div');
    el.className = 'ubody';
    el.style.cssText = `position:absolute;left:${-w / 2}px;top:${-d / 2}px;width:${w}px;height:${d}px;transform-style:preserve-3d`;
    const side = x => `transform-origin:0 0;transform:matrix3d(0,1,0,0, 0,0,-1,0, -1,0,0,0, ${x},0,${hb},1);clip-path:polygon(0 0,100% ${hb - hf}px,100% 100%,0 100%)`;
    el.innerHTML = `<div style="position:absolute;inset:0;background:#0b0b0c"></div>
      <div class="utop" style="position:absolute;left:0;top:${d - L}px;width:${w}px;height:${L}px;overflow:hidden;transform-origin:50% 100%;transform:translateZ(${hf}px) rotateX(${-th}rad);border-radius:3px"><div style="width:${w}px;height:${d}px;transform-origin:0 0;transform:scale(1,${L / d});position:relative"></div></div>
      <div style="position:absolute;left:0;top:${d}px;width:${w}px;height:${hf}px;transform-origin:50% 0;transform:translateZ(${hf}px) rotateX(-90deg);background:linear-gradient(${shade[0]},${shade[1]});border-top:1px solid rgba(255,255,255,.25)"></div>
      <div style="position:absolute;left:0;top:0;width:${w}px;height:${hb}px;transform-origin:50% 0;transform:rotateX(90deg);background:${shade[1]}"></div>
      <div style="position:absolute;left:0;top:0;width:${d}px;height:${hb}px;${side(0)};background:linear-gradient(${shade[2]},${shade[1]})"></div>
      <div style="position:absolute;left:0;top:0;width:${d}px;height:${hb}px;${side(w)};background:linear-gradient(${shade[2]},${shade[1]})"></div>`;
    el.querySelector('.utop > div').appendChild(face);
    if (label) { const t = document.createElement('div'); t.className = 'ulabel'; t.textContent = label; el.querySelector('.utop > div').appendChild(t); }
    if (rb) {
      const b = document.createElement('div');
      b.style.cssText = `position:absolute;left:${rb[0]}px;top:${rb[1]}px;width:${rb[2]}px;height:${rb[3]}px;border-radius:2px;background:linear-gradient(90deg,#4a4a4f,#202023);box-shadow:0 0 2px rgba(0,0,0,.6);transform:translateZ(${hf * .45}px)`;
      el.appendChild(b);
    }
    const sh = document.createElement('div');
    sh.className = 'ushade';
    sh.style.cssText = `position:absolute;left:${-w / 2}px;top:${-d / 2}px;width:${w}px;height:${d}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.55),rgba(0,0,0,0) 70%)`;
    let ground = 0;
    return { el, sh, th, mid, w, d, hb, hf,
      setGround(g) { ground = g; },
      // where the body stands when it is flat on the desk with its top facing you at the desk's own place (cx, cy)
      rest(cx, cy, lift = 0) { return { x: cx, y: cy + mid * Math.sin(th), z: -mid * Math.cos(th) + lift, rx: th * 180 / Math.PI, rz: 0, s: 1 }; },
      pose({ x, y, z, rx, rz, s }) {
        el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`;
        const h = Math.max(0, z - ground + mid * Math.cos(th));
        sh.style.transform = `translate3d(${x + h * .25 + 10 * s}px,${y + h * .35 + 8 * s}px,${ground}px) rotateZ(${rz}deg) scale(${s * (1.02 + h / 900)})`;
        sh.style.opacity = Math.max(.25, .9 / (1 + h / 600)); sh.style.filter = `blur(${6 + h / 12}px)`;
      } };
  }
  const ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
  function track(keys, u) {   // keys [[t, pose], ...] with t rising to 1: smooth from one to the next
    if (u <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
      const [t0, a] = keys[i - 1], [t1, b] = keys[i], f = ease((u - t0) / (t1 - t0)), o = {};
      for (const k in a) o[k] = lerp(a[k], b[k], f);
      return o;
    }
    return keys[keys.length - 1][1];
  }
  // the body of one computer from its place on the desk (the real thing there, measured); band: the top part of the picture that
  // is not the case (the Interface 1's band behind the 48K)
  function bodyOf(m, target, band = 0) {
    const [mm, hb, hf] = BODY[m], r = target.getBoundingClientRect(), z = target.closest('#desk81');
    const ins = z ? .025 : 0, ix = r.width * ins, iy = r.height * ins + band, w = r.width - 2 * ix, d = r.height - iy - r.height * ins, k = w / mm;
    const holder = document.createElement('div');
    holder.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${d}px;overflow:hidden`;
    const c = copyOf(target); Object.assign(c.style, { left: -ix + 'px', top: -iy + 'px' });
    holder.appendChild(c);
    const rs = reset(), rr = rs && rs.getBoundingClientRect();
    const rb = !z && rr && rr.width ? [rr.left - r.left - ix, rr.top - r.top - iy, rr.width, rr.height] : null;
    const B = makeBody({ w, d, hb: hb * k, hf: hf * k, face: holder, shade: SIDES[m] || DARK, rb });
    B.cx = r.left + r.width / 2; B.cy = r.top + iy + d / 2; B.k = k;
    return B;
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
    const isIF = m === 'if1', md = isIF ? document.getElementById('microdrive') : null, cab = isIF ? document.querySelector('.mdcable') : null, rs = reset();
    const hideDesk = on => { for (const e of [target, md, cab, rs]) if (e) e.style.visibility = on ? 'hidden' : ''; };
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
    // the bodies: the one computer, or the Microdrive machine's Interface 1, 48K and Microdrive
    const stage = document.createElement('div');
    stage.className = 'unbox ustage';
    let bodies = [], B = null, SP = null, IF = null, MD = null, rib = null;
    if (!isIF) { B = bodyOf(m, target); B.setGround(-B.mid * Math.cos(B.th)); bodies = [B]; }
    else {
      const sp = target.getBoundingClientRect(), mr = md.getBoundingClientRect(), band = (target.querySelector('.if1band') || { offsetHeight: 27 }).offsetHeight;
      SP = bodyOf('48', target, band);                       // the 48K without the Interface 1's band: the case starts below it
      const kk = SP.k, ifd = sp.height * .86, ifw = sp.width, ifh = IF1_MM * kk;
      const ff = document.createElement('div');
      ff.style.cssText = `width:${ifw}px;height:${ifd}px;background:linear-gradient(#2c2c30,#18181b);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)`;
      IF = makeBody({ w: ifw, d: ifd, hb: ifh, hf: ifh, face: ff, shade: ['#2b2b2f', '#0d0d0e', '#26262a'], label: 'ZX Interface 1' });
      const mf = document.createElement('div'); mf.style.cssText = `position:relative;width:${mr.width}px;height:${mr.height}px;overflow:hidden`; mf.appendChild(copyOf(md));
      MD = makeBody({ w: mr.width, d: mr.height, hb: MD_BACK * kk, hf: MD_FRONT * kk, face: mf, shade: DARK });
      MD.cx = mr.left + mr.width / 2; MD.cy = mr.top + mr.height / 2;
      IF.cx = sp.left + sp.width / 2; IF.cy = sp.top + ifd / 2;
      // the 48K stands on the Interface 1; the desk is the Interface 1's height lower
      const G = -SP.mid * Math.cos(SP.th) - ifh;
      for (const q of [IF, SP, MD]) q.setGround(G);
      SP.ifh = ifh; SP.G = G; SP.sp = sp;
      bodies = [IF, SP, MD];
      rib = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      rib.setAttribute('width', W); rib.setAttribute('height', H); rib.style.cssText = 'position:absolute;left:0;top:0;overflow:visible';
      rib.innerHTML = '<defs><pattern id="ribpl" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#1c1c1f"/><rect width="1.5" height="5" fill="#34343a"/></pattern></defs><path fill="url(#ribpl)" stroke="#0a0a0a" stroke-width="1.2"/>';
    }
    // the bodies in the tray, scaled to fit, lying flat
    const tw = bw * .84, th = bh * .8, trayItems = [];
    if (!isIF) {
      const f = Math.min(tw / B.w, th / B.d), wrap = document.createElement('div');
      wrap.style.cssText = 'position:absolute;left:50%;top:50%;transform-style:preserve-3d';
      B.el.style.transform = `scale(${f})`; wrap.appendChild(B.el); tray.appendChild(wrap); trayItems.push({ B, f, wrap, x: 0 });
    } else {
      const f = Math.min(tw * .9 / (IF.w + MD.w + 30), th / IF.d);
      for (const [q, x] of [[IF, -(MD.w + 30) / 2 * f], [MD, (IF.w + 30) / 2 * f]]) {
        const wrap = document.createElement('div');
        wrap.style.cssText = `position:absolute;left:calc(50% + ${x}px);top:50%;transform-style:preserve-3d`;
        q.el.style.transform = `scale(${f})`; wrap.appendChild(q.el); tray.appendChild(wrap); trayItems.push({ B: q, f, wrap });
      }
    }
    const fromShelf = `translate(${r.left + r.width / 2 - W / 2}px, ${r.top + r.height / 2 - H / 2}px) scale(${r.width / bw})`;
    const steps = []; let raf = 0;
    const run = (node, frames, opts) => { const a = node.animate(frames, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.45,0,.25,1)' }, opts)); steps.push(a); return a.finished; };
    const tween = (ms, fn) => new Promise(res => { const t0 = performance.now(); const step = n => { if (!st.isConnected) return res(); const u = Math.min(1, (n - t0) / ms); fn(u); if (u < 1) raf = requestAnimationFrame(step); else res(); }; raf = requestAnimationFrame(step); });
    const finish = () => {
      if (!st.isConnected) return;
      steps.forEach(a => { try { a.cancel(); } catch (e) { /* done */ } });
      cancelAnimationFrame(raf);
      st.remove(); stage.remove();
      hideDesk(false); b.style.visibility = '';
      el.hidden = true; el.classList.remove('fade', 'opening', 'dim');
      removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
    };
    skip = e => { e.preventDefault(); e.stopPropagation(); finish(); };
    setTimeout(() => { addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); }, 50);
    hideDesk(true);
    el.classList.add('dim');
    (async () => {
      // 1. off the shelf, to the middle, tipping back onto the table
      await run(box, [{ transform: fromShelf + ' rotateX(0deg)' }, { offset: .55, transform: 'translate(0,-4%) scale(1.04) rotateX(8deg)' }, { transform: 'translate(0,4%) scale(1) rotateX(52deg)' }], { duration: 1100 });
      // 2. the lid swings open on its back edge
      await run(lid, [{ transform: 'translateZ(var(--d)) rotateX(0deg)' }, { transform: 'translateZ(var(--d)) rotateX(-128deg)' }], { duration: 850, easing: 'cubic-bezier(.3,.1,.2,1)' });
      // 3. the bodies lift out of the tray
      await Promise.all(trayItems.map(t => run(t.B.el, [{ transform: `translateZ(0) scale(${t.f})` }, { transform: `translateZ(${depth * 2.2}px) scale(${t.f * 1.05})` }], { duration: 600 })));
      if (!st.isConnected) return;
      // 4. they come out into the room: the timeline and the box fade, the desk shows behind, the bodies fly to their places
      const starts = trayItems.map(t => { const q = t.B.el.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, s: t.f * 1.05 }; });
      stage.append(...bodies.flatMap(q => [q.sh, q.el]));
      if (rib) stage.appendChild(rib);
      document.body.appendChild(stage);
      for (const q of bodies) { q.el.style.animation = 'none'; }
      trayItems.forEach(t => { t.B.el.getAnimations().forEach(a => a.cancel()); });
      el.classList.add('fade');
      run(st, [{ opacity: 1 }, { opacity: 0 }], { duration: 450 });
      const tilt = 52;
      const fit = Math.max(1.1, Math.min(1.7, W * .6 / (isIF ? IF.w : B.w)));
      if (!isIF) {
        const a = starts[0], fin = B.rest(B.cx, B.cy);
        const keys = [[0, { x: a.x, y: a.y, z: 40, rx: tilt, rz: 0, s: a.s }], [.22, { x: W * .5, y: H * .42, z: 100, rx: 60, rz: -30, s: fit }], [.45, { x: W * .52, y: H * .42, z: 120, rx: 50, rz: -10, s: fit * .95 }],
          [.7, { x: lerp(W * .5, B.cx, .6), y: lerp(H * .45, B.cy, .6), z: 70, rx: 30, rz: -2, s: Math.max(1.05, fit * .6) }], [.88, { x: B.cx, y: B.cy - 6, z: 22, rx: 12, rz: 0, s: 1.04 }], [1, fin]];
        await tween(3200, u => B.pose(track(keys, u)));
      } else {
        const spr = SP.rest(SP.cx, SP.cy), G = SP.G, ifh = SP.ifh, lift = ifh * 1.8, sp = SP.sp;
        const ifFin = { x: IF.cx, y: IF.cy, z: G, rx: 0, rz: 0, s: 1 };
        const mdFin = { x: MD.cx, y: MD.cy + MD.mid * Math.sin(MD.th), z: G, rx: MD.th * 180 / Math.PI, rz: 0, s: 1 };
        const ifk = [[0, { x: starts[0].x, y: starts[0].y, z: 40, rx: tilt, rz: 0, s: starts[0].s }], [.16, { x: W * .45, y: H * .5, z: 100, rx: 56, rz: 6, s: fit * .75 }], [.38, { x: W * .45, y: H * .5, z: 90, rx: 50, rz: 2, s: fit * .7 }],
          [.5, { ...ifFin, x: IF.cx - 260 }], [.64, ifFin]];
        const spk = [[0, { ...spr, z: spr.z - ifh }], [.4, { ...spr, z: spr.z - ifh }], [.5, { ...spr, y: spr.y - 10, z: spr.z + lift, rx: spr.rx + 7, s: 1.03 }], [.66, { ...spr, y: spr.y - 10, z: spr.z + lift, rx: spr.rx + 7, s: 1.03 }], [.8, spr]];
        const mdk = [[0, { x: starts[1].x, y: starts[1].y, z: 40, rx: tilt, rz: 0, s: starts[1].s }], [.15, { x: W * .3, y: H * .66, z: 110, rx: 56, rz: -16, s: fit * .9 }], [.4, { x: W * .3 + 10, y: H * .68, z: 100, rx: 48, rz: -8, s: fit * .8 }],
          [.6, { ...mdFin, x: MD.cx - 100, y: MD.cy + 40, z: G + 50, rx: 28, rz: -4, s: 1.25 }], [.76, { ...mdFin, x: MD.cx - 70 }], [.93, mdFin]];
        const mdTop = md.getBoundingClientRect().top, ribY = mdTop + 75, hh = 52;
        await tween(5400, u => {
          IF.pose(track(ifk, u)); SP.pose(track(spk, u)); MD.pose(track(mdk, u));
          // the ribbon from the Microdrive's plug to the computer's side, its slack shrinking as the Microdrive slides in
          const plugX = track(mdk, u).x + MD.w / 2 - 2, portX = sp.left + 2, gap = portX - plugX, sag = Math.min(30, gap * .43), mx = (plugX + portX) / 2, tp = ribY - hh / 2, bt = ribY + hh / 2;
          rib.querySelector('path').setAttribute('d', u > .7 && gap > 40 ? `M${plugX} ${tp} C${mx} ${tp + sag} ${mx} ${tp + sag} ${portX} ${tp} L${portX} ${bt} C${mx} ${bt + sag} ${mx} ${bt + sag} ${plugX} ${bt} Z` : '');
        });
      }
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
