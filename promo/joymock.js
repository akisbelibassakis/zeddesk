const {run,S}=require('./lib');
(async()=>{
 await run('jm-L',{width:1920,height:1080},async p=>{
   await p.click('#joystick');await p.waitForTimeout(1000);
   await p.screenshot({path:S+'jm-L.png'});
 },{});
 await run('jm-P',{width:540,height:960},async p=>{
   await p.locator('#joystick').tap();await p.waitForTimeout(1200);
   await p.screenshot({path:S+'jm-P1.png'});
   await p.locator('.glass48').tap().catch(()=>{});await p.waitForTimeout(3000);
   await p.screenshot({path:S+'jm-P2.png'});
 },{mobile:1});
})();
