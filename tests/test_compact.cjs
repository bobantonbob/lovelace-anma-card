const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const M = require('../src/model.js');
const path = require('node:path');

test('Studio export renders in the independent Home Assistant bundle', async t => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});
  t.after(()=>browser.close());
  const p = await browser.newPage({viewport:{width:390,height:850}});
  const errors=[];
  p.on('pageerror', e=>errors.push(e.message));
  await p.addScriptTag({path:process.env.ANMA_CARD_PATH || path.resolve(__dirname,'../anma-card.js')});
  const l = M.applyTemplate(M.empty(),'compact');
  l.widgets.push('generator','ev','metric','solar_2');
  l.widgetConfigs.generator={title:'generator'};
  l.widgetConfigs.compact_group={capacity:10,reserve:20,online:'binary_sensor.available',period:15};
  l.bindings.solar_power='sensor.my_roof';
  const yaml=M.exportHomeAssistantYaml(l,{target:'custom_card'});
  assert.ok(yaml.startsWith('type: custom:anma-card\nlayout: '));
  const layout=JSON.parse(yaml.split('layout: ')[1]);
  assert.equal(layout.widgetConfigs.solar.items[0].sensor,'sensor.my_roof');
  await p.evaluate(layout=>{
    const c=window.card=document.createElement('anma-card');
    document.body.append(c);
    c.setConfig({type:'custom:anma-card',layout});
    const s=(v,unit)=>({state:String(v),attributes:{unit_of_measurement:unit}});
    const b=layout.bindings;
    window.calls=[];
    const h=window.ha={language:'uk',states:{
      [b.solar_power]:s(400,'W'),[b.battery_soc]:s(62,'%'),[b.battery_power]:s(800,'W'),
      [b.load_power]:s(1.2,'kW'),[b.grid_power]:s(0,'W')
    },callApi:async(method,url)=>{
      calls.push(url);
      return [[{...s(300,'W'),entity_id:b.solar_power,last_changed:new Date(Date.now()-50000).toISOString()}]];
    }};
    c.hass=h;
  },layout);
  const group=p.locator('.ac-live');
  await group.locator('.ac-read svg').first().waitFor({timeout:3000});
  assert.equal(await group.locator('.ac-read').count(),8);
  assert.match(await group.innerText(),/Генератор/);
  assert.match(await group.innerText(),/Сонце #2/);
  assert.match(await group.locator('[data-widget-role=metric]').innerText(),/Немає даних/);
  for(const width of [1440,820,390]){
    await p.setViewportSize({width,height:850});
    const heights=await group.locator('.ac-tile').evaluateAll(cards=>cards.map(c=>c.offsetHeight));
    assert.equal(new Set(heights).size,1,JSON.stringify(heights));
  }
  assert.match(await group.innerText(),/0,4 kW/);
  assert.doesNotMatch(await group.innerText(),/Дім на резерві/);
  assert.equal(await group.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
  await p.evaluate(()=>{
    ha.states['binary_sensor.available']={state:'off',attributes:{}};
    ha.states['sensor.my_roof'].state='unavailable';
    card.hass={...ha};
  });
  assert.match(await group.innerText(),/Дім на резерві/);
  assert.match(await group.innerText(),/5 h 15 min/);
  assert.match(await group.innerText(),/Немає даних/);
  assert.equal(await p.evaluate(()=>calls.length),1);
  assert.deepEqual(errors,[]);
});
