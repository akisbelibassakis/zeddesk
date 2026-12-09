const {run,cap}=require('./lib');
const V={width:1920,height:1080};
const which=process.argv[2];
const T=async(p,seq,gap=350)=>{for(const k of seq){await p.keyboard.press(k);await p.waitForTimeout(gap);}};
const scenes={
 async zx80(){await run('to-zx80',V,async p=>{
   await cap(p,'1980: the ZX80. A computer for 100 pounds.',3500);
   await cap(p,'Type, and it answers.',500);
   await T(p,['KeyP','Shift+KeyP','KeyH','KeyI','Shift+KeyP','Enter']);await p.waitForTimeout(500);
   await T(p,['KeyR','Enter']);await p.waitForTimeout(3000);
   await cap(p,'',300);},{q:'?machine=zx80'});},
 async zx81(){await run('to-zx81',V,async p=>{
   await cap(p,'1981: the ZX81. With the RAM pack and the printer.',3500);
   await cap(p,'Type PRINT, and it answers.',300);
   await T(p,['KeyP','Shift+KeyP','KeyH','KeyE','KeyL','KeyL','KeyO','Shift+KeyP','Enter']);await p.waitForTimeout(500);
   await T(p,['KeyR','Enter']);await p.waitForTimeout(2500);
   await cap(p,'COPY sends it to the ZX Printer.',200);
   await T(p,['KeyZ','Enter'],400);await p.waitForTimeout(6000);
   await cap(p,'',300);},{q:'?machine=zx81'});},
 async s48(){await run('to-48',V,async p=>{
   await cap(p,'1982: the ZX Spectrum 48K.',3000);
   await cap(p,'BASIC is ready when you are.',300);
   await T(p,['KeyP','Control+KeyP','KeyH','KeyE','KeyL','KeyL','KeyO','Control+KeyP','Enter'],400);await p.waitForTimeout(3000);
   await cap(p,'',300);});},
 async models(){await run('to-models',V,async p=>{
   const L=[['6','1984: Spectrum+'],['7','1986: Spectrum 128'],['8','1986: Spectrum +2, with its tape built in'],['9','1987: Spectrum +3, with a disk drive']];
   for(const [k,t] of L){await p.keyboard.press('Alt+Digit'+k);await p.waitForTimeout(600);await cap(p,t,4200);}
   await cap(p,'',300);});},
 async md(){await run('to-md',V,async p=>{
   await p.keyboard.press('Alt+Digit4');await p.waitForTimeout(600);
   await cap(p,'Interface 1 and a Microdrive: tiny tape loops.',4500);
   await p.keyboard.press('Alt+Digit3');await p.waitForTimeout(800);
   await cap(p,'Multiface: freeze a game and look inside.',300);
   await p.keyboard.press('F4');await p.waitForTimeout(4000);
   await cap(p,'',300);});},
 async tools(){await run('to-tools',V,async p=>{
   await cap(p,'Pick things up and move them. Your desk, your way.');
   const j=await p.locator('.recwrap').boundingBox(), m=await p.locator('.multiface').boundingBox();   // the Datacorder (by its speaker grille) onto the Multiface: they swap places
   await p.mouse.move(j.x+j.width*.5,j.y+j.height*.1);await p.mouse.down();
   await p.mouse.move(j.x+j.width*.5+150,j.y+j.height*.1+120,{steps:30});
   await p.mouse.move(m.x+m.width*.5,m.y+m.height*.6,{steps:30});
   await p.waitForTimeout(300);await p.mouse.up();await p.waitForTimeout(2500);
   await cap(p,'The magnifying glass brings the screen close.',200);
   await p.click('.glass48');await p.waitForTimeout(5000);
   await p.click('.glass48').catch(()=>{});await p.waitForTimeout(1500);
   await cap(p,'A manual for every machine.',200);
   await p.keyboard.press('F1');await p.waitForTimeout(3000);
   await p.locator('.bsbox input, .bsbox').first().click().catch(()=>{});
   await p.keyboard.type('joystick',{delay:120}).catch(()=>{});await p.waitForTimeout(3000);
   await cap(p,'',300);});}
};
(async()=>{for(const k of Object.keys(scenes)){if(!which||k.startsWith(which))await scenes[k]();}})();
