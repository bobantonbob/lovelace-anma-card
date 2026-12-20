const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../src/model.js');
const A=require('../src/advisor.js');
const state=(state,unit_of_measurement)=>({state,attributes:{unit_of_measurement}});
function sample(){
  const layout=M.applyTemplate(M.empty(),'advisor');
  layout.powerFlow.advisor=A.normalize({capacity:12,phaseLimit:25,reserve:20,
    sensors:{pv1v:'sensor.volts',pv1a:'sensor.amps',l1a:'sensor.phase'},
    profiles:[{category:'inverters',id:23,fields:{
      mppt_max_voltage_v:{value:500,unit:'V',url:'https://example.org/p.pdf'},
      mppt_min_voltage_v:{value:120},max_input_current_per_mppt_a:{value:10},
      rated_ac_power_w:{value:5,unit:'kW'}}}]});
  return layout;
}
test('Advisor preserves older layouts and exports profile, sources and bindings',()=>{
  const l=sample(),out=JSON.parse(M.exportHomeAssistantYaml(l).split('layout: ')[1]);
  assert.deepEqual(out.powerFlow.advisor,l.powerFlow.advisor);
  assert.equal(out.powerFlow.advisor.profiles[0].fields.rated_ac_power_w,undefined);
  assert.ok(M.applyTemplate(l,'full').widgets.includes('weather'));
  assert.equal(M.validate(l).template,'advisor');
});
test('Runtime uses signed discharge, no fallback to demo',()=>{
  const l=sample(),states={'sensor.battery_power':state(1,'kW'),'sensor.battery_state_of_charge':state(70,'%')};
  assert.equal(A.calculate(l,{states}).hours,6);
  l.powerFlow.advisor.invertBattery=true;
  assert.equal(A.calculate(l,{states}).hours,null);
  assert.equal(A.calculate(l,{}).energy,null);
  states['sensor.battery_state_of_charge']=state(120,'%');
  assert.equal(A.calculate(l,{states}).soc,null);
});
test('MPPT bounds, phase, missing data and safety gating',()=>{
  const l=sample(),states={'sensor.volts':state(500,'V'),'sensor.amps':state(11,'A'),'sensor.phase':state(26,'A')};
  const rows=()=>A.calculate(l,{states}).rows;
  assert.equal(rows()[1].state,'near');
  assert.equal(rows()[2].state,'over');
  assert.equal(rows().find(r=>r.name==='L1').state,'over');
  states['sensor.volts']=state(119,'V');
  assert.equal(rows()[1].state,'below');
  states['sensor.amps']=state(0,'A');
  assert.equal(rows()[1].state,'normal');
  l.powerFlow.advisor.profiles[0].blocked=true;
  assert.equal(rows()[1].state,'unknown');
  states['sensor.volts']=state('unavailable','V');
  assert.equal(rows()[1].state,'missing');
});
