const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({channel:'msedge'});
try{const p=await b.newPage();
p.setDefaultTimeout(9000);
p.on('pageerror',e=>console.log(e.message));
await p.goto(pathToFileURL(path.resolve(__dirname,'../preview.html')).href);
for(const k of ['advisor','compact','energy_station','cloud_flow','overview','full','power_flow']){await p.evaluate(k=>show(k),k);
await p.waitForTimeout(230);
const button=p.locator('anma-card button[aria-label*="screen" i]:visible').first();
await button.click();
if(k==='power_flow'){await p.locator('anma-card .lcd-fullscreen-button[title="Exit full screen"]').waitFor();
await button.click();
console.log(k,'full window');
continue;
}await p.waitForFunction(()=>!!document.fullscreenElement);
console.log(k,'fullscreen');

if(k==='advisor'){
const graph=p.locator('.av-graph');
const pt=await graph.evaluate(s=>{const m=s.getScreenCTM();
return [m.e+m.a*340,m.f+m.d*90]});
await p.mouse.move(...pt);
const tip=await p.locator('.av-tooltip:visible').innerText();
console.log(tip);
if(!tip.includes('12:00')||!tip.includes('Home'))throw Error('tooltip');
await p.mouse.move(1,1);
}
await p.evaluate(()=>document.exitFullscreen());
await p.waitForFunction(()=>!document.fullscreenElement);

}}finally{await b.close()}})().catch(e=>{console.error(e);
process.exitCode=1});

