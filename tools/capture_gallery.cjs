const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const images=path.join(root,'docs','images');
const shot=(locator,name)=>locator.screenshot({path:path.join(images,name+'-0120.png'),animations:'disabled'});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root,'preview.html')).href+'?view=energy_station');
  await page.evaluate(()=>{layouts.overview=AnmaDashboard.applyTemplate(layouts.full,'overview');layouts.compact=AnmaDashboard.applyTemplate(layouts.full,'compact');});
  for(const [name,key] of [['advisor','advisor'],['energy-station','energy_station'],['cloud-flow','cloud_flow'],['overview','overview'],['compact','compact'],['full','full']]){
   for(const [width,height,suffix] of [[1440,1000,''],[390,844,'-phone']]){
    await page.setViewportSize({width,height});await page.evaluate(key=>show(key),key);
    await page.locator('anma-card').waitFor();
    await page.waitForTimeout(300);
    await shot(page.locator('main'),name+suffix);
    if(key==='advisor'&&width===1440){
      const pt=await page.locator('.av-graph').evaluate(s=>{const m=s.getScreenCTM();return [m.e+m.a*340,m.f+m.d*90]});
      await page.mouse.move(...pt);
      await page.locator('.av-tooltip:visible').waitFor({timeout:3000});
      await shot(page.locator('main'),'advisor-hover');
      await page.mouse.move(0,0);
      for(const tab of ['Forecast','System']){
        await page.getByRole('button',{name:tab,exact:true}).click();
        await shot(page.locator('main'),'advisor-'+tab.toLowerCase());
      }
    }
   }
  }
  await page.setViewportSize({width:1440,height:1000});
  for(const weather of ['rainy','snowy']){
   await page.evaluate(weather=>{states['weather.demo']={state:weather,attributes:{temperature:weather==='snowy'?-3:14,temperature_unit:'°C',forecast:[]}};show('cloud_flow')},weather);
   await page.waitForTimeout(350);await shot(page.locator('main'),'cloud-'+weather);
  }
  await page.setContent('<body style="margin:0;background:#101922;color:#edf4f8;font:14px system-ui"><main style="max-width:920px;margin:auto;padding:12px"></main></body>');
  await page.addScriptTag({path:path.join(root,'anma-card.js')});
  await page.evaluate(()=>{window.layout={id:'release-demo',powerFlow:{deye:{inverter_model:'12'}}};window.options={demo:true,uk:true,change:()=>{}};AnmaDeyeBridge.update(document.querySelector('main'),layout,options);});
  const lcd=page.locator('anma-deye-lcd');await lcd.waitFor();
  for(const [name,conf] of [['deye-classic',{lcd_theme:'classic',lcd_palette:'dark'}],['deye-dark',{lcd_theme:'anma',lcd_palette:'dark'}],['deye-light',{lcd_theme:'anma',lcd_palette:'light'}],['deye-custom',{lcd_theme:'anma',lcd_palette:'custom',lcd_background_color:'#dce6ef',lcd_accent_color:'#005c8a'}]]){
   await lcd.evaluate((el,config)=>el.setConfig({...el.config,...config}),conf);
   await shot(lcd,name);
  }
  await lcd.evaluate(el=>el.setConfig({...el.config,lcd_theme:'anma',lcd_palette:'dark'}));
  await lcd.locator('[data-open-about]').click();await shot(lcd,'deye-about');await lcd.locator('[data-about-back]').filter({visible:true}).click();
  await lcd.locator('[data-gear]').click();await shot(lcd,'deye-settings');
  await lcd.locator('[data-settings-menu="battery"]').click();await shot(lcd,'deye-battery-settings');
  await lcd.evaluate(el=>{el.setConfig({...el.config,solarman_profile:'sg0lp1',solarman_prefix:'demo'});el.goToSettingsPage('grid',0);});
  await shot(lcd,'deye-grid-settings');
  await lcd.evaluate(el=>{const index=AnmaDeyePages.menus.battery.findIndex(name=>name.startsWith('Solarman'));el.goToSettingsPage('battery',index);});
  await shot(lcd,'deye-solarman-settings');
  await lcd.evaluate(el=>el.closeSettings());
  await lcd.evaluate(el=>el.setConfig({...el.config,lcd_palette:'light'}));
  for(const [width,height,suffix] of [[390,844,'phone'],[844,390,'landscape']]){
   await page.setViewportSize({width,height});await shot(lcd,'deye-light-'+suffix);
  }
  await page.setViewportSize({width:1100,height:1000});
  await page.evaluate(()=>{const panel=AnmaDeyeBridge.editor({deye:{lcd_palette:'custom',lcd_background_color:'#dce6ef',lcd_accent_color:'#005c8a'}},false,()=>{});panel.id='release-editor';document.querySelector('main').append(panel);});
  await shot(page.locator('#release-editor fieldset').first(),'deye-appearance-editor');
  assert.deepEqual(errors,[]);
  console.log('Captured current release gallery with synthetic readings.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
