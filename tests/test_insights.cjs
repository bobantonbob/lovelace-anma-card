const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../src/model.js');
const I=require('../src/insights.js');

test('Energy Map preserves appliance bindings and flags double counting',()=>{
  const layout=M.applyTemplate(M.empty(),'energy_map');
  layout.powerFlow.insights={load:'sensor.home',ev:'sensor.car'};
  const exported=JSON.parse(M.exportHomeAssistantYaml(layout).split('layout: ')[1]);
  assert.equal(exported.template,'energy_map');
  const c=exported.powerFlow.insights;
  const state=(state,unit_of_measurement)=>({state,attributes:{unit_of_measurement}});
  const hass={states:{'sensor.home':state('2','kW'),'sensor.car':state('800','W')}};
  assert.equal(I.mapData(layout,c,hass,false).values[7],1.2);
  hass.states['sensor.car'].state='3000';
  assert.equal(I.mapData(layout,c,hass,false).over,true);
  assert.equal(I.mapData(layout,c,null,false).values[7],null);
});

test('Smart Day handles overnight tariffs and requires a complete forecast',()=>{
  const layout=M.applyTemplate(M.empty(),'smart_day');
  layout.powerFlow.insights={night:0,day:4,start:23,end:7,surplus:'sensor.forecast'};
  const c=M.validate(layout).powerFlow.insights;
  const empty=I.plan(c,null,false);
  assert.equal(empty.best,null);
  assert.equal(empty.prices[23],0);
  assert.equal(empty.prices[7],4);
  const hourly_kw=Array(24).fill(0);
  hourly_kw.splice(11,4,1,3,4,2);
  const hass={states:{'sensor.forecast':{attributes:{hourly_kw}}}};
  assert.equal(I.plan(c,hass,false).best,12);
  hourly_kw.pop();
  assert.equal(I.plan(c,hass,false).best,null);
});

test('Both insights preserve 24 additional power meters through YAML',()=>{
  const appliances=Array.from({length:24},(_,i)=>({name:'Device '+i,entity:'sensor.device_'+i}));
  for(const template of ['energy_map','smart_day']){
    const layout=M.applyTemplate(M.empty(),template);
    layout.powerFlow.insights={load:'sensor.home',washer:'sensor.wash',appliances};
    const c=JSON.parse(M.exportHomeAssistantYaml(layout).split('layout: ')[1]).powerFlow.insights;
    assert.deepEqual(c.appliances,appliances);
    assert.equal(c.washer,'sensor.wash');
    const watts=state=>({state,attributes:{unit_of_measurement:'W'}});
    const states={'sensor.home':watts(3000),...Object.fromEntries(appliances.map(a=>[a.entity,watts(100)]))};
    c.appliances.push(appliances[0],{entity:'sensor.missing'});
    const result=I.mapData(layout,c,{states},false);
    assert.equal(result.duplicate,true);
    assert.equal(result.values.at(-2),null);
    assert.ok(Math.abs(result.values.at(-1)-.6)<1e-8);
  }
});
