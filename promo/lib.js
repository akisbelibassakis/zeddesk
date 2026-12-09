const {chromium}=require('playwright');
const fs=require('fs');
const S=(process.env.PROMO_OUT||__dirname+'/out')+'/';
exports.S=S;fs.mkdirSync(S,{recursive:true});
exports.run=async function(name,vp,fn,opts={}){
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const c=await b.newContext({viewport:vp,recordVideo:{dir:S+'raw/'+name,size:opts.vsize||vp},deviceScaleFactor:opts.dsf||1,isMobile:!!opts.mobile,hasTouch:!!opts.mobile});
  const p=await c.newPage();
  if(!opts.timeline) await p.addInitScript(()=>localStorage.setItem('zxTimelineSeen','1'));
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8048/'+(opts.q||''));
  await p.waitForTimeout(1500);
  await fn(p);
  const v=p.video();
  await c.close();await b.close();
  fs.mkdirSync(S+'clips',{recursive:true});
  fs.renameSync(await v.path(),S+'clips/'+name+(process.env.CLIP_SUFFIX||'')+'.webm');
  console.log('done',name);
};
// caption overlay
exports.cap=async function(p,text,ms,portrait){
  await p.evaluate(([t,port,bot,maxw])=>{
    let d=document.getElementById('zcap');
    if(!d){d=document.createElement('div');d.id='zcap';
      d.style.cssText='position:fixed;left:0;right:0;margin:auto;bottom:'+(port?bot:'6%')+';text-align:center;z-index:99999;pointer-events:none;font:700 '+(port?'36':'60')+'px/1.15 "Inter",system-ui,sans-serif;color:#fff;text-shadow:0 0 8px #000,0 4px 14px #000,0 0 3px #000;letter-spacing:.5px;padding:.15em .6em;width:max-content;max-width:'+(port?maxw:'90%')+';margin:0 auto;background:rgba(0,0,0,.55);border-radius:.3em;transition:opacity .4s';
      document.body.appendChild(d);}
    d.textContent=t;d.style.opacity=t?1:0;d.style.left='50%';d.style.right='auto';d.style.transform='translateX(-50%)';d.style.width='max-content';},[text,!!portrait,process.env.CAP_BOTTOM||'9%',process.env.CAP_MAXW||'90%']);
  if(ms) await p.waitForTimeout(ms);
};
