const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage();
  await page.setContent('<main style="transform:translateZ(0);max-width:650px"></main>');
  await page.addScriptTag({path:'anma-card.js'});
  await page.evaluate(()=>AnmaDeyeBridge.update(document.querySelector('main'),{id:'fullscreen',powerFlow:{deye:{}}},{hass:{states:{},user:{is_admin:false}}}));
  const lcd=page.locator('anma-deye-lcd');
  for(const fallback of [false,true]){
   if(fallback)await lcd.evaluate(e=>{e.fullscreenDialog.requestFullscreen=()=>Promise.reject(new Error('unsupported'));});
   await lcd.locator('.lcd-fullscreen-button').click();
   for(const [width,height] of [[390,844],[844,390],[1440,900]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(100);
    for(const view of ['home','chart','settings']){
     await lcd.evaluate((e,v)=>{e.closeDetails();e.closeSettings();if(v==='chart')e.openDetails('pv_power');if(v==='settings'){e.openSettings();e.goToSettingsPage('battery',0);}},view);
     const result=await lcd.evaluate(e=>{const r=e.lcdShell.getBoundingClientRect();return {open:e.fullscreenDialog.open,left:r.left,top:r.top,right:r.right,bottom:r.bottom,pressed:e.fullscreenButton.getAttribute('aria-pressed')};});
     assert(result.open);assert.equal(result.pressed,'true');
     assert(result.left>=0&&result.top>=0&&result.right<=width+1&&result.bottom<=height+1,JSON.stringify({view,width,height,...result}));
    }
   }
   await lcd.locator('.lcd-fullscreen-button').click();
   assert(await lcd.evaluate(e=>!e.fullscreenDialog.open&&e.lcdShell.parentNode===e.shadowRoot));
  }
  await lcd.locator('.lcd-fullscreen-button').click();await page.keyboard.press('Escape');
  assert(await lcd.evaluate(e=>!e.fullscreenDialog.open));
  console.log('PASS fullscreen and modal fallback, portrait/landscape, charts/settings, exit button and Escape');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
