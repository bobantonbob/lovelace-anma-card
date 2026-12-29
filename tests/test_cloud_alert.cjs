const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
 try{
 const p=await b.newPage();p.setDefaultTimeout(2000);console.log("start");
 p.on('pageerror',e=>console.log(e.message.slice(0,160)));
 await p.addScriptTag({path:'anma-card.js'});
 await p.evaluate(()=>{
 const M=window.AnmaDashboard,l=M.applyTemplate(M.empty(),'cloud_flow');
 const card=document.createElement('anma-card');document.body.append(card);
 const ids=['binary_sensor.test_air','binary_sensor.test_air_red','binary_sensor.test_air_yellow'];
 window.feed=(values,connected=true)=>card.hass={connected,language:'uk',states:Object.fromEntries(ids.map((id,i)=>[id,{state:values[i],attributes:{friendly_name:'Тестовий регіон'}}]))};
 card.setConfig({layout:l});feed(['off','off','off']);
 if(card.shadowRoot.querySelector('.cf-air'))throw Error('default');
 const scene=card.shadowRoot.querySelector('.cf-scene');
 for(const change of [{showAirAlert:true},{airEntity:ids[0]},{airRed:ids[1]},{airYellow:ids[2]},{showAirAlert:false}]){
   Object.assign(l.powerFlow.cloud,change);
   card.setConfig({layout:l});feed(['off','off','off']);
   if(!scene||scene!==card.shadowRoot.querySelector('.cf-scene'))throw Error('Scene replaced during alert edit');
 }
 Object.assign(l.powerFlow.cloud,{showAirAlert:true,airEntity:ids[0],airRed:ids[1],airYellow:ids[2]});
 card.setConfig({layout:l});feed(['off','off','off']);
 });
 const strip=p.locator('.cf-air');
 const shapes=new Set();
 for(const [expected,...values] of [['off','off','off','off'],['active','on'],['yellow','on','off','on'],['red','on','on','on'],['unknown','off','unavailable','off']]){
 await p.evaluate(v=>feed(v),values);
 await p.waitForTimeout(250);
 assert.equal(await strip.getAttribute('data-level',{timeout:1500}),expected);
 shapes.add(await strip.locator('path').getAttribute('d'));
 }
 assert.equal(shapes.size,5);
 await p.evaluate(()=>feed(['off','off','off'],false));
 await p.waitForTimeout(250);
 assert.equal(await strip.getAttribute('data-level'),'unknown');
 await p.evaluate(()=>feed(['on','off','on']));
 for(const width of [320,390,768,1440]){
 await p.setViewportSize({width,height:850});await p.waitForTimeout(300);
 const a=await strip.boundingBox(),h=await p.locator('.cf-head').boundingBox(),v=await p.locator('.cf-viewport').boundingBox();
 assert(v.height>150,'Dashboard missing beneath the alert');
 const solar=await p.locator('.cf-node-label').first().boundingBox();
 assert(solar.y>=v.y-1,'Top label clipped');
 const house=await p.locator('.cf-object[data-kind=house]').boundingBox();
 const inv=await p.locator('.cf-node-label[data-kind=inverter]').boundingBox();
 assert(a.x>=0&&a.x+a.width<=width&&a.y>=v.y&&a.y+a.height<=house.y);
 assert(Math.abs(a.x+a.width/2-house.x-house.width/2)<1);
 assert(a.y+a.height<=inv.y||a.x>=inv.x+inv.width);
 await strip.locator('button').click();
 assert.equal(await strip.locator('button').getAttribute('aria-expanded'),'true');
 assert.match(await strip.innerText(),/Тестовий регіон/);
 await p.keyboard.press('Escape');
 assert.equal(await strip.locator('button').getAttribute('aria-expanded'),'false');
 }
 }finally{await b.close()}
})();
