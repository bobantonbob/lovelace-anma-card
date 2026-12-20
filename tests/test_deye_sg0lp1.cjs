const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await browser.newPage({viewport:{width:1280,height:1000}});
 await p.setContent('<main style="width:720px"></main>');
 await p.addScriptTag({path:'anma-card.js'});
 const result=await p.evaluate(async()=>{
  const defs=AnmaDeyePages.sg0lp1Controls,states={},calls=[];
  for(const d of defs){const id=d.domain+'.test'+(d.suffix?'_'+d.suffix:'');states[id]={state:d.domain==='switch'?'off':d.domain==='select'?'Disabled':d.domain==='time'?'12:00:00':d.domain==='datetime'?'2026-12-13T12:00:00':'10',attributes:{min:0,max:1000,step:1,options:['Disabled','Enabled']}};}
  const el=document.createElement('anma-deye-lcd');el.setConfig({solarman_prefix:'test',solarman_profile:'sg0lp1',inverter_phases:'1'});document.querySelector('main').append(el);
  el.hass={states,user:{is_admin:true},callService:async(...a)=>calls.push(a)};
  const unrouted=defs.filter(d=>!el.settingTarget(d.key)).map(d=>d.key);
  el.openSettings();
  const unavailable=[];
  for(const [menu,names] of Object.entries(AnmaDeyePages.menus))for(let i=0;i<names.length;i++)if(names[i].startsWith('Solarman')){
   el.goToSettingsPage(menu,i);
   if(menu==='grid'){el.gridSettingsUnlocked=true;el.renderSettings();}
   for(const input of el.shadowRoot.querySelectorAll(`[data-settings-page="${menu}:${i}"] .lcd-setting input,[data-settings-page="${menu}:${i}"] .lcd-setting select`))if(input.disabled)unavailable.push(input.closest('[data-setting]').dataset.setting);
  }
  const spontaneous=calls.length;
  const staged=[];
  for(const [key,value] of [['sg0lp1_number_grid_voltage_protection_high','250'],['sg0lp1_datetime_date_time','2026-12-14T13:45']]){
   const definition=defs.find(d=>d.key===key);
   const index=Object.keys(AnmaDeyePages.pages).find(k=>k.startsWith(definition.menu+':')&&AnmaDeyePages.pages[k].includes(key));
   el.goToSettingsPage(definition.menu,Number(index.split(':')[1]));
   if(definition.menu==='grid'){el.gridSettingsUnlocked=true;el.renderSettings();}
   const input=el.shadowRoot.querySelector(`[data-setting="${key}"] input`);
   const before=calls.length;input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
   if(calls.length!==before)throw new Error('Writing before Apply');
   await el.applySettings();staged.push(calls.at(-1));el.clearPendingSettings();
  }
  calls.length=0;
  for(const d of defs){const target=el.settingTarget(d.key);await el.writeSetting(target,target.value);}
  const clockCalls=[];
  states['datetime.test_date_time'].state='2026-12-13T16:49:30+00:00';
  el.hass={states,config:{time_zone:'Europe/Kyiv'},user:{is_admin:true},callService:async(...a)=>clockCalls.push(a)};
  if(el.settingTarget('sg0lp1_datetime_date_time').value!=='2026-12-13T18:49')throw new Error('Wrong HA timezone');
  el.goToSettingsPage('basic',0);
  for(const [key,value] of [['clock_hour','19'],['clock_minute','52']]){
   const input=el.shadowRoot.querySelector(`[data-setting="${key}"] input`);
   if(input.disabled||input.type==='datetime-local')throw new Error('Original clock field unavailable');
   input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  if(clockCalls.length)throw new Error('Clock wrote before Apply');
  await el.applySettings();el.clearPendingSettings();
  if(clockCalls.length!==1||clockCalls[0][2].datetime!=='2026-12-13T19:52')throw new Error('Clock fields not combined');
  let invalid=false;
  try{el.clockControl('clock_month').writes('13');}catch{invalid=true;}
  if(!invalid)throw new Error('Invalid calendar accepted');
  states['datetime.test_date_time'].state='2026-07-13T16:49:30.123456Z';
  if(el.settingTarget('sg0lp1_datetime_date_time').value!=='2026-07-13T19:49')throw new Error('DST conversion failed');
  states['datetime.test_date_time'].state='unavailable';
  if(el.clockControl('clock_hour').current!==null)throw new Error('Unavailable clock enabled');
  states['number.test_anma_lcd_communication_settings']={state:'61167',attributes:{min:0,max:65535,step:1}};
  states['number.test_anma_lcd_tou_settings']={state:'511',attributes:{min:0,max:65535,step:1}};
  for(const key of ['ct_ratio','ac_couple_high_frequency','grid_reconnect_time'])states['number.test_anma_lcd_'+key]={state:'60',attributes:{min:0,max:8000,step:.01}};
  for(let i=1;i<=12;i++)for(const kind of ['voltage','current'])states[`number.test_anma_lcd_wind_${i}_${kind}`]={state:kind==='voltage'?'90':'1.5',attributes:{min:0,max:500,step:.1}};
  for(let i=1;i<=2;i++)states[`switch.test_anma_lcd_mppt_${i}_wind`]={state:'off',attributes:{}};
  el.hass={states,user:{is_admin:true},callService:async(...a)=>clockCalls.push(a)};
  for(const key of ['ct_ratio','ac_couple_high_frequency','grid_reconnect_time','wind_1_voltage','wind_12_current','mppt_1_wind','mppt_2_wind'])if(el.readSetting(key).current===null)throw new Error('Missing original LCD binding: '+key);
  el.goToSettingsPage('work',2);clockCalls.length=0;
  for(const key of ['tou_mon','tou_sun']){
   const input=el.shadowRoot.querySelector(`[data-setting="${key}"] input`);
   if(input.disabled||!input.checked)throw new Error('Missing weekday');
   input.checked=false;input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  if(clockCalls.length)throw new Error('Weekday write before Apply');
  await el.applySettings();el.clearPendingSettings();
  if(clockCalls.length!==1||clockCalls[0][2].value!==(511&~130))throw new Error('Weekday merge changed other bits');
  states['number.test_anma_lcd_tou_settings'].state='unavailable';
  if(el.touWeekControl('tou_mon').current!==null)throw new Error('Offline TOU enabled');
  el.hass={states,config:{time_zone:'Europe/Kyiv'},user:{is_admin:true},callService:async(...a)=>clockCalls.push(a)};
  el.goToSettingsPage('basic',0);clockCalls.length=0;
  for(const key of ['beep','auto_dim']){
   const input=el.shadowRoot.querySelector(`[data-setting="${key}"] input`);
   if(input.disabled||!input.checked)throw new Error('Shared register not decoded');
   input.checked=false;input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  await el.applySettings();el.clearPendingSettings();
  if(clockCalls.length!==1||clockCalls[0][2].value!==(61167&~68))throw new Error('Shared register write was not merged');
  if(el.readSetting('clock_24_hour').current!==true)throw new Error('AM/PM inversion failed');
  states['number.test_anma_lcd_communication_settings'].state='0';
  if(el.readSetting('beep').current!==null)throw new Error('No-action command treated as known state');
  el.setConfig({solarman_prefix:'other',solarman_profile:'sg0lp1'});el.hass={states,user:{is_admin:true},callService:async()=>{}};
  const crossed=defs.filter(d=>el.settingTarget(d.key)).length;
  el.setConfig({solarman_prefix:'test',solarman_profile:'sg0lp1',sg0lp1_number_battery_capacity:'number.manual'});states['number.manual']={state:'30',attributes:{}};el.hass={states,user:{is_admin:false},callService:async()=>{}};
  return {count:defs.length,unrouted,unavailable,spontaneous,crossed,calls,staged,manual:el.settingTarget('sg0lp1_number_battery_capacity').id,admin:el.canEditSettings()};
 });
 assert.equal(result.count,95);assert.deepEqual(result.unrouted,[]);assert.deepEqual(result.unavailable,[]);assert.equal(result.spontaneous,0);assert.equal(result.crossed,0);assert.equal(result.manual,'number.manual');assert.equal(result.admin,false);
 for(const [domain,service,data,target] of result.calls){assert.equal(service,domain==='switch'?'turn_off':domain==='select'?'select_option':'set_value');assert(target.entity_id.startsWith(domain+'.test'));assert.equal(Object.keys(data).length,domain==='switch'?0:1);}
 assert(result.calls.some(c=>c[0]==='datetime'&&c[2].datetime==='2026-12-13T12:00'));
 assert.equal(result.staged[0][2].value,250);assert.equal(result.staged[1][2].datetime,'2026-12-14T13:45');
 console.log('PASS: 95 controls, menu availability, all service domains, zero unsolicited writes, inverter isolation, explicit override, admin guard');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
