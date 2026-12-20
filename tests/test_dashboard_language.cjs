const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
  try{
    const p=await browser.newPage();
    await p.addScriptTag({path:'anma-card.js'});
    const results=await p.evaluate(()=>{
      const M=window.AnmaDashboard;
      return Object.keys(M.templates).map(key=>{
        const editor=document.createElement('anma-card-editor');
        document.body.replaceChildren(editor);
        editor.hass={language:'en',states:{}};
        editor.setConfig({layout:M.applyTemplate(M.empty(),key)});
        const saved=[];
        editor.addEventListener('config-changed',event=>{
          const layout=event.detail.config.layout;
          const yaml=M.exportHomeAssistantYaml(layout);
          if(layout.template===key&&yaml.includes('"language":"'+layout.language+'"'))saved.push(layout.language);
        });
        for(const lang of ['uk','en','auto']){
          const select=editor.shadowRoot.querySelector('[data-control=language]');
          select.value=lang;
          select.dispatchEvent(new Event('change'));
        }
        return {key,saved};
      });
    });
    for(const {key,saved} of results)assert.deepEqual(saved,['uk','en','auto'],key);
    console.log(results.length,'layouts passed');
  }finally{await browser.close()}
})();
