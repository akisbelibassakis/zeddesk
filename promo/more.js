const {run,S}=require('./lib');
const {INSTALL}=require('./intro2');
run('more',{width:960,height:540},async p=>{
  await p.evaluate(INSTALL);
  for(let k=26;k<32;k++){await p.evaluate(k=>window.__slide(k),k);await p.screenshot({path:S+`more-${k}.png`});}
},{timeline:1,q:'?timeline'});
