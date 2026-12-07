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
  const SL = [
    ['#0000cd', 'ARCADE', (b, X, Y) => { ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'].forEach((r, y) => [...r].forEach((c, x) => { if (c == '#') { sg.fillStyle = '#fff'; sg.fillRect(X + (x - 5.5) * b, Y + (y - 4) * b, b, b); } })); }],
    ['#cd0000', 'TAPE', (b, X, Y) => { sg.fillStyle = '#fff'; sg.fillRect(X - 14 * b, Y - 8 * b, 28 * b, 18 * b); sg.fillStyle = '#000'; sg.fillRect(X - 12 * b, Y - 6 * b, 24 * b, 7 * b); sg.fillStyle = '#fff'; sg.fillRect(X - 8 * b, Y - 4 * b, 16 * b, 3 * b); for (const dx of [-7, 7]) { sg.fillStyle = '#000'; sg.fillRect(X + (dx - 3) * b, Y + 2 * b, 6 * b, 6 * b); sg.fillStyle = '#fff'; sg.fillRect(X + (dx - 1) * b, Y + 4 * b, 2 * b, 2 * b); } }],
    ['#cdcd00', 'JOYSTICK', (b, X, Y) => { sg.fillStyle = '#000'; sg.fillRect(X - 12 * b, Y + 4 * b, 24 * b, 6 * b); sg.fillRect(X - b, Y - 8 * b, 2 * b, 13 * b); sg.fillStyle = '#cd0000'; sg.fillRect(X - 4 * b, Y - 14 * b, 8 * b, 8 * b); sg.fillRect(X - 10 * b, Y + 1 * b, 4 * b, 3 * b); sg.fillRect(X + 6 * b, Y + 1 * b, 4 * b, 3 * b); }],
    ['#00cd00', 'DISK', (b, X, Y) => { sg.fillStyle = '#000'; sg.fillRect(X - 12 * b, Y - 12 * b, 24 * b, 24 * b); sg.fillStyle = '#ccc'; sg.fillRect(X - 7 * b, Y - 12 * b, 14 * b, 9 * b); sg.fillStyle = '#000'; sg.fillRect(X + 2 * b, Y - 11 * b, 3 * b, 7 * b); sg.fillStyle = '#fff'; sg.fillRect(X - 9 * b, Y + 1 * b, 18 * b, 10 * b); }],
    ['#cd00cd', 'TV', (b, X, Y) => { sg.fillStyle = '#fff'; sg.fillRect(X - 14 * b, Y - 9 * b, 28 * b, 20 * b); sg.fillStyle = '#000'; sg.fillRect(X - 11 * b, Y - 7 * b, 20 * b, 15 * b); sg.fillStyle = '#fff'; sg.fillRect(X + 11 * b, Y - 4 * b, 2 * b, 2 * b); sg.fillRect(X + 11 * b, Y, 2 * b, 2 * b); sg.fillStyle = '#000'; for (let i = 0; i < 7; i++) { sg.fillRect(X - (2 + i) * b - 0 + 2 * b, Y - (10 + i) * b, b, b); sg.fillRect(X + (2 + i) * b, Y - (10 + i) * b, b, b); } }],
    ['#000', 'CUBE', (b, X, Y) => { const cs = ['#cd0000', '#fff', '#0000cd', '#00cd00', '#cdcd00', '#ff8800', '#fff', '#cd0000', '#00cd00']; cs.forEach((c, i) => { sg.fillStyle = c; sg.fillRect(X + ((i % 3) * 9 - 13) * b, Y + (Math.floor(i / 3) * 9 - 13) * b, 8 * b, 8 * b); }); }],
    ['#00cdcd', '1980', (b, X, Y) => { txtw('ZX', X, Y - 8 * b, Math.round(b * 2.6), '#000'); }],
    ['#fff', '1987', (b, X, Y) => { ['#d9281d', '#f5cf12', '#4dae3e', '#28a7b8'].forEach((c, i) => { sg.fillStyle = c; sg.beginPath(); const x0 = X - 14 * b + i * 7 * b, y1 = Y + 8 * b; sg.moveTo(x0 + 10 * b, Y - 10 * b); sg.lineTo(x0 + 17 * b, Y - 10 * b); sg.lineTo(x0 + 7 * b, y1); sg.lineTo(x0, y1); sg.fill(); }); }],
  ];
  const slide = k => { const [bg, label, draw] = SL[k]; sg.fillStyle = bg; sg.fillRect(0, 0, W, H); const b = Math.round(Math.min(W, H) / 40); draw(b * (k == 0 ? 1.8 : 1), W / 2, H * (k == 0 ? .42 : .38)); txtw(label, W / 2, H * .78, Math.round(b * .55), bg == '#fff' || bg == '#cdcd00' || bg == '#00cdcd' ? '#000' : '#fff'); };
  window.__i2 = t => {
    // border
    sl.style.display = t < P.slides ? '' : 'none'; if (t < P.slides) slide(Math.floor(t / (P.slides / SL.length)));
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
