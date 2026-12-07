// Intro 2: full screen, no TV. Tape stripes fill the screen (red/cyan = tone, blue/yellow = data) and the zeddesk title
// "loads" into the middle in rows, like a Spectrum loading screen; then the rainbow stripes slide in under it.
// Phases (seconds): white screen with the copyright line 0-2.0 (the tag "Remember the 80s?" shows from 0.3), tape tone 2.0-2.7,
// data 2.7-4.3 (the title loads in rows), rainbow stripes 4.3-5.0 (fade over the last 0.3). Text is drawn with the Spectrum's own ROM font (window.ZX48_ROM, char 127 = the (c) sign).
exports.INSTALL = `(() => {
  const P = { slides: 1.9, tag: 1.9, cr: 3.3, copy: 4.1, tone: 4.8, data: 6.4, rb: 0.7, end: 7.1 };
  const o = document.createElement('div'); o.id = 'intro2';
  o.style.cssText = 'position:fixed;inset:0;z-index:99997;background:#fff;overflow:hidden';
  const port = innerHeight > innerWidth;
  const ph = port ? innerWidth * .84 * 3 / 4 : innerHeight * .8, pw = ph * 4 / 3;
  o.innerHTML = '<canvas id="i2c" style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
    '<div id="i2p" style="position:absolute;left:50%;top:50%;width:' + pw + 'px;height:' + ph + 'px;margin:' + (-ph / 2) + 'px 0 0 ' + (-pw / 2) + 'px;background:#fff;overflow:hidden">' +
    '<canvas id="i2t" width="256" height="192" style="position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated"></canvas>' +
    '<canvas id="i2g" width="256" height="192" style="position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:none"></canvas>' +
    '<div id="i2l" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:' + ph * .06 + 'px;clip-path:inset(0 0 100% 0)"></div></div>';
  document.body.appendChild(o);
  const word = document.querySelector('.tlword').outerHTML.replace(/width="[^"]*"/, 'width="' + pw * .9 + '"').replace(/height="[^"]*"/, '');
  const l = o.querySelector('#i2l');
  l.innerHTML = '<div style="color:#fff">' + word + '</div>' +
    '<div id="i2r" style="width:' + pw * .9 + 'px;height:' + ph * .1 + 'px;position:relative;overflow:hidden"><div style="position:absolute;inset:0;display:flex;transform:skewX(-45deg);transform-origin:bottom">' +
    ['#d9281d', '#f5cf12', '#4dae3e', '#28a7b8'].map(c => '<i style="flex:1;margin-right:' + ph * .012 + 'px;background:' + c + '"></i>').join('') + '</div></div>';
  l.firstChild.firstChild.style.color = '#fff';
  const rb = l.querySelector('#i2r'); rb.style.clipPath = 'inset(0 100% 0 0)';
  const c = o.querySelector('#i2c'), W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rom = Uint8Array.from(atob(window.ZX48_ROM), ch => ch.charCodeAt(0));
  const tg = o.querySelector('#i2t').getContext('2d'); tg.fillStyle = '#000';
  const text = String.fromCharCode(127) + ' 1982 Sinclair Research Ltd';
  [...text].forEach((ch, i) => { const b = 0x3d00 + (ch.charCodeAt(0) - 32) * 8; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (rom[b + y] & (0x80 >> x)) tg.fillRect(8 + i * 8 + x, 176 + y, 1, 1); });
  const gg = o.querySelector('#i2g').getContext('2d'); gg.fillStyle = '#000';
  [['Remember', 72], ['the 80s?', 92]].forEach(([line, y0]) => [...line].forEach((ch, i) => { const b = 0x3d00 + (ch.charCodeAt(0) - 32) * 8; const x0 = 128 - line.length * 8 + i * 16; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (rom[b + y] & (0x80 >> x)) gg.fillRect(x0 + x * 2, y0 + y * 2, 2, 2); }));
  const paper = o.querySelector('#i2p');
  // quick 80s slides (drawn here, no pictures): 8 slides of 0.2375 s
  const sl = document.createElement('canvas'); sl.id = 'i2s'; sl.width = W; sl.height = H; sl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none'; o.appendChild(sl);
  const sg = sl.getContext('2d');
  const txtw = (txt, cx, cy, sc, col) => { sg.fillStyle = col; const w = txt.length * 8 * sc; [...txt].forEach((ch, i) => { const b = 0x3d00 + (ch.charCodeAt(0) - 32) * 8; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (rom[b + y] & (0x80 >> x)) sg.fillRect(Math.round(cx - w / 2 + (i * 8 + x) * sc), Math.round(cy + y * sc), sc, sc); }); };
  const R = (x, y, w, h, c) => { sg.fillStyle = c; sg.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const C = (x, y, r, c) => { sg.fillStyle = c; sg.beginPath(); sg.arc(x, y, r, 0, 7); sg.fill(); };
  const SL = [   // 80s things, nothing to do with computers; drawn from blocks
    ['#000', 'CUBE', (b, X, Y) => { ['#cd0000', '#fff', '#0000cd', '#00cd00', '#cdcd00', '#ff8800', '#fff', '#cd0000', '#00cd00'].forEach((c, i) => R(X + ((i % 3) * 9 - 13) * b, Y + (Math.floor(i / 3) * 9 - 13) * b, 8 * b, 8 * b, c)); }],
    ['#cd0000', 'BOOMBOX', (b, X, Y) => { R(X - 15 * b, Y - 8 * b, 30 * b, 17 * b, '#000'); R(X - 7 * b, Y - 12 * b, 14 * b, 2 * b, '#000'); R(X - 7 * b, Y - 11 * b, 2 * b, 3 * b, '#000'); R(X + 5 * b, Y - 11 * b, 2 * b, 3 * b, '#000'); for (const dx of [-9, 9]) { C(X + dx * b, Y + b, 5.5 * b, '#fff'); C(X + dx * b, Y + b, 3.2 * b, '#000'); C(X + dx * b, Y + b, 1.2 * b, '#fff'); } R(X - 3.5 * b, Y - 6 * b, 7 * b, 4 * b, '#fff'); R(X - 3 * b, Y + 1 * b, 6 * b, 2 * b, '#cd0000'); }],
    ['#cdcd00', 'HEADPHONES', (b, X, Y) => { sg.strokeStyle = '#000'; sg.lineWidth = 2.4 * b; sg.beginPath(); sg.arc(X, Y + 2 * b, 11 * b, Math.PI, 0); sg.stroke(); R(X - 15 * b, Y + 1 * b, 6 * b, 12 * b, '#000'); R(X + 9 * b, Y + 1 * b, 6 * b, 12 * b, '#000'); R(X - 13 * b, Y + 3 * b, 3 * b, 8 * b, '#cd0000'); R(X + 10 * b, Y + 3 * b, 3 * b, 8 * b, '#cd0000'); }],
    ['#00cd00', 'VIDEO', (b, X, Y) => { R(X - 15 * b, Y - 8 * b, 30 * b, 17 * b, '#000'); R(X - 11 * b, Y - 6 * b, 22 * b, 8 * b, '#fff'); R(X - 9 * b, Y - 4 * b, 18 * b, 2 * b, '#cd0000'); C(X - 6 * b, Y + 5 * b, 2 * b, '#fff'); C(X + 6 * b, Y + 5 * b, 2 * b, '#fff'); R(X - 4 * b, Y + 3 * b, 8 * b, 2 * b, '#444'); }],
    ['#cd00cd', 'PHONE', (b, X, Y) => { R(X - 13 * b, Y - 11 * b, 26 * b, 5 * b, '#000'); R(X - 15 * b, Y - 9 * b, 4 * b, 8 * b, '#000'); R(X + 11 * b, Y - 9 * b, 4 * b, 8 * b, '#000'); R(X - 11 * b, Y - 6 * b, 22 * b, 3 * b, '#000'); R(X - 12 * b, Y - 3 * b, 24 * b, 12 * b, '#000'); C(X, Y + 3 * b, 5 * b, '#fff'); for (let i = 0; i < 6; i++) C(X + Math.cos(i * 1.0 + .3) * 3.4 * b, Y + 3 * b + Math.sin(i * 1.0 + .3) * 3.4 * b, .8 * b, '#000'); }],
    ['#00cdcd', 'CAMERA', (b, X, Y) => { R(X - 13 * b, Y - 10 * b, 26 * b, 18 * b, '#000'); R(X - 12 * b, Y - 9 * b, 24 * b, 5 * b, '#fff'); C(X, Y + 0 * b, 6 * b, '#fff'); C(X, Y + 0 * b, 4 * b, '#000'); C(X - 1 * b, Y - 1 * b, 1.2 * b, '#fff'); R(X + 8 * b, Y - 11.5 * b, 4 * b, 2.5 * b, '#cd0000'); R(X - 9 * b, Y + 8 * b, 18 * b, 7 * b, '#fff'); R(X - 8 * b, Y + 9 * b, 16 * b, 5 * b, '#cdcd00'); }],
    ['#fff', 'SHADES', (b, X, Y) => { for (const dx of [-8, 8]) { sg.fillStyle = '#000'; sg.beginPath(); sg.moveTo(X + (dx - 7) * b, Y - 5 * b); sg.lineTo(X + (dx + 7) * b, Y - 5 * b); sg.lineTo(X + (dx + 5) * b, Y + 6 * b); sg.lineTo(X + (dx - 5) * b, Y + 6 * b); sg.fill(); R(X + (dx - 5) * b, Y - 3 * b, 10 * b, 5 * b, dx < 0 ? '#cd00cd' : '#00cdcd'); } R(X - 2 * b, Y - 4 * b, 4 * b, 2 * b, '#000'); R(X - 17 * b, Y - 5 * b, 4 * b, 2 * b, '#000'); R(X + 13 * b, Y - 5 * b, 4 * b, 2 * b, '#000'); }],
    ['#0000cd', 'SHUTTLE 1981', (b, X, Y) => { R(X - 3 * b, Y - 15 * b, 6 * b, 28 * b, '#ff8800'); sg.fillStyle = '#ff8800'; sg.beginPath(); sg.moveTo(X - 3 * b, Y - 15 * b); sg.lineTo(X, Y - 20 * b); sg.lineTo(X + 3 * b, Y - 15 * b); sg.fill(); for (const dx of [-6, 4]) { R(X + dx * b, Y - 8 * b, 2 * b, 21 * b, '#fff'); R(X + dx * b, Y - 10 * b, 2 * b, 2 * b, '#cd0000'); } R(X + 6.5 * b, Y - 6 * b, 4 * b, 17 * b, '#fff'); sg.fillStyle = '#fff'; sg.beginPath(); sg.moveTo(X + 6.5 * b, Y - 12 * b); sg.lineTo(X + 10.5 * b, Y - 6 * b); sg.lineTo(X + 6.5 * b, Y - 6 * b); sg.fill(); sg.beginPath(); sg.moveTo(X + 6.5 * b, Y + 11 * b); sg.lineTo(X + 14 * b, Y + 14 * b); sg.lineTo(X + 6.5 * b, Y + 14 * b); sg.fill(); }],
    // more candidates (index 8 and up are not used in the videos unless moved into the first eight)
    ['#cd0000', 'WALKMAN', (b, X, Y) => { R(X - 9 * b, Y - 12 * b, 18 * b, 25 * b, '#000'); R(X - 7 * b, Y - 10 * b, 14 * b, 8 * b, '#fff'); R(X - 5 * b, Y - 8 * b, 4 * b, 4 * b, '#000'); R(X + 1 * b, Y - 8 * b, 4 * b, 4 * b, '#000'); C(X - 3 * b, Y + 6 * b, 3 * b, '#fff'); C(X + 3 * b, Y + 6 * b, 3 * b, '#fff'); R(X - 6 * b, Y + 10 * b, 12 * b, 2 * b, '#cdcd00'); }],
    ['#0000cd', 'ROLLER SKATE', (b, X, Y) => { R(X - 13 * b, Y - 2 * b, 26 * b, 8 * b, '#fff'); R(X - 13 * b, Y - 12 * b, 12 * b, 11 * b, '#fff'); R(X - 13 * b, Y - 12 * b, 12 * b, 3 * b, '#cd0000'); R(X - 12 * b, Y + 6 * b, 24 * b, 2 * b, '#000'); for (const dx of [-9, -3, 4, 10]) C(X + dx * b, Y + 10 * b, 2.6 * b, dx < 0 ? '#cdcd00' : '#00cd00'); }],
    ['#cd0000', 'SODA CAN', (b, X, Y) => { R(X - 7 * b, Y - 13 * b, 14 * b, 26 * b, '#fff'); R(X - 7 * b, Y - 13 * b, 14 * b, 3 * b, '#999'); R(X - 7 * b, Y + 10 * b, 14 * b, 3 * b, '#999'); sg.fillStyle = '#cd0000'; sg.beginPath(); sg.moveTo(X - 7 * b, Y - 6 * b); sg.bezierCurveTo(X - 2 * b, Y - 1 * b, X + 2 * b, Y - 11 * b, X + 7 * b, Y - 5 * b); sg.lineTo(X + 7 * b, Y + 2 * b); sg.bezierCurveTo(X + 2 * b, Y - 4 * b, X - 2 * b, Y + 6 * b, X - 7 * b, Y + 1 * b); sg.fill(); R(X + 2 * b, Y - 16 * b, 3 * b, 3 * b, '#999'); }],
    ['#000', 'LAVA LAMP', (b, X, Y) => { sg.fillStyle = '#cd00cd'; sg.beginPath(); sg.moveTo(X - 4 * b, Y - 13 * b); sg.lineTo(X + 4 * b, Y - 13 * b); sg.lineTo(X + 7 * b, Y + 9 * b); sg.lineTo(X - 7 * b, Y + 9 * b); sg.fill(); C(X - 1 * b, Y + 5 * b, 4 * b, '#ff8800'); C(X + 1 * b, Y - 3 * b, 3 * b, '#ff8800'); C(X - 2 * b, Y - 8 * b, 2 * b, '#ff8800'); R(X - 3 * b, Y - 17 * b, 6 * b, 4 * b, '#999'); R(X - 8 * b, Y + 9 * b, 16 * b, 6 * b, '#999'); }],
    ['#00cdcd', 'DIGITAL WATCH', (b, X, Y) => { R(X - 7 * b, Y - 17 * b, 14 * b, 8 * b, '#000'); R(X - 7 * b, Y + 9 * b, 14 * b, 8 * b, '#000'); R(X - 11 * b, Y - 9 * b, 22 * b, 18 * b, '#000'); R(X - 8 * b, Y - 6 * b, 16 * b, 12 * b, '#9bd'); const d = (x0, rows) => rows.forEach(([x, y, w, h]) => R(X + (x0 + x) * b, Y + (y - 3) * b, w * b, h * b, '#000')); d(-6, [[0, 0, 3, 1], [2, 1, 1, 2], [0, 3, 3, 1]]); d(-1, [[0, 0, 3, 1], [0, 1, 1, 2], [0, 3, 3, 1], [2, 1, 1, 0]]); R(X + 3.5 * b, Y - 2 * b, b, b, '#000'); R(X + 3.5 * b, Y + 1 * b, b, b, '#000'); }],
    ['#cdcd00', 'CD', (b, X, Y) => { C(X, Y, 13 * b, '#ccc'); C(X, Y, 9 * b, '#fff'); sg.fillStyle = '#cd00cd'; sg.beginPath(); sg.moveTo(X, Y); sg.arc(X, Y, 9 * b, -.6, .5); sg.fill(); sg.fillStyle = '#00cdcd'; sg.beginPath(); sg.moveTo(X, Y); sg.arc(X, Y, 9 * b, 2.5, 3.6); sg.fill(); C(X, Y, 3.2 * b, '#cdcd00'); C(X, Y, 1.4 * b, '#ccc'); }],
    ['#00cd00', 'SKATEBOARD', (b, X, Y) => { sg.fillStyle = '#000'; sg.beginPath(); sg.moveTo(X - 17 * b, Y - 3 * b); sg.lineTo(X - 14 * b, Y + 2 * b); sg.lineTo(X + 14 * b, Y + 2 * b); sg.lineTo(X + 17 * b, Y - 3 * b); sg.lineTo(X + 17 * b, Y); sg.lineTo(X + 14 * b, Y + 5 * b); sg.lineTo(X - 14 * b, Y + 5 * b); sg.lineTo(X - 17 * b, Y); sg.fill(); R(X - 6 * b, Y + 2 * b, 12 * b, 3 * b, '#cd0000'); for (const dx of [-10, 10]) { R(X + (dx - 2) * b, Y + 5 * b, 4 * b, b, '#999'); C(X + dx * b, Y + 8 * b, 3 * b, '#fff'); } }],
    ['#0000cd', 'HEART', (b, X, Y) => { ['..####....####..', '.######..######.', '################', '################', '################', '.##############.', '..############..', '...##########...', '....########....', '.....######.....', '......####......', '.......##.......'].forEach((r, y) => [...r].forEach((c, x) => { if (c == '#') R(X + (x - 8) * b * 1.5, Y + (y - 7) * b * 1.5, b * 1.5, b * 1.5, '#cd00cd'); })); }],
  ];
  window.__slide = k => { sl.style.display = ''; slide(k); };
  const slide = k => { const [bg, label, draw] = SL[k]; sg.fillStyle = bg; sg.fillRect(0, 0, W, H); const b = Math.round(Math.min(W, H) / 40); draw(b, W / 2, H * .38); txtw(label, W / 2, H * .78, Math.round(b * .55), bg == '#fff' || bg == '#cdcd00' || bg == '#00cdcd' || bg == '#00cd00' ? '#000' : '#fff'); };
  window.__i2 = t => {
    // border
    sl.style.display = t < P.slides ? '' : 'none'; if (t < P.slides) slide(Math.floor(t / (P.slides / 8)));
    const copy = t < P.copy; paper.style.background = copy ? '#fff' : '#000'; o.querySelector('#i2t').style.display = copy ? '' : 'none'; o.querySelector('#i2g').style.display = copy && t >= P.tag ? '' : 'none'; o.querySelector('#i2t').style.visibility = t >= P.cr ? 'visible' : 'hidden';
    let tone = t >= P.copy && t < P.tone, data = t >= P.tone && t < P.data;
    g.clearRect(0, 0, W, H);
    if (tone || data) {
      let y = 0, k = 0; seed = 7 + Math.floor(t * 30);
      while (y < H) {
        let h = tone ? 14 * (W > 1000 ? 1.6 : 1) : 2 + Math.floor(rnd() * 8) * (W > 1000 ? 1.6 : 1);
        g.fillStyle = tone ? (k % 2 ? '#00cdcd' : '#cd0000') : (rnd() < .5 ? '#0000cd' : '#cdcd00');
        g.fillRect(0, y, W, h); y += h; k++;
      }
    } else { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
    // logo loading in rows (8 rows per step)
    const f = Math.max(0, Math.min(1, (t - P.tone) / (P.data - P.tone)));
    const rows = Math.round(f * 24) / 24;
    o.querySelector('#i2l').style.clipPath = 'inset(0 0 ' + (100 - rows * 100) + '% 0)';
    const r = Math.max(0, Math.min(1, (t - P.data) / P.rb));
    rb.style.clipPath = 'inset(0 ' + (100 - r * 100) + '% 0 0)';
    o.style.opacity = t > P.end - .3 ? Math.max(0, (P.end - t) / .3) : 1;
  };
  window.__i2(0);
  window.__i2start = () => { const t0 = performance.now(); const loop = () => { const t = (performance.now() - t0) / 1000; window.__i2(t); if (t < P.end) requestAnimationFrame(loop); }; loop(); };
})()`;
if (require.main === module) {
  const {run,S}=require('./lib');
  const which=process.argv[2]||'mock';
  (async()=>{
    for (const [n,V,O] of [['L',{width:1920,height:1080},{}],['P',{width:540,height:960},{mobile:1}]]) {
      await run('i2-'+n,V,async p=>{
        await p.evaluate(exports.INSTALL);
        if(which==='mock'){
          for (const t of [0.1,0.35,0.6,0.85,1.1,1.35,1.6,1.8,2.6,3.6,5.5,6.9]) { await p.evaluate(t=>window.__i2(t),t); await p.screenshot({path:S+`m2-${n}-${t}.png`}); }
        } else { await p.evaluate(()=>window.__i2start()); await p.waitForTimeout(7600); }
      },{...O,timeline:1,q:'?timeline'});
    }
  })();
}
