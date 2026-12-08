// Intro 2: full screen, no TV. Tape stripes fill the screen (red/cyan = tone, blue/yellow = data) and the zeddesk title
// "loads" into the middle in rows, like a Spectrum loading screen; then the rainbow stripes slide in under it.
// Phases (seconds): white screen with the copyright line 0-2.0 (the tag "Remember the 80s?" shows from 0.3), tape tone 2.0-2.7,
// data 2.7-4.3 (the title loads in rows), rainbow stripes 4.3-5.0 (fade over the last 0.3). Text is drawn with the Spectrum's own ROM font (window.ZX48_ROM, char 127 = the (c) sign).
exports.INSTALL = `(() => {
  const P = window.__P || { slides: 1.9, tag: 1.9, cr: 3.3, copy: 4.1, tone: 4.8, data: 6.4, rb: 0.7, end: 7.1 };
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
  // quick 80s slides (drawn here, no pictures): 10 slides of 0.19 s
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
    // events, plain silhouettes (no real people) and patterns: candidates, index 16 and up
    ['#000', 'HALLEY 1986', (b, X, Y) => { for (const [x, y] of [[-16, -12], [14, -14], [-10, 10], [17, 6], [-3, -16]]) R(X + x * b, Y + y * b, b, b, '#fff'); [['#00cdcd', 0], ['#fff', 1.6], ['#cdcd00', 3.2]].forEach(([c, o]) => { sg.strokeStyle = c; sg.lineWidth = 1.6 * b; sg.beginPath(); sg.moveTo(X + 5 * b, Y - 3 * b + o * b); sg.lineTo(X - 20 * b, Y + 12 * b + o * b * 2.2); sg.stroke(); }); C(X + 5 * b, Y - 3 * b, 4.5 * b, '#fff'); }],
    ['#0000cd', 'BERLIN 1989', (b, X, Y) => { for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const gap = (r > 1 && r < 5 && c > 2 && c < 5); if (!gap) R(X + (c * 4 - 16) * b + (r % 2 ? 2 * b : 0), Y + (r * 3.2 - 9) * b, 3.6 * b, 2.8 * b, '#ccc'); } R(X - 5 * b, Y - 1 * b, 10 * b, 8 * b, '#0000cd'); R(X - 1 * b, Y + 3 * b, 2 * b, 6 * b, '#cdcd00'); }],
    ['#cd0000', 'CROWN 1981', (b, X, Y) => { sg.fillStyle = '#cdcd00'; sg.beginPath(); sg.moveTo(X - 13 * b, Y + 8 * b); sg.lineTo(X - 15 * b, Y - 8 * b); sg.lineTo(X - 7 * b, Y - 1 * b); sg.lineTo(X, Y - 11 * b); sg.lineTo(X + 7 * b, Y - 1 * b); sg.lineTo(X + 15 * b, Y - 8 * b); sg.lineTo(X + 13 * b, Y + 8 * b); sg.fill(); R(X - 13 * b, Y + 8 * b, 26 * b, 3 * b, '#fff'); for (const [dx, c] of [[-8, '#0000cd'], [0, '#00cd00'], [8, '#0000cd']]) C(X + dx * b, Y + 3 * b, 2 * b, c); for (const dx of [-15, 0, 15]) C(X + dx * b, dx ? Y - 8 * b : Y - 11 * b, 1.4 * b, '#fff'); }],
    ['#cd00cd', 'LIVE AID 1985', (b, X, Y) => { for (const [dx, c] of [[-14, '#cdcd00'], [0, '#00cdcd'], [14, '#fff']]) { sg.fillStyle = c; sg.globalAlpha = .75; sg.beginPath(); sg.moveTo(X + dx * b, Y - 18 * b); sg.lineTo(X + (dx - 7) * b, Y + 12 * b); sg.lineTo(X + (dx + 7) * b, Y + 12 * b); sg.fill(); sg.globalAlpha = 1; } R(X - b, Y - 3 * b, 2 * b, 15 * b, '#000'); C(X, Y - 5 * b, 3.4 * b, '#000'); R(X - 7 * b, Y + 12 * b, 14 * b, 2 * b, '#000'); }],
    ['#cdcd00', 'PUNK', (b, X, Y) => { sg.fillStyle = '#000'; sg.beginPath(); sg.moveTo(X - 6 * b, Y + 14 * b); sg.lineTo(X - 7 * b, Y + 2 * b); sg.lineTo(X - 9 * b, Y - 6 * b); sg.lineTo(X - 4 * b, Y - 12 * b); sg.lineTo(X + 5 * b, Y - 11 * b); sg.lineTo(X + 9 * b, Y - 4 * b); sg.lineTo(X + 12 * b, Y - 1 * b); sg.lineTo(X + 8 * b, Y + 1 * b); sg.lineTo(X + 8 * b, Y + 5 * b); sg.lineTo(X + 4 * b, Y + 8 * b); sg.lineTo(X + 5 * b, Y + 14 * b); sg.fill(); for (let i = 0; i < 6; i++) { sg.fillStyle = i % 2 ? '#cd0000' : '#cd00cd'; sg.beginPath(); const x0 = X - 6 * b + i * 2.4 * b; sg.moveTo(x0, Y - 11 * b + (i > 2 ? i - 2 : 0) * .6 * b); sg.lineTo(x0 + 1.2 * b, Y - 20 * b + Math.abs(i - 2.5) * 1.4 * b); sg.lineTo(x0 + 2.4 * b, Y - 11 * b + (i > 2 ? i - 2 : 0) * .6 * b); sg.fill(); } }],
    ['#00cd00', 'BREAKDANCE', (b, X, Y) => { sg.strokeStyle = '#000'; sg.lineCap = 'round'; sg.lineWidth = 3 * b; const L = (x1, y1, x2, y2) => { sg.beginPath(); sg.moveTo(X + x1 * b, Y + y1 * b); sg.lineTo(X + x2 * b, Y + y2 * b); sg.stroke(); }; L(-2, 5, -2, 12); L(-2, 5, -9, 11); L(-2, 5, 3, -3); L(3, -3, 9, 0); L(3, -3, -3, -8); L(3, -3, 8, -12); C(X + 12 * b, Y + 2 * b, 3 * b, '#000'); C(X - 10 * b, Y - 8 * b, 3 * b, '#000'); R(X - 16 * b, Y + 13 * b, 30 * b, b, '#000'); }],
    ['#00cdcd', 'AEROBICS', (b, X, Y) => { sg.strokeStyle = '#000'; sg.lineCap = 'round'; sg.lineWidth = 2.6 * b; const L = (x1, y1, x2, y2, c) => { sg.strokeStyle = c || '#000'; sg.beginPath(); sg.moveTo(X + x1 * b, Y + y1 * b); sg.lineTo(X + x2 * b, Y + y2 * b); sg.stroke(); }; L(0, -6, 0, 3); L(0, -4, -9, -10); L(0, -4, 9, -10); L(0, 3, -5, 12); L(0, 3, 5, 12); L(-4, 8, -5, 12, '#cd00cd'); L(4, 8, 5, 12, '#cd00cd'); C(X, Y - 10 * b, 3.4 * b, '#000'); R(X - 3.6 * b, Y - 12 * b, 7.2 * b, 1.6 * b, '#cd0000'); }],
    ['#cd0000', 'BIG HAIR', (b, X, Y) => { C(X, Y - 5 * b, 12 * b, '#000'); C(X - 8 * b, Y - 1 * b, 7 * b, '#000'); C(X + 8 * b, Y - 1 * b, 7 * b, '#000'); R(X - 5 * b, Y + 2 * b, 10 * b, 13 * b, '#000'); R(X - 3 * b, Y - 1 * b, 6 * b, 6 * b, '#cdcd00'); C(X - 1.5 * b, Y + 1.5 * b, .6 * b, '#000'); C(X + 1.5 * b, Y + 1.5 * b, .6 * b, '#000'); R(X + 11 * b, Y - 12 * b, 5 * b, 2 * b, '#cd00cd'); }],
    ['#000', 'NEON', (b, X, Y) => { [['#cd00cd', -14, -4], ['#00cdcd', -3, 3], ['#cdcd00', 8, -6]].forEach(([c, x, y]) => { sg.fillStyle = c; sg.beginPath(); sg.moveTo(X + x * b, Y + (y - 8) * b); sg.lineTo(X + (x + 8) * b, Y + (y + 6) * b); sg.lineTo(X + (x - 8) * b, Y + (y + 6) * b); sg.fill(); }); sg.strokeStyle = '#fff'; sg.lineWidth = b; sg.beginPath(); for (let i = 0; i < 12; i++) sg.lineTo(X + (-17 + i * 3) * b, Y + (13 + (i % 2) * 3) * b); sg.stroke(); R(X + 10 * b, Y - 14 * b, 5 * b, 5 * b, '#00cd00'); }],
    ['#cd00cd', 'PALM SUNSET', (b, X, Y) => { C(X + 4 * b, Y + 2 * b, 11 * b, '#cdcd00'); for (let i = 0; i < 5; i++) R(X - 8 * b, Y + (2 + i * 2.2) * b, 24 * b, (.4 + i * .35) * b, '#cd00cd'); R(X - 20 * b, Y + 12 * b, 40 * b, 3 * b, '#000'); sg.strokeStyle = '#000'; sg.lineWidth = 1.6 * b; sg.beginPath(); sg.moveTo(X - 9 * b, Y + 12 * b); sg.quadraticCurveTo(X - 7 * b, Y - 2 * b, X - 11 * b, Y - 11 * b); sg.stroke(); for (const [dx, dy] of [[-8, -5], [-9, -1], [-1, -3], [4, -9]]) { sg.beginPath(); sg.moveTo(X - 11 * b, Y - 11 * b); sg.quadraticCurveTo(X - 11 * b + dx * b, Y - 11 * b + dy * b - 3 * b, X - 11 * b + dx * 1.6 * b, Y - 11 * b + dy * b + 2 * b); sg.stroke(); } }],
    // silhouettes, second try (index 26 and up)
    ['#cdcd00', 'PUNK', (b, X, Y) => { const P = (pts, c) => { sg.fillStyle = c; sg.beginPath(); pts.forEach(([x, y], i) => sg[i ? 'lineTo' : 'moveTo'](X + x * b, Y + y * b)); sg.fill(); };
      P([[-14, 18], [-13, 10], [-6, 7], [-7, 2], [-9, -3], [-8, -9], [-3, -13], [3, -13], [7, -9], [8, -5], [12, -1], [9, 1], [10, 3], [8, 4], [8, 7], [5, 10], [5, 13], [14, 15], [15, 18]], '#000');
      [['#cd0000', -7, 6], ['#cd00cd', -5, 8], ['#cd0000', -3, 11], ['#cd00cd', -1, 11], ['#cd0000', 1, 10], ['#cd00cd', 3, 8], ['#cd0000', 5, 5]].forEach(([c, x, h], i) => P([[x - 1.2, -12 + Math.abs(x) * .15], [x + .4, -12 - h - 5], [x + 2, -12 + Math.abs(x) * .15]], c));
      C(X - 1 * b, Y + 5 * b, 1.1 * b, '#cdcd00'); for (const x of [-12, -9, 8, 11]) R(X + x * b, Y + 14 * b, 1.4 * b, 1.4 * b, '#cdcd00'); }],
    ['#00cd00', 'BREAKDANCE', (b, X, Y) => { const T = (x1, y1, x2, y2, w) => { sg.strokeStyle = '#000'; sg.lineCap = 'round'; sg.lineWidth = w * b; sg.beginPath(); sg.moveTo(X + x1 * b, Y + y1 * b); sg.lineTo(X + x2 * b, Y + y2 * b); sg.stroke(); };
      R(X - 18 * b, Y + 14 * b, 36 * b, b, '#000'); C(X, Y + 11 * b, 3 * b, '#000'); T(0, 8, 0, -3, 5); T(0, -3, -11, -13, 3.2); T(0, -3, 10, -13, 3.2); T(0, 3, -9, 11, 2.4); T(0, 3, 9, 11, 2.4);
      sg.strokeStyle = '#fff'; sg.lineWidth = .9 * b; sg.beginPath(); sg.arc(X, Y + 11 * b, 8 * b, .3, 1.5); sg.stroke(); sg.beginPath(); sg.arc(X, Y + 11 * b, 8 * b, 3.5, 4.7); sg.stroke(); }],
    ['#00cdcd', 'AEROBICS', (b, X, Y) => { const T = (x1, y1, x2, y2, w, c) => { sg.strokeStyle = c || '#000'; sg.lineCap = 'round'; sg.lineWidth = w * b; sg.beginPath(); sg.moveTo(X + x1 * b, Y + y1 * b); sg.lineTo(X + x2 * b, Y + y2 * b); sg.stroke(); };
      T(0, -4, 0, 4, 5); T(-1, -5, -10, -13, 2.2); T(1, -5, 10, -13, 2.2); T(-1, 4, -4, 14, 2.6); T(1, 4, 13, 8, 2.6); T(1, 4, 13, 8, 2.6); T(9, 7, 13, 8, 3.4, '#cd00cd'); T(-3, 10, -4, 14, 3.4, '#cd00cd'); C(X, Y - 11 * b, 3.6 * b, '#000'); R(X - 4 * b, Y - 12.4 * b, 8 * b, 1.6 * b, '#cd0000'); T(-8, -10, -10.5, -12, 1, '#fff'); }],
    ['#cd0000', 'BIG HAIR', (b, X, Y) => { const P = (pts, c) => { sg.fillStyle = c; sg.beginPath(); pts.forEach(([x, y], i) => sg[i ? 'lineTo' : 'moveTo'](X + x * b, Y + y * b)); sg.fill(); };
      for (const [dx, dy, r] of [[-5, -8, 9], [-11, -2, 7], [-2, -13, 8], [4, -11, 6], [-9, -10, 7], [-13, 4, 5]]) C(X + dx * b, Y + dy * b, r * b, '#000');
      P([[-8, 18], [-7, 8], [-3, 6], [-3, 0], [1, -5], [6, -4], [8, -1], [11, 2], [8, 3], [8, 7], [5, 9], [6, 12], [15, 15], [15, 18]], '#000'); R(X - 1 * b, Y - 5 * b, 7 * b, 1.4 * b, '#cd00cd'); R(X + 5 * b, Y - 18 * b, 3 * b, 1.4 * b, '#fff'); R(X + 10 * b, Y - 15 * b, 1.4 * b, 3 * b, '#fff'); }],
    ['#cd00cd', 'KEYTAR', (b, X, Y) => { const T = (x1, y1, x2, y2, w, c) => { sg.strokeStyle = c || '#000'; sg.lineCap = 'round'; sg.lineWidth = w * b; sg.beginPath(); sg.moveTo(X + x1 * b, Y + y1 * b); sg.lineTo(X + x2 * b, Y + y2 * b); sg.stroke(); };
      T(0, -4, 0, 5, 5); T(0, 5, -3, 15, 2.6); T(0, 5, 4, 15, 2.6); T(-1, -5, -8, 3, 2.2); T(1, -5, 8, 0, 2.2); C(X, Y - 10 * b, 3.6 * b, '#000'); for (let i = 0; i < 6; i++) { sg.fillStyle = '#fff'; } T(-15, 5, 15, -4, 3.4, '#000'); for (let i = 0; i < 9; i++) T(-12 + i * 3.2, 4.1 - i * .9, -12 + i * 3.2, 3.2 - i * .9, 1.2, '#fff'); }],
    ['#0000cd', 'ROLLER DISCO', (b, X, Y) => { const T = (x1, y1, x2, y2, w, c) => { sg.strokeStyle = c || '#000'; sg.lineCap = 'round'; sg.lineWidth = w * b; sg.beginPath(); sg.moveTo(X + x1 * b, Y + y1 * b); sg.lineTo(X + x2 * b, Y + y2 * b); sg.stroke(); };
      T(0, -4, 1, 4, 5); T(0, -4, -10, -9, 2.2); T(0, -4, 9, -1, 2.2); T(1, 4, -6, 11, 2.6); T(1, 4, 9, 9, 2.6); C(X, Y - 10 * b, 3.6 * b, '#000'); for (const [x, y] of [[-8, 13], [-4, 13], [9, 12], [13, 12]]) C(X + x * b, Y + y * b, 1.7 * b, '#cdcd00'); R(X - 18 * b, Y + 15 * b, 36 * b, b, '#fff'); C(X + 12 * b, Y - 13 * b, 3 * b, '#fff'); for (let i = 0; i < 8; i++) R(X + (9 + Math.cos(i * .8) * 5) * b, Y + (-13 + Math.sin(i * .8) * 5) * b, .8 * b, .8 * b, '#cdcd00'); }],
  ];
  window.__slide = k => { sl.style.display = ''; slide(SL[k]); };
  const ORDER = ['CUBE', 'PUNK', 'BOOMBOX', 'SHUTTLE', 'BREAKDANCE', 'BERLIN', 'KEYTAR', 'HALLEY', 'ROLLER DISCO', 'PALM'];   // the ten used, in this order
  const SEL = ORDER.map(l => [...SL].reverse().find(e => e[1].startsWith(l)));
  const slide = e => { const [bg, label, draw] = e; sg.fillStyle = bg; sg.fillRect(0, 0, W, H); const b = Math.round(Math.min(W, H) / 40); const sc = /PUNK|BIG HAIR|BREAKDANCE|AEROBICS|KEYTAR|ROLLER/.test(label) ? .72 : 1; draw(b * sc, W / 2, H * (sc < 1 ? .45 : .38)); txtw(label, W / 2, H * .78, Math.max(2, Math.min(Math.round(b * .55), Math.floor(W * .9 / (label.length * 8)))), bg == '#fff' || bg == '#cdcd00' || bg == '#00cdcd' || bg == '#00cd00' ? '#000' : '#fff'); };
  window.__i2 = t => {
    // border
    sl.style.display = t < P.slides ? '' : 'none'; if (t < P.slides) slide(SEL[Math.min(SEL.length - 1, Math.floor(t / (P.slides / SEL.length)))]);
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
        if(process.env.TIKTOK) await p.evaluate(()=>{window.__P={ slides: 1.5, tag: 1.5, cr: 2.7, copy: 3.1, tone: 3.6, data: 4.7, rb: 0.5, end: 5.2 };});
        await p.evaluate(exports.INSTALL);
        if(which==='mock'){
          for (const t of [0.1,0.29,0.48,0.67,0.86,1.05,1.24,1.43,1.62,1.8,2.6,3.6,5.5,6.9]) { await p.evaluate(t=>window.__i2(t),t); await p.screenshot({path:S+`m2-${n}-${t}.png`}); }
        } else { await p.evaluate(()=>window.__i2start()); await p.waitForTimeout(process.env.TIKTOK?5800:7600); }
      },{...O,timeline:1,q:'?timeline'});
    }
  })();
}
