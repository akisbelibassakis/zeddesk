// Intro "Switch on": real tape-loading stripes, the copyright screen after a reset, then the title zooms in.
const {run,cap}=require('./lib');
const which=process.argv[2];
const L={width:1920,height:1080}, P={width:540,height:960}, PO={mobile:1};
function scene(name,V,O){return run(name,V,async p=>{
  if(O.mobile) await p.locator('.glass48').tap().catch(()=>{}); else await p.click('.glass48').catch(()=>{});
  await p.waitForTimeout(3500);
  await p.keyboard.press('F9');await p.waitForTimeout(400);
  await p.keyboard.press('F2');await p.waitForTimeout(1200);
  await p.keyboard.type('manic miner 4',{delay:100});await p.keyboard.press('Enter');
  await p.waitForTimeout(4000);await p.keyboard.press('Enter');await p.waitForTimeout(2000);
  await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.waitForTimeout(500);
  await p.keyboard.press('Enter');          // the tape starts here
  await p.waitForTimeout(7000);
  await p.keyboard.press('F8');             // reset: the copyright screen
  await p.waitForTimeout(4000);
},O);}
function title(name,V,O,w){return run(name,V,async p=>{
  await p.evaluate(w=>{
    const h=document.createElement('div');h.innerHTML=document.querySelector('.tlword').outerHTML.replace(/width="[^"]*"/,'width="'+w+'"').replace(/height="[^"]*"/,'');
    h.firstChild.style.color='#fff';
    const o=document.createElement('div');
    o.style.cssText='position:fixed;inset:0;background:#000;z-index:99998;display:flex;align-items:center;justify-content:center';
    h.style.cssText='transform:scale(.55);opacity:0;transition:transform 1.4s cubic-bezier(.2,.7,.2,1),opacity .5s';
    o.appendChild(h);document.body.appendChild(o);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{h.style.transform='scale(1)';h.style.opacity=1;}));
  },w);
  await p.waitForTimeout(3500);
},{...O,timeline:1,q:'?timeline'});}
(async()=>{
  if(!which||which==='L') await scene('in-L',L,{});
  if(!which||which==='P') await scene('in-P',P,PO);
  if(!which||which==='tL') await title('in-tL',L,{},1100);
  if(!which||which==='tP') await title('in-tP',P,PO,440);
})();
