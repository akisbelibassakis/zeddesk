// Joystick scenes: PC desk (click the joystick: Kempston, Sinclair, Cursor, off) and the phone's touch joystick.
const {run,cap,S}=require('./lib');
const which=process.argv[2];
(async()=>{
 if(!which||which==='L') await run('jy-L',{width:1920,height:1080},async p=>{
   await p.waitForTimeout(800);
   await p.click('#joystick');await p.waitForTimeout(2600);
   await p.click('#joystick');await p.waitForTimeout(2300);
   await p.click('#joystick');await p.waitForTimeout(2300);
   await p.waitForTimeout(500);
 },{});
 if(!which||which==='P') await run('jy-P',{width:540,height:960},async p=>{
   await p.waitForTimeout(600);
   await p.locator('#joystick').tap();await p.waitForTimeout(1800);
   const r=await p.locator('.tjstick').boundingBox(), cx=r.x+r.width/2, cy=r.y+r.height/2, f=await p.locator('.tjfire').boundingBox();
   await p.mouse.move(cx,cy);await p.mouse.down();
   for(const [dx,dy] of [[40,0],[-40,0],[0,-40],[40,40]]){await p.mouse.move(cx+dx,cy+dy,{steps:8});await p.waitForTimeout(700);}
   await p.mouse.move(cx,cy,{steps:5});await p.mouse.up();await p.waitForTimeout(400);
   await p.mouse.move(f.x+f.width/2,f.y+f.height/2);await p.mouse.down();await p.waitForTimeout(700);await p.mouse.up();await p.waitForTimeout(1200);
 },{mobile:1});
})();
