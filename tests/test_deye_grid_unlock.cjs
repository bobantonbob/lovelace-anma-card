const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage();await page.setContent('<main></main>');await page.addScriptTag({path:'anma-card.js'});
 const result=await page.evaluate(async()=>{
  const el=document.createElement('anma-deye-lcd'),calls=[];document.querySelector('main').append(el);
  el.setConfig({grid_reconnect_time:'number.delay'});
  el.hass={states:{'number.delay':{state:'60',attributes:{min:10,max:300,step:1}}},user:{is_admin:true},callService:async(...a)=>calls.push(a)};
  el.openSettings();el.goToSettingsPage('grid',0);
  const unlock=el.shadowRoot.querySelector('[data-setting="grid_settings_unlock"] input');
  const enter=code=>{window.prompt=()=>code;unlock.checked=true;unlock.dispatchEvent(new Event('input',{bubbles:true}));};
  enter('777');if(el.gridSettingsUnlocked)throw Error('Wrong code accepted');
  enter(null);if(el.gridSettingsUnlocked)throw Error('Cancel accepted');
  el.goToSettingsPage('grid',1);
  const delay=el.shadowRoot.querySelector('[data-setting="grid_reconnect_time"] input');
  if(!delay.disabled||delay.value!=='60')throw Error('Locked page must display live value but block editing');
  el.goToSettingsPage('grid',0);enter('7777');el.goToSettingsPage('grid',1);
  if(delay.disabled)throw Error('Correct code did not unlock next page');
  const missing=el.shadowRoot.querySelector('[data-setting="grid_connect_ramp"] input');
  if(!missing.disabled)throw Error('Unbound field was enabled');
  delay.value='61';delay.dispatchEvent(new Event('input',{bubbles:true}));
  if(calls.length)throw Error('Write before Apply');await el.applySettings();el.clearPendingSettings();
  if(calls.length!==1||calls[0][2].value!==61)throw Error('Apply failed');
  el.backFromSettings();el.goToSettingsPage('grid',1);if(!delay.disabled)throw Error('Leaving section did not relock');
  el.goToSettingsPage('grid',0);enter('7777');el.closeSettings();el.openSettings();el.goToSettingsPage('grid',1);if(!delay.disabled)throw Error('Closing did not relock');
  el.hass={...el.hassData,user:{is_admin:false}};el.goToSettingsPage('grid',0);if(!unlock.disabled)throw Error('Nonadmin can unlock');
  return calls.length;
 });assert.equal(result,1);console.log('PASS: 7777 guard, wrong/cancel, all-page lock, missing bindings, Apply, relock and admin');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
