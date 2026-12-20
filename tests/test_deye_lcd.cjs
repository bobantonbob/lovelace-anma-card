const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const M=require('../src/model.js');
const bridge=require('../src/deye-bridge.js');
const fixture=M.applyTemplate(M.empty(),'power_flow');
fixture.powerFlow={...fixture.powerFlow,strings:[{power:'sensor.pv'}],batteries:[{power:'sensor.b1',soc:'sensor.s1'},{power:'sensor.b2',soc:'sensor.s2'}],grid:'sensor.grid',load:'sensor.load',deye:{battery_shutdown_soc:'number.shutdown',lithium_mode:'select.mode'}};
const states={};const put=(id,state,unit,attrs={})=>states[id]={state:String(state),attributes:{unit_of_measurement:unit,...attrs}};
put('sensor.pv',1.5,'kW');put('sensor.b1',-200,'W');put('sensor.b2',-300,'W');put('sensor.s1',94.6,'%');put('sensor.s2',94.7,'%');put('sensor.grid',200,'W');put('sensor.load',1200,'W');put('number.shutdown',10,'%',{min:5,max:30,step:1});put('select.mode','Deye','',{options:['Deye','Other']});
const result=bridge.data(fixture,{hass:{states}});
assert.equal(result.hass.states[result.config.pv_power].state,'1500');assert.equal(result.hass.states[result.config.battery_power].state,'-500');assert.equal(Number(result.hass.states[result.config.battery_soc].state),94.65);
const offline=bridge.data(fixture,{hass:{states:{...states,'sensor.b2':{state:'unavailable'}}}});assert.equal(offline.hass.states[offline.config.battery_power].state,'unavailable');
assert.equal(M.validate(fixture).powerFlow.deye.battery_shutdown_soc,'number.shutdown');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1100,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<body style="margin:20px;background:#18222c"><div id="mount" style="max-width:850px;margin:auto"></div></body>');
 await page.addScriptTag({path:path.resolve('anma-card.js')});
 await page.evaluate(({fixture,states})=>{window.fixture=fixture;window.calls=[];window.ha={states,user:{is_admin:true},config:{time_zone:'Europe/Kyiv'},callService:async(...args)=>calls.push(args)};AnmaPowerFlow.update(document.getElementById('mount'),fixture,{hass:ha,uk:true});}, {fixture,states});
 const lcd=page.locator('anma-deye-lcd');await lcd.waitFor();
 const originalConfig=await lcd.evaluate(el=>({...el.config}));
 await lcd.evaluate(el=>el.setConfig({...el.config,lcd_palette:'light'}));
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.screen')).backgroundColor),'rgb(244, 246, 248)');
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.symbol .anma-only')).display),'inline');
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.anma-gear')).display),'inline');
 assert.ok(await lcd.evaluate(el=>el.shadowRoot.querySelectorAll('.anma-only [fill^="url(#anma-icon-"]').length>=12));
 await lcd.evaluate(el=>el.setConfig({...el.config,lcd_palette:'custom',lcd_background_color:'#dce6ef',lcd_accent_color:'#005c8a'}));
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.screen')).backgroundColor),'rgb(220, 230, 239)');
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.value')).fill),'rgb(0, 92, 138)');
 await lcd.evaluate(el=>el.setConfig({...el.config,lcd_theme:'classic'}));
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.screen')).backgroundColor),'rgb(255, 255, 255)');
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.symbol .anma-only')).display),'none');
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.anma-gear')).display),'none');
 await lcd.evaluate((el,config)=>el.setConfig(config),originalConfig);
 assert.equal(await lcd.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.screen')).backgroundColor),'rgb(32, 36, 41)');
 await page.evaluate(()=>{
  const editor=AnmaDeyeBridge.editor(fixture.powerFlow,true,next=>{window.editedPowerFlow=next;});
  editor.id='appearance-test';document.body.append(editor);
 });
 const appearanceEditor=page.locator('#appearance-test');
 await appearanceEditor.locator('[data-binding-key="lcd_palette"]').selectOption('light');
 assert.equal(await page.evaluate(()=>editedPowerFlow.deye.lcd_palette),'light');
 await appearanceEditor.locator('[data-binding-key="lcd_background_color"]').fill('#dce6ef');
 await appearanceEditor.locator('[data-binding-key="lcd_accent_color"]').fill('#005c8a');
 const edited=await page.evaluate(()=>editedPowerFlow);
 assert.equal(edited.deye.lcd_palette,'custom');
 assert.equal(edited.deye.lcd_background_color,'#dce6ef');
 assert.equal(edited.deye.lcd_accent_color,'#005c8a');
 const exported=M.exportHomeAssistantYaml({...fixture,powerFlow:edited},{target:'custom_card'});
 assert.equal(JSON.parse(exported.split('\nlayout: ')[1]).powerFlow.deye.lcd_background_color,'#dce6ef');
 await appearanceEditor.evaluate(el=>el.remove());

 await page.locator('[data-gear]').click();
 const menus=await page.evaluate(()=>AnmaDeyePages.menus);
 for(const [id,pages]of Object.entries(menus)){
   for(let i=0;i<pages.length;i++){
     await lcd.evaluate((el,{id,i})=>el.goToSettingsPage(id,i),{id,i});
     assert.equal(await page.locator(`[data-settings-page="${id}:${i}"]`).isVisible(),true);
     assert.equal(await page.locator('.lcd-placeholder:visible').count(),0);
   }
 }
 await lcd.evaluate(el=>el.goToSettingsPage('battery',2));
 await page.locator('[data-setting="battery_shutdown_soc"] input').fill('12');
 await page.locator('[data-settings-button=apply]').click();
 assert.deepEqual(await page.evaluate(()=>calls[0]),['number','set_value',{value:12},{entity_id:'number.shutdown'}]);
 await page.evaluate(()=>{AnmaPowerFlow.update(document.getElementById('mount'),fixture,{hass:ha});});
 assert.equal(await page.locator('[data-settings-page="battery:2"]').isVisible(),true);
 await page.locator('[data-setting=lithium_mode] select').selectOption('Other');
 await page.locator('[data-settings-button=apply]').click();
 assert.equal(await page.evaluate(()=>calls[1][1]),'select_option');
 await lcd.evaluate(el=>el.goToSettingsPage('work',1));
 for(const width of [360,768,1100]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
 await lcd.evaluate(el=>el.goToSettingsPage('grid',2));
 await page.evaluate(()=>{ha={...ha,user:{is_admin:false}};AnmaPowerFlow.update(document.getElementById('mount'),fixture,{hass:ha});});
 await lcd.evaluate(el=>el.goToSettingsPage('battery',2));assert.equal(await page.locator('[data-setting="battery_shutdown_soc"] input').isDisabled(),true);
 await lcd.evaluate(el=>{el.closeSettings();el.openDetails('inverter_power');});
 assert.equal(await page.locator('#details-title').innerText(),'Inverter');
 await lcd.evaluate(el=>{el.closeDetails();el.openDetails('pv_power');});
 while(!await page.locator('[data-history-period=Month]').isVisible())await page.locator('.details-next').click();
 await page.locator('[data-history-period=Month]').click();assert.match(await page.locator('.history-message').innerText(),/cumulative energy meter/);
 await page.evaluate(()=>{const lcd=document.querySelector('anma-deye-lcd');lcd.setConfig({...lcd.config,pv_energy_total:'sensor.energy'});lcd.hass={...ha,states:{...ha.states,'sensor.energy':{state:'300',attributes:{unit_of_measurement:'kWh'}}},callWS:async request=>{window.statisticsRequest=request;return {'sensor.energy':[{start:Date.now()-3600000,change:2.5}]};}};});
 while(!await page.locator('[data-history-period=Month]').isVisible())await page.locator('.details-next').click();
 await page.locator('[data-history-period=Month]').click();await page.locator('.history-chart rect').waitFor();assert.equal(await page.evaluate(()=>statisticsRequest.type),'recorder/statistics_during_period');
 await page.locator('[data-history-period=Total]').click();assert.match(await page.locator('.history-message').innerText(),/300 kWh/);
 await page.evaluate(({fixture,states})=>{document.getElementById('mount').replaceChildren();const card=document.createElement('anma-card');card.setConfig({layout:fixture});document.getElementById('mount').append(card);card.hass={states,user:{is_admin:false}};window.fullCard=card;},{fixture,states});
 await page.locator('anma-card anma-deye-lcd').waitFor();
 await page.locator('[data-gear]').click();await page.locator('[data-settings-menu=battery]').click();
 await page.evaluate(()=>{fullCard.hass={states:ha.states,user:{is_admin:false}};});assert(await page.locator('[data-settings-page="battery:0"]').isVisible());
 assert.deepEqual(errors,[]);console.log('PASS: aggregation, unit conversion, offline state, config persistence, all 26 menu pages, staged writes, refresh continuity, read-only access, energy history, standalone anma-card, responsive 360/768/1100.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
