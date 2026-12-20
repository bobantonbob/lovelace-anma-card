const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage();
  await page.setContent('<main></main>');
  await page.addScriptTag({path:'anma-card.js'});
  const report=await page.evaluate(()=>{
   const Card=customElements.get('anma-deye-lcd'),form=Card.getConfigForm();
   const fields=new Map();
   const walk=items=>items.forEach(e=>e.schema?walk(e.schema):fields.set(e.name,e));walk(form.schema);
   const card=new Card();card.setConfig(Card.getStubConfig());document.querySelector('main').append(card);
   const settings=[...new Set([...card.shadowRoot.querySelectorAll('[data-setting]')].map(e=>e.dataset.setting))];
   const live=[...new Set([...card.shadowRoot.querySelectorAll('[data-live]')].map(e=>e.dataset.live))];
   if(card.shadowRoot.querySelector('[data-alarm-history]'))live.push('alarm_history');
   const config=Card.getStubConfig(),states={};
   for(const entry of fields.values()){
    if(!entry.selector?.entity)continue;
    const domain=[entry.selector.entity.domain].flat()[0],id=`${domain}.test_${entry.name}`;
    config[entry.name]=id;states[id]={state:domain==='switch'?'on':domain==='select'?'Lithium':domain==='time'?'12:00:00':domain==='datetime'?'2026-12-13T12:00:00':'23',attributes:{options:['Lithium','Voltage','Capacity','Disabled','Enabled'],min:0,max:1000,step:1}};
   }
   card.setConfig(config);card.hass={states,user:{is_admin:true},callService:async()=>{}};
   const unrouted=settings.filter(k=>fields.get(k)?.selector?.entity&&!card.settingTarget(k));
   card.openSettings();
   const unread=live.filter(k=>k!=='alarm_history'&&card.shadowRoot.querySelector(`[data-live="${k}"]`).textContent!=='23');
   const editor=AnmaDeyeBridge.editor({deye:config},true,()=>{},{getStates:()=>states});
   const uneditable=[...settings,...live].filter(k=>!editor.querySelector(`[data-binding-key="${k}"]`));
   return {settings:settings.length,live,missing:[...settings,...live].filter(k=>!fields.get(k)?.selector?.entity),unrouted,unread,uneditable,count:[...fields.values()].filter(e=>e.selector?.entity).length};
  });
  console.log(report);for(const key of ['missing','unrouted','unread','uneditable'])assert.deepEqual(report[key],[],key);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
