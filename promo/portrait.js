const {run,cap,S}=require('./lib');
const V={width:540,height:960};
const O={mobile:1};
const which=process.argv[2];
const sc={
 async a(){await run('po-a',V,async p=>{
   await cap(p,'Zeddesk',3000,1);await cap(p,'Eight Sinclair computers.',3000,1);
   await p.evaluate(()=>{const c=document.querySelector('.tlin')||document.querySelector('.tlbox').parentElement;});
   const b=p.locator('.tlbox[data-box="spec48"]');await b.scrollIntoViewIfNeeded();await p.waitForTimeout(1500);
   await cap(p,'Open the box.',500,1);await b.tap();await p.waitForTimeout(10500);
   await cap(p,'',300,1);},{...O,timeline:1,q:'?timeline'});},
 async b(){await run('po-b',V,async p=>{
   await cap(p,'Your computer, on your desk.',3500,1);
   await cap(p,'Tap to type.',300,1);
   await p.waitForTimeout(2000);
   const g=p.locator('.glass48');await cap(p,'Look closer.',200,1);await g.tap().catch(()=>{});await p.waitForTimeout(5000);
   await cap(p,'',300,1);},O);},
 async c(){await run('po-c',V,async p=>{
   await cap(p,'Classic games, loaded from tape.',300,1);
   await p.locator('.glass48').tap().catch(()=>{});await p.waitForTimeout(3000);
   await p.keyboard.press('F9');await p.waitForTimeout(400);
   await p.keyboard.press('F2');await p.waitForTimeout(1200);
   await p.keyboard.type('manic miner 4',{delay:100});await p.keyboard.press('Enter');
   await p.waitForTimeout(4000);await p.keyboard.press('Enter');await p.waitForTimeout(2000);
   await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.waitForTimeout(500);
   await p.keyboard.press('Enter');
   await cap(p,'Real tape loading. Turn the sound up!',300,1);
   await p.waitForTimeout(25000);
   await p.keyboard.press('F9');await p.keyboard.press('F9');await cap(p,'',300,1);
   await p.waitForTimeout(4000);
   for(const k of ['Digit1','Enter','Space']){await p.keyboard.press(k);await p.waitForTimeout(1500);}
   await p.keyboard.down('KeyP');await p.waitForTimeout(1200);await p.keyboard.press('Space');await p.waitForTimeout(2500);await p.keyboard.up('KeyP');
  },O);},
 async g(){await run('po-g',V,async p=>{
   await p.locator('.glass48').tap().catch(()=>{});await p.waitForTimeout(3000);
   await p.keyboard.press('F2');await p.waitForTimeout(1200);
   await p.keyboard.type('manic miner 4',{delay:100});await p.keyboard.press('Enter');
   await p.waitForTimeout(4000);await p.keyboard.press('Enter');await p.waitForTimeout(2000);
   await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.waitForTimeout(500);
   await p.keyboard.press('Enter');await p.waitForTimeout(14000);
   for(const k of ['Space','Digit1','Enter']){await p.keyboard.press(k,{delay:300});await p.waitForTimeout(2500);}
   await p.keyboard.down('KeyP');await p.waitForTimeout(1200);await p.keyboard.press('Space');await p.waitForTimeout(2500);await p.keyboard.up('KeyP');await p.waitForTimeout(500);
   await p.keyboard.down('KeyO');await p.waitForTimeout(1500);await p.keyboard.up('KeyO');await p.waitForTimeout(800);
  },O);},
 async d(){await run('po-d',V,async p=>{
   await p.evaluate(tk=>{
    const h=document.createElement('div');h.innerHTML=document.querySelector('.tlword').outerHTML.replace(/width="[^"]*"/,'width="420"').replace(/height="[^"]*"/,'');
    const o=document.createElement('div');
    o.style.cssText='position:fixed;inset:0;background:#000;z-index:99998;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;color:#fff;font:600 30px Inter,system-ui,sans-serif;text-align:center;padding:0 24px';
    h.firstChild.style.color='#fff';o.appendChild(h);
    o.insertAdjacentHTML('beforeend','<svg viewBox="0 0 200 22" width="420"><g transform="skewX(-45)"><rect x="40" width="30" height="22" fill="#d9281d"/><rect x="72" width="30" height="22" fill="#f5cf12"/><rect x="104" width="30" height="22" fill="#4dae3e"/><rect x="136" width="30" height="22" fill="#28a7b8"/></g></svg><div style="font-size:54px;font-weight:700;margin-top:-4px">Zeddesk</div><div>Free in your browser</div><div style="font-size:19px;color:#9fd;word-break:break-all">https://akisbelibassakis.github.io/zeddesk/</div><div style="font-size:16px;color:#aaa;margin-top:20px">A fan project. Not made or endorsed by Sky, Sinclair Research or Amstrad.</div>');
    if(tk){o.style.paddingBottom='24%';const u=[...o.querySelectorAll('div')].find(d=>/github\.io/.test(d.textContent)&&!d.querySelector('div'));if(u){u.innerHTML='https://akisbelibassakis.github.io<br>/zeddesk/';u.style.lineHeight='1.3';u.style.fontSize='21px';u.style.fontWeight='700';u.style.padding='10px 16px';u.style.border='3px solid #9fd';u.style.borderRadius='10px';}}
    document.body.appendChild(o);},!!process.env.TIKTOK);
   await p.waitForTimeout(9000);},{...O,timeline:1,q:'?timeline'});}
};
(async()=>{for(const k of Object.keys(sc)){if(!which||k===which)await sc[k]();}})();
