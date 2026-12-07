// Intro 2: full screen, no TV. Tape stripes fill the screen (red/cyan = tone, blue/yellow = data) and the zeddesk title
// "loads" into the middle in rows, like a Spectrum loading screen; then the rainbow stripes slide in under it.
// Used by intro2.js (recording) and by the mock frames. Phases (seconds): tone 0-1.2, data 1.2-3.4, rainbow 3.4-4.2.
exports.INSTALL = `(() => {
  const P = { tone: 1.2, data: 3.4, end: 4.4 };
  const o = document.createElement('div'); o.id = 'intro2';
  o.style.cssText = 'position:fixed;inset:0;z-index:99997;background:#fff;overflow:hidden';
  const port = innerHeight > innerWidth;
  const ph = port ? innerWidth * .84 * 3 / 4 : innerHeight * .8, pw = ph * 4 / 3;
  o.innerHTML = '<canvas id="i2c" style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
    '<div id="i2p" style="position:absolute;left:50%;top:50%;width:' + pw + 'px;height:' + ph + 'px;margin:' + (-ph / 2) + 'px 0 0 ' + (-pw / 2) + 'px;background:#000;overflow:hidden">' +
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
  window.__i2 = t => {
    // border
    let tone = t < P.tone, data = t >= P.tone && t < P.data;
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
    const r = Math.max(0, Math.min(1, (t - P.data) / .8));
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
          for (const t of [0.5,1.9,2.8,4.2]) { await p.evaluate(t=>window.__i2(t),t); await p.screenshot({path:S+`m2-${n}-${t}.png`}); }
        } else { await p.evaluate(()=>window.__i2start()); await p.waitForTimeout(5200); }
      },{...O,timeline:1,q:'?timeline'});
    }
  })();
}
