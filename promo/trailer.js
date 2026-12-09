const {run,cap}=require('./lib');
const V={width:1920,height:1080};
const which=process.argv[2];
const scenes={
 async a_timeline(){ // title + shelf
  await run('tr-a',V,async p=>{
   await cap(p,'Zeddesk',3000);
   await cap(p,'Eight Sinclair computers. One 80s room.',4500);
   await cap(p,'',500);
  },{timeline:1,q:'?timeline'});},
 async b_unbox(){
  await run('tr-b',V,async p=>{
   await p.keyboard.press('F12');await p.waitForTimeout(1500);
   await cap(p,'Open the box.');
   await p.click('.tlbox[data-box="spec48"]');
   await p.waitForTimeout(11000);
   await cap(p,'',300);
  });},
 async c_channels(){
  await run('tr-c',V,async p=>{
   await p.waitForTimeout(1000);
   await cap(p,'Switch the TV. Switch the machine.');
   for(const k of ['2','1','8','7','3']){await p.keyboard.press('Alt+Digit'+k);await p.waitForTimeout(1500);}
   await cap(p,'',300);
  });},
 async d_game(){
  await run('tr-d',V,async p=>{
   await cap(p,'Thousands of free programs.');
   await p.keyboard.press('F2');await p.waitForTimeout(1200);
   await p.keyboard.type('horace',{delay:120});await p.keyboard.press('Enter');
   await p.waitForTimeout(3500);
   for(let i=0;i<4;i++){await p.keyboard.press('ArrowDown');await p.waitForTimeout(250);}
   await p.keyboard.press('Enter');await p.waitForTimeout(2500);
   await p.keyboard.press('Enter');await p.waitForTimeout(6000);
   for(let i=0;i<5;i++){await p.keyboard.press('Space');await p.waitForTimeout(1200);}
   await p.keyboard.press('Digit0');await p.waitForTimeout(3500);
   await p.keyboard.down('KeyX');await p.waitForTimeout(1200);await p.keyboard.press('KeyL');await p.waitForTimeout(900);await p.keyboard.up('KeyX');
   await p.waitForTimeout(800);
   await cap(p,'',300);
  });},
 async e_desk(){
  await run('tr-e',V,async p=>{
   await cap(p,'Make the desk yours.');
   await p.waitForTimeout(500);
   // drag the Datacorder onto the Multiface
   const j=await p.locator('.recwrap').boundingBox(), m=await p.locator('.multiface').boundingBox();   // the Datacorder (by its speaker grille) onto the Multiface: they swap places
   await p.mouse.move(j.x+j.width*.5,j.y+j.height*.1);await p.mouse.down();
   await p.mouse.move(j.x+j.width*.5+150,j.y+j.height*.1+120,{steps:25});
   await p.mouse.move(m.x+m.width*.5,m.y+m.height*.6,{steps:25});
   await p.waitForTimeout(300);await p.mouse.up();await p.waitForTimeout(1200);
   await p.click('.glass48');await p.waitForTimeout(3500);
   await p.click('.glass48').catch(()=>{});await p.waitForTimeout(1500);
   await cap(p,'Read the manual.');
   await p.keyboard.press('F1');await p.waitForTimeout(3500);
   await cap(p,'',300);
  });},
 async f_end(){
  await run('tr-f',V,async p=>{
   await p.evaluate(()=>{
    const h=document.createElement('div');h.innerHTML=document.querySelector('.tlword').outerHTML.replace(/width="[^"]*"/,'width="760"').replace(/height="[^"]*"/,'');
    const o=document.createElement('div');o.id='endcard';
    o.style.cssText='position:fixed;inset:0;background:#000;z-index:99998;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;color:#fff;font:600 44px Inter,system-ui,sans-serif';
    h.style.margin='0 0 10px';h.firstChild.style.color='#fff';
    o.appendChild(h);o.insertAdjacentHTML('beforeend','<svg viewBox="0 0 200 22" width="760"><g transform="skewX(-45)"><rect x="40" width="30" height="22" fill="#d9281d"/><rect x="72" width="30" height="22" fill="#f5cf12"/><rect x="104" width="30" height="22" fill="#4dae3e"/><rect x="136" width="30" height="22" fill="#28a7b8"/></g></svg>');
    o.insertAdjacentHTML('beforeend','<div style="font-size:88px;font-weight:700;margin-top:-8px">Zeddesk</div><div>Free in your browser</div><div style="font-size:36px;color:#9fd">https://akisbelibassakis.github.io/zeddesk/</div><div style="font-size:26px;color:#aaa;margin-top:30px">A fan project. Not made or endorsed by Sky, Sinclair Research or Amstrad.</div>');
    document.body.appendChild(o);},);
   await p.waitForTimeout(9000);
  },{timeline:1,q:'?timeline'});}
};
(async()=>{for(const k of Object.keys(scenes)){if(!which||k.startsWith(which))await scenes[k]();}})();
