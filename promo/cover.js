// Cover pictures for the 9:16 videos (1080x1920), made from the intro's own drawing code (intro2.js).
// A: white screen, black paper with the zeddesk title and rainbow, the tag below.  B: tape stripes all around.
// Keep the words in the middle 3:4 (TikTok's profile grid crops the cover to 3:4).
const {run,S}=require('./lib');
const {INSTALL}=require('./intro2');
const TXT=`(window.__txt = (str, cx, cy, sc, col, bg) => {
  const rom = Uint8Array.from(atob(window.ZX48_ROM), ch => ch.charCodeAt(0));
  const w = str.length * 8 * sc, c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight;
  c.style.cssText = 'position:fixed;inset:0;z-index:100000;pointer-events:none'; document.body.appendChild(c);
  const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(cx - w / 2 - 2 * sc, cy - 2 * sc, w + 4 * sc, 12 * sc); }
  g.fillStyle = col; [...str].forEach((ch, i) => { const b = 0x3d00 + (ch.charCodeAt(0) - 32) * 8; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (rom[b + y] & (0x80 >> x)) g.fillRect(Math.round(cx - w / 2 + (i * 8 + x) * sc), Math.round(cy + y * sc), sc, sc); });
})`;
(async()=>{
  await run('cover-A',{width:540,height:960},async p=>{
    await p.evaluate(()=>{window.__P={slides:1.9,tag:1.9,cr:3.3,copy:4.1,tone:4.8,data:6.4,rb:.7,end:60};});
    await p.evaluate(INSTALL); await p.evaluate(()=>window.__i2(7.2));
    await p.evaluate(TXT); await p.evaluate(()=>{window.__txt('Remember',270,140,5,'#000');window.__txt('the 80s?',270,195,5,'#000');window.__txt('Sinclair computers',270,740,2.5,'#000');window.__txt('in your browser',270,772,2.5,'#000');});
    await p.screenshot({path:S+'cover-A.png'});
  },{timeline:1,q:'?timeline',dsf:2});
  await run('cover-B',{width:540,height:960},async p=>{
    await p.evaluate(()=>{window.__P={slides:1.9,tag:1.9,cr:3.3,copy:4.1,tone:4.8,data:6.4,rb:.7,end:60};});
    await p.evaluate(INSTALL); await p.evaluate(()=>{window.__i2(6.38);document.querySelector('#i2r').style.clipPath='none';document.querySelector('#i2l').style.clipPath='none';});
    await p.evaluate(TXT); await p.evaluate(()=>{window.__txt('REMEMBER',270,160,6,'#fff','#000');window.__txt('THE 80s?',270,225,6,'#fff','#000');window.__txt('FREE IN YOUR BROWSER',270,760,2.4,'#fff','#000');});
    await p.screenshot({path:S+'cover-B.png'});
  },{timeline:1,q:'?timeline',dsf:2});
})();
