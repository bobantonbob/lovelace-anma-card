/* ANMA Deye LCD menus, transcribed from the owner's 2026-11-16 reference video.
 * Values come exclusively from explicitly bound HA entities, never from the video. */
(function(root){
  'use strict';
  const pages={},fields=[];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function field(name,label,type='number'){
    if(!fields.some(f=>f[0]===name))fields.push([name,type,label]);
    if(type==='switch')return `<label class="lcd-setting lcd-check" data-setting="${name}"><input type="checkbox" disabled><span>${label}</span></label>`;
    return `<label class="lcd-setting lcd-number" data-setting="${name}"><span class="lcd-label">${label}</span><span class="lcd-number-value">${type==='select'?'<select disabled><option>—</option></select>':'<input type="text" inputmode="decimal" placeholder="—" disabled>'}<span class="lcd-unit"></span></span></label>`;
  }
  const n=(id,label)=>field(id,label),c=(id,label)=>field(id,label,'switch'),s=(id,label)=>field(id,label,'select');
  const grid=items=>`<div class="deye-field-grid">${items.join('')}</div>`;
  const live=(id,label)=>`<div class="deye-live"><span>${label}</span><b data-live="${id}">—</b></div>`;
  const table=(headers,rows)=>`<div class="deye-table-wrap"><table class="deye-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  pages['battery:2']=grid([s('lithium_mode','Lithium Mode'),n('battery_shutdown_soc','Shutdown %'),n('battery_low_soc','Low Batt %'),n('battery_restart_soc','Restart %')]);
  pages['work:1']='<div class="deye-tou-heading"><span>Charge</span>'+c('time_of_use','Time Of Use')+'</div><div class="deye-tou-schedule">'+table(['Grid','Gen','Sell','Time','Power','Batt','Gen'],Array.from({length:6},(_,i)=>{const p='tou_'+(i+1),next='tou_'+((i+1)%6+1);return [c(p+'_grid',''),c(p+'_gen',''),c(p+'_sell',''),'<div class="deye-time-range">'+s(p+'_time','')+s(next+'_time','')+'</div>',n(p+'_power',''),n(p+'_soc',''),n(p+'_gen_soc','')];}))+'<p class="deye-scroll-hint">Scroll sideways to see Batt and Gen</p></div>';
  pages['work:2']='<h3>Time Of Use · Week</h3>'+grid(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>c('tou_'+d.toLowerCase(),d)));
  pages['smart:0']='<div class="deye-submenu">'+['Smart CT','Smart Switch','Smart EV Charge','Smart TX'].map((t,i)=>`<button type="button" data-deye-page="smart:${i+1}">${t}</button>`).join('')+'</div>';
  pages['smart:1']=grid([s('smart_ct_1','CT1'),c('smart_ct_1_enable','Enable CT1'),s('smart_ct_2','CT2'),c('smart_ct_2_enable','Enable CT2')]);
  const slots=(prefix,count)=>table(['Start','End','ON SOC','OFF SOC','Enable'],Array.from({length:count},(_,i)=>{const p=prefix+'_'+(i+1);return [s(p+'_start',''),s(p+'_end',''),n(p+'_on_soc',''),n(p+'_off_soc',''),c(p+'_enable','')];}));
  pages['smart:2']=grid([s('smart_switch','Switch'),c('smart_switch_enable','Enable'),c('smart_switch_time','Time Mode'),c('smart_switch_manual','Manual Mode'),c('smart_switch_off_grid','Off grid off')])+slots('smart_switch',4)+grid(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>c('smart_switch_'+d.toLowerCase(),d)));
  pages['smart:3']=grid([s('ev_serial','SN'),s('ev_charge_mode','Plug and play / Time of charge'),c('ev_free_watt','Free Watt'),c('ev_soc_control','ADJ SOC'),n('ev_solar_soc','Solar Only SOC'),c('ev_off_grid','OFF EV Charge OFF'),c('ev_grid_port','EV Charge Connect at Grid Port'),c('ev_load_port','EV Charge Connect at LD Port')])+slots('ev',4)+n('ev_max_power','Max charge power');
  pages['smart:4']=grid([s('smart_tx_channel','Channel')])+ '<p class="settings-hint">Smart TX · Reset is not exposed as a persistent switch.</p>';
  pages['grid:0']=grid([c('grid_settings_unlock','Unlock Grid Setting'),s('grid_mode','Grid Mode'),s('grid_frequency','Grid Frequency'),s('grid_output_voltage','INV Output Voltage'),s('grid_type','Grid Type')]);
  pages['grid:1']=table(['','Normal connect','Reconnect after trip'],['ramp','low_frequency','high_frequency','low_voltage','high_voltage','time'].map(k=>[k.replaceAll('_',' '),n('grid_connect_'+k,''),n('grid_reconnect_'+k,'')]));
  pages['grid:2']=n('grid_over_voltage_mean','Over Voltage Uv (10 min)')+table(['Protection','Threshold','Time'],['HV1','HV2','HV3','LV1','LV2','LV3','HF1','HF2','HF3','LF1','LF2','LF3'].map(k=>[k,n('grid_'+k.toLowerCase(),''),n('grid_'+k.toLowerCase()+'_time','')]));
  pages['grid:3']=grid([c('grid_p_lf','P(Lf)'),c('grid_p_hf','P(Hf)')])+table(['','Over Frequency','Under Frequency'],['droop','start_frequency','stop_frequency','start_delay','stop_delay'].map(k=>[k.replaceAll('_',' '),n('grid_over_'+k,''),n('grid_under_'+k,'')]));
  const curve=(prefix,a,b)=>table(['Point',a,b],Array.from({length:4},(_,i)=>[i+1,n(prefix+'_'+(i+1)+'_x',''),n(prefix+'_'+(i+1)+'_y','')]));
  pages['grid:4']=grid([c('grid_pu','P(U)'),c('grid_qu','Q(U)'),n('grid_v_tau','Tau'),n('grid_v_lock_in','Lock-in Power'),n('grid_v_lock_out','Lock-out Power')])+curve('grid_vw','Voltage','Power')+curve('grid_vq','Voltage','Reactive power');
  pages['grid:5']=grid([n('grid_fixed_q','Fixed Q'),n('grid_p_tau','Tau'),c('grid_pfp','PF(P)'),c('grid_qp','Q(P)'),n('grid_p_lock_in','Lock-in'),n('grid_p_lock_out','Lock-out')])+curve('grid_pq','Power','Q')+curve('grid_pf','Power','PF');
  pages['grid:6']=grid([c('grid_lvrt','LVRT'),c('grid_hvrt','HVRT'),c('grid_zero_i','Zero I mode')])+table(['','Voltage','Time'],['HV3','HV2','HV1','LV1','LV2'].map(k=>[k,n('grid_rt_'+k.toLowerCase(),''),n('grid_rt_'+k.toLowerCase()+'_time','')]));
  pages['gen:0']=grid([s('gen_port_mode','Mode'),n('generator_rated_power','Rated Power'),n('smart_load_power','SmartLoad Output Power'),c('ac_couple_grid','AC couple on grid side'),c('ac_couple_load','AC couple on load side'),c('gen_grid_input','GEN connect to Grid input'),c('smart_load_always_on','On Grid always on'),c('smart_load_off_grid_off','Off grid immediately off'),n('micro_inverter_on_soc','Micro Inv Input ON %'),n('micro_inverter_off_soc','OFF %'),n('ac_couple_high_frequency','AC Couple Freq High')]);
  pages['basic:0']=grid([c('time_sync','Time Syncs'),c('beep','Beep'),c('auto_dim','Auto Dim'),n('clock_year','Year'),n('clock_month','Month'),n('clock_day','Day'),n('clock_hour','Hour'),n('clock_minute','Minute'),c('clock_24_hour','24-Hour'),c('settings_lock','Lock out all changes')]);
  pages['basic:1']='<label class="lcd-number deye-language-setting"><span class="lcd-label">Language Select</span><span class="lcd-number-value"><select data-ui-language aria-label="Language Select"><option value="en">English</option><option value="uk">Українська</option></select></span></label>'+live('pack_version','Pack Version');
  pages['advanced:0']=grid([c('solar_arc_fault','Solar Arc Fault ON'),n('backup_delay','Backup Delay'),c('system_selfcheck','System selfcheck'),c('generator_peak_shaving','Gen peak-shaving'),c('drm','DRM'),n('ct_ratio','CT Ratio'),c('neutral_earth_bond','Neutral to earth bonding'),c('bms_error_stop','BMS_Err_Stop'),c('cei_report','CEI 0-21 Report')]);
  pages['advanced:1']=grid([c('parallel','Parallel'),s('parallel_role','Master / Slave'),n('modbus_address','Modbus SN'),s('parallel_phase','A / B / C Phase'),c('external_meter_ct','Ex Meter For CT'),s('meter_select','Meter Select'),s('meter_phase_a','A Phase'),s('meter_phase_b','B Phase'),s('meter_phase_c','C Phase'),c('disable_smart_ct','Disable Smart CT'),c('grid_tie_meter_2','Grid Tie Meter2')]);
  pages['advanced:2']=grid([1,2,3].map(i=>c('mppt_'+i+'_wind','MPPT'+i+' WindTurbine')))+table(['Point','Voltage','Current'],Array.from({length:12},(_,i)=>['V'+(i+1),n('wind_'+(i+1)+'_voltage',''),n('wind_'+(i+1)+'_current','')]));
  pages['advanced:3']=grid([s('ats','ATS'),n('export_power_limit','Export P limiter'),n('import_power_limit','Import P limiter'),n('ac_output_limit','AC Output P Limit'),n('ac_backup_limit','AC backup P Limit'),c('low_noise','Low Noise Mode'),c('low_power_low_batt','Low Power Mode-Low Batt'),c('mppt_multi_point','MPPT Multi Point Scanning'),...[1,2,3].map(i=>c('pv_'+i+'_enable','PV'+i+' Enable'))]);
  pages['device:0']=grid([live('inverter_serial','Inverter ID'),live('hmi_version','HMI Version'),live('main_version','MAIN Version')])+'<h3>Alarms Code / Occurred</h3><div data-alarm-history>—</div>';
  const batteryExtra=grid([c('disable_tou_grid_off','Disable TOU When Grid Off'),c('battery_supply_grid_cut','Batt Supply @ Grid Cut'),c('enable_grid_start','Enable grid start value'),n('generator_charge_stop_soc','Gen charge stop %'),n('grid_charge_stop_soc','Grid charge stop %')]);
  const menus={battery:['Batt Mode','Batt Set2','Batt Set3'],work:['Work Mode1','Work Mode2','Work Mode3'],smart:['Smart Devices','Smart CT','Smart Switch','Smart EV Charge','Smart TX'],grid:['Grid Set1','Connect','IP Protection','F(W)','V(W) / V(Q)','P(Q) / P(F)','LVRT'],gen:['PORT Set1'],basic:['Basic Set1','Basic Set2'],advanced:['Func Set1','Parallel','Wind Set','Func Set4'],device:['Device Info.']};
  // Keep firmware order and grouping; never populate controls with reference-video values.
  const column=items=>`<div class="deye-column">${items.join('')}</div>`;
  const columns=(left,right)=>`<div class="deye-columns">${column(left)}${column(right)}</div>`;
  const box=(title,content)=>`<fieldset class="deye-box"><legend>${title}</legend>${content}</fieldset>`;
  const valueFirst=(id,label)=>n(id,label).replace('lcd-number"','lcd-number deye-value-first"');
  pages['battery:1']=`<div class="deye-charge-start"><span>Start</span>${n('generator_start','')}${n('grid_start','')}${c('generator_force','Gen Force')}<span>A</span>${n('generator_charge_current','')}${n('grid_charge_current','')}<span></span></div>`+
    `<div class="deye-charge-options">${c('generator_charge','Gen Charge')}${c('grid_charge','Grid Charge')}${c('generator_signal','Gen Signal')}${c('disable_tou_grid_off','Disable TOU When Grid Off')}${c('battery_supply_grid_cut','Batt Supply @ Grid Cut')}${c('enable_grid_start','Enable grid start value')}${valueFirst('generator_charge_stop_soc','Gen charge stop %')}${valueFirst('grid_charge_stop_soc','Grid charge stop %')}</div>`;
  pages['battery:2']=`<div class="deye-battery-thresholds">${s('lithium_mode','Lithium Mode')}${n('battery_shutdown_soc','Shutdown %')}${n('battery_low_soc','Low Batt %')}${n('battery_restart_soc','Restart %')}</div>`;
  pages['work:2']='<div class="deye-week">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>c('tou_'+d.toLowerCase(),d)).join('')+'</div>';
  pages['smart:1']='<div class="deye-ct">'+s('smart_ct_1','CT1')+c('smart_ct_1_enable','Enable')+s('smart_ct_2','CT2')+c('smart_ct_2_enable','Enable')+'</div>';
  pages['grid:0']=c('grid_settings_unlock','Unlock Grid Setting')+s('grid_mode','Grid Mode')+columns([s('grid_frequency','Grid Frequency')],[s('grid_output_voltage','INV Output Voltage')])+s('grid_type','Grid Type');
  const connection=(prefix,title)=>box(title,n(prefix+'_ramp','ramp')+grid([n(prefix+'_low_frequency','low frequency'),n(prefix+'_high_frequency','high frequency'),n(prefix+'_low_voltage','low voltage'),n(prefix+'_high_voltage','high voltage')]));
  pages['grid:1']=connection('grid_connect','Normal connect')+connection('grid_reconnect','Reconnect after trip')+n('grid_reconnect_time','Reconnect after trip · Time');
  const protection=(keys)=>table(['Protection','Threshold','Time'],keys.map(k=>[k,n('grid_'+k.toLowerCase(),''),n('grid_'+k.toLowerCase()+'_time','')]));
  pages['grid:2']=n('grid_over_voltage_mean','Over Voltage Uv (10 min)')+columns([protection(['HV3','HV2','HV1','LV1','LV2','LV3'])],[protection(['HF3','HF2','HF1','LF1','LF2','LF3'])]);
  const frequency=(prefix,title)=>box(title,n(prefix+'_droop','droop')+grid(['start_frequency','stop_frequency','start_delay','stop_delay'].map(k=>n(prefix+'_'+k,k.replaceAll('_',' ')))));
  pages['grid:3']=grid([c('grid_p_lf','P(Lf)'),c('grid_p_hf','P(Hf)')])+frequency('grid_over','Over Frequency')+frequency('grid_under','Under Frequency');
  pages['grid:4']=n('grid_v_tau','Tau')+columns([box('P(U)',c('grid_pu','P(U)')+curve('grid_vw','Voltage','Power'))],[box('Q(U)',c('grid_qu','Q(U)')+grid([n('grid_v_lock_in','Lock-in Power'),n('grid_v_lock_out','Lock-out Power')])+curve('grid_vq','Voltage','Reactive power'))]);
  pages['grid:5']=grid([n('grid_fixed_q','Fixed Q'),n('grid_p_tau','Tau')])+columns([box('Q(P)',c('grid_qp','Q(P)')+curve('grid_pq','Power','Q'))],[box('PF(P)',c('grid_pfp','PF(P)')+grid([n('grid_p_lock_in','Lock-in'),n('grid_p_lock_out','Lock-out')])+curve('grid_pf','Power','PF'))]);
  pages['gen:0']=columns([s('gen_port_mode','Mode'),n('generator_rated_power','Rated Power'),n('smart_load_power','SmartLoad Output Power'),grid([n('micro_inverter_on_soc','Micro Inv Input ON %'),n('micro_inverter_off_soc','OFF %')])],[c('ac_couple_grid','AC couple on grid side'),c('ac_couple_load','AC couple on load side'),c('gen_grid_input','GEN connect to Grid input'),c('smart_load_always_on','On Grid always on'),c('smart_load_off_grid_off','Off grid immediately off'),n('ac_couple_high_frequency','AC Couple Freq High')]);
  pages['basic:0']='<div class="deye-inline">'+[c('time_sync','Time Syncs'),c('beep','Beep'),c('auto_dim','Auto Dim')].join('')+'</div><div class="deye-calendar">'+[n('clock_year','Year'),n('clock_month','Month'),n('clock_day','Day')].join('')+'</div><div class="deye-calendar">'+[c('clock_24_hour','24-Hour'),n('clock_hour','Hour'),n('clock_minute','Minute')].join('')+'</div>'+c('settings_lock','Lock out all changes');
  pages['advanced:1']=columns([c('parallel','Parallel'),s('parallel_role','Master / Slave')],[n('modbus_address','Modbus SN'),s('parallel_phase','A / B / C Phase')])+box('Ex Meter For CT',columns([c('external_meter_ct','Ex Meter For CT'),...['a','b','c'].map(p=>s('meter_phase_'+p,p.toUpperCase()+' Phase'))],[s('meter_select','Meter Select'),c('disable_smart_ct','Disable Smart CT'),c('grid_tie_meter_2','Grid Tie Meter2')]));
  const windRows=start=>table(['Point','Voltage','Current'],Array.from({length:6},(_,i)=>{const point=start+i;return ['V'+point,n('wind_'+point+'_voltage',''),n('wind_'+point+'_current','')];}));
  pages['advanced:2']='<div class="deye-inline">'+[1,2,3].map(i=>c('mppt_'+i+'_wind','MPPT'+i+' WindTurbine')).join('')+'</div>'+columns([windRows(1)],[windRows(7)]);
  pages['advanced:3']=grid([s('ats','ATS'),n('ac_output_limit','AC Output P Limit')])+'<div class="deye-calendar">'+[n('export_power_limit','Export P limiter'),n('import_power_limit','Import P limiter'),n('ac_backup_limit','AC backup P Limit')].join('')+'</div>'+box('',column([c('low_noise','Low Noise Mode'),c('low_power_low_batt','Low Power Mode-Low Batt'),c('mppt_multi_point','MPPT Multi Point Scanning')])+'<div class="deye-inline">'+[1,2,3].map(i=>c('pv_'+i+'_enable','PV'+i+' Enable')).join('')+'</div>');
  // Firmware-sized grid pages: compact rows, no generic table headings.
  const compactRows=rows=>'<div class="deye-register-rows">'+rows.map(row=>'<div class="deye-register-row">'+row.join('')+'</div>').join('')+'</div>';
  const connectBlock=(p,title,ramp)=>'<div class="deye-connect-block"><div class="deye-grid-line"><b>'+title+'</b>'+n(p+'_ramp',ramp)+'</div>'+grid([n(p+'_low_frequency','Low frequency'),n(p+'_high_frequency','High frequency'),n(p+'_low_voltage','Low voltage'),n(p+'_high_voltage','High voltage')])+'</div>';
  pages['grid:1']=connectBlock('grid_connect','Normal connect','Normal Ramp rate')+connectBlock('grid_reconnect','Reconnect after trip','Reconnect Ramp rate')+grid([n('grid_reconnect_time','Reconnection Time'),n('grid_reconnect_pf','PF')]);
  const ipRows=keys=>compactRows(keys.map((k,i)=>[n('grid_'+k.toLowerCase(),k),i===0||i===5?'<span></span>':n('grid_'+k.toLowerCase()+'_time','')]));
  pages['grid:2']=n('grid_over_voltage_mean','Over Voltage Uv (10 min)')+columns([ipRows(['HV3','HV2','HV1','LV1','LV2','LV3'])],[ipRows(['HF3','HF2','HF1','LF1','LF2','LF3'])]);
  const freqBlock=(p,title)=>'<div class="deye-frequency-box"><div class="deye-grid-line"><b>'+title+'</b>'+n(p+'_droop','Droop f')+'</div>'+grid(['start_frequency','stop_frequency','start_delay','stop_delay'].map(k=>n(p+'_'+k,k.replaceAll('_',' '))))+'</div>';
  pages['grid:3']=grid([c('grid_p_lf','P(Lf)'),c('grid_p_hf','P(Hf)')])+freqBlock('grid_over','Over Frequency')+freqBlock('grid_under','Under Frequency');
  const points=(p,x,y)=>compactRows([1,2,3,4].map(i=>[n(p+'_'+i+'_x',x+i),n(p+'_'+i+'_y',y+i)]));
  pages['grid:4']=grid([n('grid_min_cosphi','Mincosphi'),c('grid_qu','Q(U)')])+columns([box('',c('grid_pu','P(U)')+n('grid_v_tau','R.T(3Tau)')+points('grid_vw','V','P'))],[n('grid_q_tau','R.T(3Tau)'),box('',grid([n('grid_v_lock_in','Lock-in/Pn'),n('grid_v_lock_out','Lock-out/Pn')])+points('grid_vq','V','Q'))]);
  pages['grid:5']=grid([n('grid_fixed_q','Fixed Q'),n('grid_p_tau','R.T(3Tau)')])+columns([c('grid_qp','Q(P)'),box('',points('grid_pq','P','Q'))],[c('grid_pfp','PF(P)'),box('',grid([n('grid_p_lock_in','Lock-in/Pn'),n('grid_p_lock_out','Lock-out/Pn')])+points('grid_pf','P','PF'))]);
  pages['grid:6']='<div class="deye-inline">'+[c('grid_lvrt','LVRT'),c('grid_hvrt','HVRT'),c('grid_zero_i','Zero I mode')].join('')+'</div><div class="deye-lvrt-box">'+box('',compactRows(['HV3','HV2','HV1','LV1','LV2'].map(k=>[n('grid_rt_'+k.toLowerCase(),k),n('grid_rt_'+k.toLowerCase()+'_time',k+'_T')])))+'</div>';
  const radio=(id,label)=>{s(id,label);return `<label class="lcd-setting lcd-check deye-radio" data-setting="${id}"><input type="radio" name="${id}" data-option-label="${label}" value="${label}" disabled><span>${label}</span></label>`;};
  const inactive=label=>`<label class="lcd-check deye-inactive"><input type="checkbox" disabled><span>${label}</span></label>`;
  const stepper=(id,label)=>n(id,label).replace('<input ',`<button type="button" data-step="1" disabled aria-label="+">+</button><input `).replace('<span class="lcd-unit">','<button type="button" data-step="-1" disabled aria-label="−">−</button><span class="lcd-unit">');
  pages['gen:0']='<div class="deye-gen-layout">'+column(['<b>Mode</b>',radio('gen_port_mode','Generator Input'),n('generator_rated_power','Rated Power'),radio('gen_port_mode','SmartLoad Output'),n('smart_load_power','Power'),radio('gen_port_mode','Micro Inv Input'),grid([n('micro_inverter_on_soc','ON'),n('micro_inverter_off_soc','OFF')])])+column([c('ac_couple_grid','AC couple on grid side'),c('ac_couple_load','AC couple on load side'),c('gen_grid_input','GEN connect to Grid input'),c('smart_load_always_on','On Grid always on'),c('smart_load_off_grid_off','Off grid immediately off'),n('ac_couple_high_frequency','AC Couple Frz High')])+'</div>';
  pages['basic:0']='<div class="deye-inline">'+[c('time_sync','Time Syncs'),c('beep','Beep'),c('auto_dim','Auto Dim')].join('')+'</div><div class="deye-calendar deye-clock">'+[stepper('clock_year','Year'),stepper('clock_month','Month'),stepper('clock_day','Day'),c('clock_24_hour','24-Hour'),stepper('clock_hour','Hour'),stepper('clock_minute','Minute')].join('')+'</div>'+grid([inactive('Factory Reset'),c('settings_lock','Lock out all changes')]);
  pages['basic:1']='<div class="deye-language-center">'+pages['basic:1']+'</div>';
  pages['advanced:0']=columns([c('solar_arc_fault','Solar Arc Fault ON'),'<div class="deye-indent">'+inactive('Clear Arc_Fault')+'</div>',c('system_selfcheck','System selfcheck'),c('drm','DRM'),c('neutral_earth_bond','Neutral to earth bonding'),c('bms_error_stop','BMS_Err_Stop')],[n('backup_delay','Backup Delay'),'<div class="deye-advanced-spacer"></div>',c('generator_peak_shaving','Gen peak-shaving'),n('ct_ratio','CT Ratio'),'<div></div>',c('cei_report','CEI 0-21 Report')]);
  pages['advanced:1']='<div class="deye-parallel-top">'+column([c('parallel','Parallel'),radio('parallel_role','Master'),radio('parallel_role','Slave')])+n('modbus_address','Modbus SN')+column(['A Phase','B Phase','C Phase'].map(v=>radio('parallel_phase',v)))+'</div><div class="deye-parallel-bottom">'+columns([c('external_meter_ct','Ex_Meter For CT'),...['a','b','c'].map(p=>s('meter_phase_'+p,p.toUpperCase()+' Phase'))],[s('meter_select','Meter Select'),c('disable_smart_ct','Disable Smart CT'),c('grid_tie_meter_2','Grid Tie Meter2')])+'</div>';
  const windCompact=start=>compactRows(Array.from({length:6},(_,j)=>{const i=start+j;return [n('wind_'+i+'_voltage','V'+i),n('wind_'+i+'_current','')];}));
  pages['advanced:2']='<div class="deye-inline">'+[1,2,3].map(i=>c('mppt_'+i+'_wind','MPPT'+i+' WindTurbine')).join('')+'</div>'+columns([windCompact(1)],[windCompact(7)]);
  pages['advanced:3']='<div class="deye-function-limits">'+grid([s('ats','ATS'),n('ac_output_limit','AC Output P Limit')])+'<div class="deye-calendar">'+[n('export_power_limit','Export P limiter'),n('import_power_limit','Import P limiter'),n('ac_backup_limit','AC backup P Limit')].join('')+'</div></div><div class="deye-parallel-bottom">'+column([c('low_noise','Low Noise Mode'),c('low_power_low_batt','Low Power Mode-Low Batt'),c('mppt_multi_point','MPPT Multi Point Scanning')])+'<div class="deye-inline">'+[1,2,3].map(i=>c('pv_'+i+'_enable','PV'+i+' Enable')).join('')+'</div></div>';
  pages['grid:0']=c('grid_settings_unlock','Unlock Grid Setting')+s('grid_mode','Grid Mode')+columns(['<span>Grid Frequency</span>',radio('grid_frequency','50Hz'),radio('grid_frequency','60Hz')],[s('grid_output_voltage','INV Output Voltage')])+'<div class="deye-grid-type"><span>Grid Type</span>'+column(['Single Phase','120/240V Split Phase','120/208V 3 Phase'].map(v=>radio('grid_type',v)))+'</div>';
  const workCt=s('work_ct_phase','CT-L1');
  // Match firmware grouping without changing entity keys or write semantics.
  pages['grid:0']='<div class="deye-grid-unlock">'+c('grid_settings_unlock','Unlock Grid Setting')+'</div>'+s('grid_mode','Grid Mode')+'<div class="deye-grid-frequency"><span>Grid Frequency</span>'+column([radio('grid_frequency','50Hz'),radio('grid_frequency','60Hz')])+s('grid_output_voltage','INV Output Voltage')+'</div><div class="deye-grid-type"><span>Grid Type</span>'+column(['Single Phase','120/240V Split Phase','120/208V 3 Phase'].map(v=>radio('grid_type',v)))+'</div>';
  pages['grid:5']=columns([grid([n('grid_fixed_q','Fixed Q'),n('grid_p_tau','R.T(3Tau)')]),c('grid_qp','Q(P)'),box('',points('grid_pq','P','Q'))],[c('grid_pfp','PF(P)'),box('',grid([n('grid_p_lock_in','Lock-in/Pn'),n('grid_p_lock_out','Lock-out/Pn')])+points('grid_pf','P','PF'))]);
  // SG0*LP1 controls from the owner's existing Solarman profile. Addresses are
  // audit metadata only: the card always writes through HA entities, never Modbus.
  const sg0lp1Controls = [
  {
    "key": "sg0lp1_number_self_check_time",
    "name": "Self-check time",
    "domain": "number",
    "suffix": "self_check_time",
    "menu": "basic",
    "registers": [
      21
    ]
  },
  {
    "key": "sg0lp1_datetime_date_time",
    "name": "Date & Time",
    "domain": "datetime",
    "suffix": "date_time",
    "menu": "basic",
    "registers": [
      22,
      23,
      24
    ]
  },
  {
    "key": "sg0lp1_switch_inverter",
    "name": "Inverter enabled",
    "domain": "switch",
    "suffix": "",
    "menu": "basic",
    "registers": [
      43
    ]
  },
  {
    "key": "sg0lp1_select_battery_control_mode",
    "name": "Battery Control Mode",
    "domain": "select",
    "suffix": "battery_control_mode",
    "menu": "battery",
    "registers": [
      200
    ]
  },
  {
    "key": "sg0lp1_number_battery_equalization",
    "name": "Battery Equalization",
    "domain": "number",
    "suffix": "battery_equalization",
    "menu": "battery",
    "registers": [
      201
    ]
  },
  {
    "key": "sg0lp1_number_battery_absorption",
    "name": "Battery Absorption",
    "domain": "number",
    "suffix": "battery_absorption",
    "menu": "battery",
    "registers": [
      202
    ]
  },
  {
    "key": "sg0lp1_number_battery_float",
    "name": "Battery Float",
    "domain": "number",
    "suffix": "battery_float",
    "menu": "battery",
    "registers": [
      203
    ]
  },
  {
    "key": "sg0lp1_number_battery_capacity",
    "name": "Battery Capacity",
    "domain": "number",
    "suffix": "battery_capacity",
    "menu": "battery",
    "registers": [
      204
    ]
  },
  {
    "key": "sg0lp1_number_battery_empty",
    "name": "Battery Empty",
    "domain": "number",
    "suffix": "battery_empty",
    "menu": "battery",
    "registers": [
      205
    ]
  },
  {
    "key": "sg0lp1_number_zero_export_power",
    "name": "Zero Export power",
    "domain": "number",
    "suffix": "zero_export_power",
    "menu": "work",
    "registers": [
      206
    ]
  },
  {
    "key": "sg0lp1_number_battery_equalization_cycle",
    "name": "Battery Equalization Cycle",
    "domain": "number",
    "suffix": "battery_equalization_cycle",
    "menu": "battery",
    "registers": [
      207
    ]
  },
  {
    "key": "sg0lp1_number_battery_equalization_time",
    "name": "Battery Equalization Time",
    "domain": "number",
    "suffix": "battery_equalization_time",
    "menu": "battery",
    "registers": [
      208
    ]
  },
  {
    "key": "sg0lp1_number_battery_temperature_compensation",
    "name": "Battery Temperature Compensation",
    "domain": "number",
    "suffix": "battery_temperature_compensation",
    "menu": "battery",
    "registers": [
      209
    ]
  },
  {
    "key": "sg0lp1_number_battery_max_charging_current",
    "name": "Battery Max Charging Current",
    "domain": "number",
    "suffix": "battery_max_charging_current",
    "menu": "battery",
    "registers": [
      210
    ]
  },
  {
    "key": "sg0lp1_number_battery_max_discharging_current",
    "name": "Battery Max Discharging Current",
    "domain": "number",
    "suffix": "battery_max_discharging_current",
    "menu": "battery",
    "registers": [
      211
    ]
  },
  {
    "key": "sg0lp1_select_battery_operation_mode",
    "name": "Battery Operation Mode",
    "domain": "select",
    "suffix": "battery_operation_mode",
    "menu": "battery",
    "registers": [
      213
    ]
  },
  {
    "key": "sg0lp1_switch_battery_wake_up",
    "name": "Battery Wake Up",
    "domain": "switch",
    "suffix": "battery_wake_up",
    "menu": "battery",
    "registers": [
      214
    ]
  },
  {
    "key": "sg0lp1_number_battery_resistance",
    "name": "Battery Resistance",
    "domain": "number",
    "suffix": "battery_resistance",
    "menu": "battery",
    "registers": [
      215
    ]
  },
  {
    "key": "sg0lp1_number_battery_charging_efficiency",
    "name": "Battery Charging efficiency",
    "domain": "number",
    "suffix": "battery_charging_efficiency",
    "menu": "battery",
    "registers": [
      216
    ]
  },
  {
    "key": "sg0lp1_number_battery_shutdown_soc",
    "name": "Battery Shutdown SOC",
    "domain": "number",
    "suffix": "battery_shutdown_soc",
    "menu": "battery",
    "registers": [
      217
    ]
  },
  {
    "key": "sg0lp1_number_battery_restart_soc",
    "name": "Battery Restart SOC",
    "domain": "number",
    "suffix": "battery_restart_soc",
    "menu": "battery",
    "registers": [
      218
    ]
  },
  {
    "key": "sg0lp1_number_battery_low_soc",
    "name": "Battery Low SOC",
    "domain": "number",
    "suffix": "battery_low_soc",
    "menu": "battery",
    "registers": [
      219
    ]
  },
  {
    "key": "sg0lp1_number_battery_shutdown_voltage",
    "name": "Battery Shutdown Voltage",
    "domain": "number",
    "suffix": "battery_shutdown_voltage",
    "menu": "battery",
    "registers": [
      220
    ]
  },
  {
    "key": "sg0lp1_number_battery_restart_voltage",
    "name": "Battery Restart Voltage",
    "domain": "number",
    "suffix": "battery_restart_voltage",
    "menu": "battery",
    "registers": [
      221
    ]
  },
  {
    "key": "sg0lp1_number_battery_low_voltage",
    "name": "Battery Low Voltage",
    "domain": "number",
    "suffix": "battery_low_voltage",
    "menu": "battery",
    "registers": [
      222
    ]
  },
  {
    "key": "sg0lp1_number_generator_operating_time",
    "name": "Generator Operating Time",
    "domain": "number",
    "suffix": "generator_operating_time",
    "menu": "gen",
    "registers": [
      223
    ]
  },
  {
    "key": "sg0lp1_number_generator_cooling_time",
    "name": "Generator Cooling Time",
    "domain": "number",
    "suffix": "generator_cooling_time",
    "menu": "gen",
    "registers": [
      224
    ]
  },
  {
    "key": "sg0lp1_number_battery_generator_charging_start_voltage",
    "name": "Battery Generator Charging Start Voltage",
    "domain": "number",
    "suffix": "battery_generator_charging_start_voltage",
    "menu": "battery",
    "registers": [
      225
    ]
  },
  {
    "key": "sg0lp1_number_battery_generator_charging_start",
    "name": "Battery Generator Charging Start",
    "domain": "number",
    "suffix": "battery_generator_charging_start",
    "menu": "battery",
    "registers": [
      226
    ]
  },
  {
    "key": "sg0lp1_number_battery_generator_charging_current",
    "name": "Battery Generator Charging Current",
    "domain": "number",
    "suffix": "battery_generator_charging_current",
    "menu": "battery",
    "registers": [
      227
    ]
  },
  {
    "key": "sg0lp1_number_battery_grid_charging_start_voltage",
    "name": "Battery Grid Charging Start Voltage",
    "domain": "number",
    "suffix": "battery_grid_charging_start_voltage",
    "menu": "battery",
    "registers": [
      228
    ]
  },
  {
    "key": "sg0lp1_number_battery_grid_charging_start",
    "name": "Battery Grid Charging Start",
    "domain": "number",
    "suffix": "battery_grid_charging_start",
    "menu": "battery",
    "registers": [
      229
    ]
  },
  {
    "key": "sg0lp1_number_battery_grid_charging_current",
    "name": "Battery Grid Charging Current",
    "domain": "number",
    "suffix": "battery_grid_charging_current",
    "menu": "battery",
    "registers": [
      230
    ]
  },
  {
    "key": "sg0lp1_switch_battery_generator_charging",
    "name": "Battery Generator Charging",
    "domain": "switch",
    "suffix": "battery_generator_charging",
    "menu": "battery",
    "registers": [
      231
    ]
  },
  {
    "key": "sg0lp1_switch_battery_grid_charging",
    "name": "Battery Grid Charging",
    "domain": "switch",
    "suffix": "battery_grid_charging",
    "menu": "battery",
    "registers": [
      232
    ]
  },
  {
    "key": "sg0lp1_switch_generator",
    "name": "Generator",
    "domain": "switch",
    "suffix": "generator",
    "menu": "gen",
    "registers": [
      234
    ]
  },
  {
    "key": "sg0lp1_select_io_mode",
    "name": "IO Mode",
    "domain": "select",
    "suffix": "io_mode",
    "menu": "gen",
    "registers": [
      235
    ]
  },
  {
    "key": "sg0lp1_number_smartload_off_voltage",
    "name": "SmartLoad Off Voltage",
    "domain": "number",
    "suffix": "smartload_off_voltage",
    "menu": "gen",
    "registers": [
      236
    ]
  },
  {
    "key": "sg0lp1_number_smartload_off",
    "name": "SmartLoad Off",
    "domain": "number",
    "suffix": "smartload_off",
    "menu": "gen",
    "registers": [
      237
    ]
  },
  {
    "key": "sg0lp1_number_smartload_on_voltage",
    "name": "SmartLoad On Voltage",
    "domain": "number",
    "suffix": "smartload_on_voltage",
    "menu": "gen",
    "registers": [
      238
    ]
  },
  {
    "key": "sg0lp1_number_smartload_on",
    "name": "SmartLoad On",
    "domain": "number",
    "suffix": "smartload_on",
    "menu": "gen",
    "registers": [
      239
    ]
  },
  {
    "key": "sg0lp1_number_generator_min_pv_power",
    "name": "Generator Min PV Power",
    "domain": "number",
    "suffix": "generator_min_pv_power",
    "menu": "gen",
    "registers": [
      241
    ]
  },
  {
    "key": "sg0lp1_select_charging_signal",
    "name": "Charging Signal",
    "domain": "select",
    "suffix": "charging_signal",
    "menu": "gen",
    "registers": [
      242
    ]
  },
  {
    "key": "sg0lp1_select_energy_pattern",
    "name": "Energy Pattern",
    "domain": "select",
    "suffix": "energy_pattern",
    "menu": "work",
    "registers": [
      243
    ]
  },
  {
    "key": "sg0lp1_select_work_mode",
    "name": "Work Mode",
    "domain": "select",
    "suffix": "work_mode",
    "menu": "work",
    "registers": [
      244
    ]
  },
  {
    "key": "sg0lp1_number_export_surplus_power",
    "name": "Export Surplus Power",
    "domain": "number",
    "suffix": "export_surplus_power",
    "menu": "work",
    "registers": [
      245
    ]
  },
  {
    "key": "sg0lp1_switch_export_surplus",
    "name": "Export Surplus",
    "domain": "switch",
    "suffix": "export_surplus",
    "menu": "work",
    "registers": [
      247
    ]
  },
  {
    "key": "sg0lp1_number_pv_power",
    "name": "PV Power",
    "domain": "number",
    "suffix": "pv_power",
    "menu": "work",
    "registers": [
      53
    ]
  },
  {
    "key": "sg0lp1_select_time_of_use",
    "name": "Time of Use",
    "domain": "select",
    "suffix": "time_of_use",
    "menu": "work",
    "registers": [
      248
    ]
  },
  {
    "key": "sg0lp1_time_program_1_time",
    "name": "Program 1 Time",
    "domain": "time",
    "suffix": "program_1_time",
    "menu": "work",
    "registers": [
      250
    ]
  },
  {
    "key": "sg0lp1_time_program_2_time",
    "name": "Program 2 Time",
    "domain": "time",
    "suffix": "program_2_time",
    "menu": "work",
    "registers": [
      251
    ]
  },
  {
    "key": "sg0lp1_time_program_3_time",
    "name": "Program 3 Time",
    "domain": "time",
    "suffix": "program_3_time",
    "menu": "work",
    "registers": [
      252
    ]
  },
  {
    "key": "sg0lp1_time_program_4_time",
    "name": "Program 4 Time",
    "domain": "time",
    "suffix": "program_4_time",
    "menu": "work",
    "registers": [
      253
    ]
  },
  {
    "key": "sg0lp1_time_program_5_time",
    "name": "Program 5 Time",
    "domain": "time",
    "suffix": "program_5_time",
    "menu": "work",
    "registers": [
      254
    ]
  },
  {
    "key": "sg0lp1_time_program_6_time",
    "name": "Program 6 Time",
    "domain": "time",
    "suffix": "program_6_time",
    "menu": "work",
    "registers": [
      255
    ]
  },
  {
    "key": "sg0lp1_number_program_1_power",
    "name": "Program 1 Power",
    "domain": "number",
    "suffix": "program_1_power",
    "menu": "work",
    "registers": [
      256
    ]
  },
  {
    "key": "sg0lp1_number_program_2_power",
    "name": "Program 2 Power",
    "domain": "number",
    "suffix": "program_2_power",
    "menu": "work",
    "registers": [
      257
    ]
  },
  {
    "key": "sg0lp1_number_program_3_power",
    "name": "Program 3 Power",
    "domain": "number",
    "suffix": "program_3_power",
    "menu": "work",
    "registers": [
      258
    ]
  },
  {
    "key": "sg0lp1_number_program_4_power",
    "name": "Program 4 Power",
    "domain": "number",
    "suffix": "program_4_power",
    "menu": "work",
    "registers": [
      259
    ]
  },
  {
    "key": "sg0lp1_number_program_5_power",
    "name": "Program 5 Power",
    "domain": "number",
    "suffix": "program_5_power",
    "menu": "work",
    "registers": [
      260
    ]
  },
  {
    "key": "sg0lp1_number_program_6_power",
    "name": "Program 6 Power",
    "domain": "number",
    "suffix": "program_6_power",
    "menu": "work",
    "registers": [
      261
    ]
  },
  {
    "key": "sg0lp1_number_program_1_voltage",
    "name": "Program 1 Voltage",
    "domain": "number",
    "suffix": "program_1_voltage",
    "menu": "work",
    "registers": [
      262
    ]
  },
  {
    "key": "sg0lp1_number_program_2_voltage",
    "name": "Program 2 Voltage",
    "domain": "number",
    "suffix": "program_2_voltage",
    "menu": "work",
    "registers": [
      263
    ]
  },
  {
    "key": "sg0lp1_number_program_3_voltage",
    "name": "Program 3 Voltage",
    "domain": "number",
    "suffix": "program_3_voltage",
    "menu": "work",
    "registers": [
      264
    ]
  },
  {
    "key": "sg0lp1_number_program_4_voltage",
    "name": "Program 4 Voltage",
    "domain": "number",
    "suffix": "program_4_voltage",
    "menu": "work",
    "registers": [
      265
    ]
  },
  {
    "key": "sg0lp1_number_program_5_voltage",
    "name": "Program 5 Voltage",
    "domain": "number",
    "suffix": "program_5_voltage",
    "menu": "work",
    "registers": [
      266
    ]
  },
  {
    "key": "sg0lp1_number_program_6_voltage",
    "name": "Program 6 Voltage",
    "domain": "number",
    "suffix": "program_6_voltage",
    "menu": "work",
    "registers": [
      267
    ]
  },
  {
    "key": "sg0lp1_number_program_1_soc",
    "name": "Program 1 SOC",
    "domain": "number",
    "suffix": "program_1_soc",
    "menu": "work",
    "registers": [
      268
    ]
  },
  {
    "key": "sg0lp1_number_program_2_soc",
    "name": "Program 2 SOC",
    "domain": "number",
    "suffix": "program_2_soc",
    "menu": "work",
    "registers": [
      269
    ]
  },
  {
    "key": "sg0lp1_number_program_3_soc",
    "name": "Program 3 SOC",
    "domain": "number",
    "suffix": "program_3_soc",
    "menu": "work",
    "registers": [
      270
    ]
  },
  {
    "key": "sg0lp1_number_program_4_soc",
    "name": "Program 4 SOC",
    "domain": "number",
    "suffix": "program_4_soc",
    "menu": "work",
    "registers": [
      271
    ]
  },
  {
    "key": "sg0lp1_number_program_5_soc",
    "name": "Program 5 SOC",
    "domain": "number",
    "suffix": "program_5_soc",
    "menu": "work",
    "registers": [
      272
    ]
  },
  {
    "key": "sg0lp1_number_program_6_soc",
    "name": "Program 6 SOC",
    "domain": "number",
    "suffix": "program_6_soc",
    "menu": "work",
    "registers": [
      273
    ]
  },
  {
    "key": "sg0lp1_select_program_1_charging",
    "name": "Program 1 Charging",
    "domain": "select",
    "suffix": "program_1_charging",
    "menu": "work",
    "registers": [
      274
    ]
  },
  {
    "key": "sg0lp1_select_program_2_charging",
    "name": "Program 2 Charging",
    "domain": "select",
    "suffix": "program_2_charging",
    "menu": "work",
    "registers": [
      275
    ]
  },
  {
    "key": "sg0lp1_select_program_3_charging",
    "name": "Program 3 Charging",
    "domain": "select",
    "suffix": "program_3_charging",
    "menu": "work",
    "registers": [
      276
    ]
  },
  {
    "key": "sg0lp1_select_program_4_charging",
    "name": "Program 4 Charging",
    "domain": "select",
    "suffix": "program_4_charging",
    "menu": "work",
    "registers": [
      277
    ]
  },
  {
    "key": "sg0lp1_select_program_5_charging",
    "name": "Program 5 Charging",
    "domain": "select",
    "suffix": "program_5_charging",
    "menu": "work",
    "registers": [
      278
    ]
  },
  {
    "key": "sg0lp1_select_program_6_charging",
    "name": "Program 6 Charging",
    "domain": "select",
    "suffix": "program_6_charging",
    "menu": "work",
    "registers": [
      279
    ]
  },
  {
    "key": "sg0lp1_switch_microinverter_export_cut_off",
    "name": "Microinverter Export cut-off",
    "domain": "switch",
    "suffix": "microinverter_export_cut_off",
    "menu": "gen",
    "registers": [
      280
    ]
  },
  {
    "key": "sg0lp1_switch_generator_peak_shaving",
    "name": "Generator Peak shaving",
    "domain": "switch",
    "suffix": "generator_peak_shaving",
    "menu": "gen",
    "registers": [
      280
    ]
  },
  {
    "key": "sg0lp1_switch_grid_peak_shaving",
    "name": "Grid Peak shaving",
    "domain": "switch",
    "suffix": "grid_peak_shaving",
    "menu": "grid",
    "registers": [
      280
    ]
  },
  {
    "key": "sg0lp1_switch_generator_on_grid",
    "name": "Generator On-Grid",
    "domain": "switch",
    "suffix": "generator_on_grid",
    "menu": "gen",
    "registers": [
      280
    ]
  },
  {
    "key": "sg0lp1_switch_off_grid",
    "name": "Off Grid",
    "domain": "switch",
    "suffix": "off_grid",
    "menu": "grid",
    "registers": [
      281
    ]
  },
  {
    "key": "sg0lp1_select_grid_frequency",
    "name": "Grid Frequency",
    "domain": "select",
    "suffix": "grid_frequency",
    "menu": "grid",
    "registers": [
      285
    ]
  },
  {
    "key": "sg0lp1_number_grid_voltage_protection_high",
    "name": "Grid voltage protection - high",
    "domain": "number",
    "suffix": "grid_voltage_protection_high",
    "menu": "grid",
    "registers": [
      287
    ]
  },
  {
    "key": "sg0lp1_number_grid_voltage_protection_low",
    "name": "Grid voltage protection - low",
    "domain": "number",
    "suffix": "grid_voltage_protection_low",
    "menu": "grid",
    "registers": [
      288
    ]
  },
  {
    "key": "sg0lp1_number_grid_frequency_protection_high",
    "name": "Grid frequency protection - high",
    "domain": "number",
    "suffix": "grid_frequency_protection_high",
    "menu": "grid",
    "registers": [
      289
    ]
  },
  {
    "key": "sg0lp1_number_grid_frequency_protection_low",
    "name": "Grid frequency protection - low",
    "domain": "number",
    "suffix": "grid_frequency_protection_low",
    "menu": "grid",
    "registers": [
      290
    ]
  },
  {
    "key": "sg0lp1_switch_generator_grid_side",
    "name": "Generator Grid side",
    "domain": "switch",
    "suffix": "generator_grid_side",
    "menu": "gen",
    "registers": [
      291
    ]
  },
  {
    "key": "sg0lp1_number_generator_peak_shaving",
    "name": "Generator Peak shaving",
    "domain": "number",
    "suffix": "generator_peak_shaving",
    "menu": "gen",
    "registers": [
      292
    ]
  },
  {
    "key": "sg0lp1_number_grid_peak_shaving",
    "name": "Grid Peak shaving",
    "domain": "number",
    "suffix": "grid_peak_shaving",
    "menu": "grid",
    "registers": [
      293
    ]
  },
  {
    "key": "sg0lp1_select_battery_bms_type",
    "name": "Battery BMS Type",
    "domain": "select",
    "suffix": "battery_bms_type",
    "menu": "battery",
    "registers": [
      325
    ]
  },
  {
    "key": "sg0lp1_select_meter",
    "name": "Meter",
    "domain": "select",
    "suffix": "meter",
    "menu": "basic",
    "registers": [
      326
    ]
  },
  {
    "key": "sg0lp1_select_ac_coupling",
    "name": "AC Coupling",
    "domain": "select",
    "suffix": "ac_coupling",
    "menu": "gen",
    "registers": [
      326
    ]
  }
];
  for(const menu of ['battery','work','grid','gen','basic']){
    const items=sg0lp1Controls.filter(item=>item.menu===menu);
    for(let offset=0;offset<items.length;offset+=6){
      const index=menus[menu].length;
      menus[menu].push('Solarman '+(Math.floor(offset/6)+1));
      pages[menu+':'+index]='<p class="settings-hint">SG0*LP1 · Solarman</p>'+grid(items.slice(offset,offset+6).map(item=>field(item.key,item.name,item.domain==='time'?'select':item.domain)));
      for(const item of items.slice(offset,offset+6))fields.find(f=>f[0]===item.key)[1]=item.domain;
    }
  }
  root.AnmaDeyePages={pages,fields,menus,esc,batteryExtra,workCt,sg0lp1Controls,css:`
    :host{container-type:inline-size;max-width:var(--lcd-viewport-width,720px);margin-inline:auto;width:100%}
    .deye-function-limits .lcd-number:not([data-setting="ats"]){flex-direction:column-reverse;align-items:flex-start}.settings-page[data-settings-page="basic:0"]>.deye-inline{grid-template-columns:repeat(3,minmax(0,1fr))!important}
    .deye-gen-layout{display:grid;grid-template-columns:1fr 1fr;gap:16px}.deye-gen-layout .lcd-number{flex-direction:column;align-items:flex-start}.deye-gen-layout .deye-column{justify-content:space-between}.deye-clock .lcd-number{flex-direction:column;align-items:stretch}.deye-clock .lcd-number-value{display:flex;max-inline-size:none!important;inline-size:100%!important}.deye-clock input{min-width:0;width:100%}.deye-clock button{background:#dce8bf;color:#18302c;border:1px solid #eef6dd;min-width:24px;font:inherit}.deye-language-center{display:grid;justify-items:center;gap:18px;padding-top:70px}.deye-language-center .deye-language-setting{display:flex;flex-direction:column;text-align:center;gap:10px}.deye-language-center .deye-live{justify-content:center;gap:6px}.deye-parallel-top{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}.deye-parallel-top>.lcd-number{flex-direction:column;align-items:center}.deye-parallel-bottom{border-top:1px solid #cad9cd;padding-top:10px}.deye-radio input{border-radius:50%}.deye-indent{padding-left:25px}.deye-advanced-spacer{height:24px}
    .settings:has(:is([data-settings-page^="gen:"],[data-settings-page^="basic:"],[data-settings-page^="advanced:"]):not([hidden])){aspect-ratio:1.65;min-block-size:0}.settings-page:is([data-settings-page^="gen:"],[data-settings-page^="basic:"],[data-settings-page^="advanced:"]){font-size:clamp(11px,2.2cqi,15px);gap:10px;padding:2px}.settings-page:is([data-settings-page^="gen:"],[data-settings-page^="basic:"],[data-settings-page^="advanced:"]) .lcd-number-value{inline-size:5.5em}.settings-page:is([data-settings-page^="gen:"],[data-settings-page^="basic:"],[data-settings-page^="advanced:"]) .lcd-number input{min-height:26px}.settings-page[data-settings-page="advanced:0"] .deye-column{display:grid;grid-template-rows:repeat(6,1fr);gap:4px}
    .deye-register-rows{display:grid;gap:7px}.deye-register-row,.deye-grid-line{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}.deye-connect-block{padding-bottom:8px;border-bottom:1px solid #b8cfce}.deye-grid-line{margin-bottom:8px}.deye-frequency-box{border:1px solid #b8cfce;padding:8px;border-radius:4px}.deye-lvrt-box{width:60%}
    .settings:has([data-settings-page^="grid:"]:not([hidden])){aspect-ratio:1.65;min-block-size:0}
    .settings-page[data-settings-page^="grid:"]{font-size:clamp(11px,2.2cqi,15px);gap:8px;padding:2px}.settings-page[data-settings-page^="grid:"] .lcd-number-value{inline-size:5.2em;min-width:0}.settings-page[data-settings-page^="grid:"] .lcd-number input,.settings-page[data-settings-page^="grid:"] .lcd-number select{min-height:24px;font-size:inherit}.settings-page[data-settings-page^="grid:"] .deye-field-grid{gap:8px}.settings-page[data-settings-page^="grid:"] .lcd-number{gap:4px}.settings-page[data-settings-page^="grid:"] .deye-columns{gap:10px}.settings-page[data-settings-page^="grid:"] .deye-box{padding:6px}.settings:has([data-settings-page^="grid:"]:not([hidden])) .settings-feedback{font-size:10px;margin-top:8px}.settings:has([data-settings-page^="grid:"]:not([hidden])) .settings-header h2{font-size:clamp(17px,3.8cqi,26px)}
    .deye-scroll-hint{display:none}@container(max-width:600px){.deye-scroll-hint{display:block;font-size:12px;margin:6px 0}}.deye-tou-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.deye-time-range{display:flex;gap:3px;min-width:116px}.deye-time-range .lcd-number{flex:1;min-width:0}.deye-time-range select{padding:2px;font-size:12px}.deye-tou-schedule .deye-table{table-layout:auto;min-width:500px}.deye-tou-schedule .deye-table-wrap{overflow-x:auto}.deye-work-sell{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.deye-work-sell .lcd-number-value{inline-size:3em}.lcd-work-modes{gap:10px}.lcd-pattern{margin-block:8px}.settings-page[data-settings-page="work:0"] .lcd-page-bottom{margin-top:8px}.deye-week{padding-top:18px}
    .settings{aspect-ratio:1.5;min-block-size:320px;background:linear-gradient(150deg,#25205f 0%,#2a3067 52%,#086567 100%)}
    .settings-header{background:linear-gradient(100deg,#138bac,#28778e);padding:6px 12px}.settings-header h2{font-size:clamp(18px,3.8cqi,28px)}
    .settings-body{grid-template-columns:minmax(0,1fr) clamp(48px,9cqi,68px)}.settings-page{font-size:clamp(13px,2.4cqi,18px);flex:0 0 auto;gap:12px;padding:8px}.settings-main{gap:12px}.lcd-page-bottom{margin-top:8px}.settings-feedback{margin-top:auto}
    .settings-nav,.settings-actions{flex:none}.settings-nav{grid-template-rows:56px auto 56px}.settings-actions{grid-template-rows:repeat(2,56px)}.settings-controls{justify-content:flex-start}.settings-page-name{font-size:13px}.settings-button svg{width:28px}.settings-tile{font-size:clamp(14px,3cqi,22px)}
    .lcd-number input,.lcd-number select{min-height:32px}.lcd-check{min-height:32px}.lcd-check input{width:24px;height:24px;flex:none}.lcd-number-value{inline-size:6.5em}.settings-hint{font-size:12px}
    .deye-columns,.deye-charge-options{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px 18px}.deye-column{display:flex;flex-direction:column;gap:10px;min-width:0}.deye-box{min-width:0;padding:8px;margin:0;border:1px solid #a7d7de;border-radius:3px}.deye-box legend{font-size:.85em;padding:0 5px}.deye-box>.lcd-number{margin-bottom:8px}
    .deye-inline,.deye-calendar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.deye-calendar .lcd-number{flex-direction:column;align-items:flex-start}.deye-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.deye-week .lcd-check{flex-direction:column-reverse;gap:8px}.deye-ct{display:grid;grid-template-columns:1fr auto 1fr auto;gap:8px}
    .deye-charge-start{display:grid;grid-template-columns:auto 1fr 1fr 1.2fr;gap:10px 16px;align-items:center}.deye-charge-start .lcd-label:empty{display:none}.deye-charge-start .lcd-number-value{inline-size:100%}.deye-charge-options .lcd-number-value{inline-size:5em}.deye-value-first .lcd-number-value{order:-1}.deye-charge-options .lcd-check{align-items:center}.deye-battery-thresholds{display:grid;gap:14px;max-width:30em;padding:8px 0}.deye-battery-thresholds .lcd-number{display:grid;grid-template-columns:minmax(0,1fr) minmax(100px,1fr);gap:20px}.deye-battery-thresholds .lcd-number-value{inline-size:100%;max-inline-size:10em}
    .deye-field-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65em}.deye-field-grid .lcd-number{justify-content:space-between}.deye-field-grid .lcd-label{flex:1}.deye-field-grid .lcd-number-value{width:42%;min-width:0}
    .deye-table-wrap{overflow:auto;max-width:100%}.deye-table{border-collapse:collapse;width:100%;font-size:.76em}.deye-table th,.deye-table td{padding:.25em;border-bottom:1px solid #ffffff35;text-align:center}.deye-table .lcd-number-value{width:100%;min-width:3em}.deye-table .lcd-label:empty{display:none}.deye-table .lcd-number{display:block}.deye-table input{min-width:0!important;width:100%}.deye-table .lcd-check{justify-content:center}.lcd-number select{width:100%;min-width:0;background:#e0edc4;color:#162d2c;font:inherit;border:0;padding:3px}.deye-submenu{display:grid;grid-template-columns:1fr 1fr;gap:2em;padding:2em .5em}.deye-submenu button{background:linear-gradient(#f0f7db,#bccfae);color:#162c2e;border:1px solid white;padding:1em;font:inherit;cursor:pointer}.deye-live{display:flex;justify-content:space-between;gap:10px}.settings-page h3{font-size:1em;margin:.2em 0}.settings-main [data-alarm-history]{white-space:pre-wrap;font-size:.8em}.settings-page{gap:.6em}.settings-page .settings-hint{font-size:.65em}
    @container(max-width:600px){.settings:has([data-settings-page^="grid:"]:not([hidden])){aspect-ratio:auto;min-block-size:460px}.deye-lvrt-box{width:100%}}
    @container(max-width:600px){.settings:has(:is([data-settings-page^="gen:"],[data-settings-page^="basic:"],[data-settings-page^="advanced:"]):not([hidden])){aspect-ratio:auto;min-block-size:460px}.deye-clock{grid-template-columns:repeat(3,minmax(0,1fr))}.deye-gen-layout{gap:8px}.deye-language-center{padding-top:50px}}
    .deye-language-setting{display:grid;grid-template-columns:1fr 1fr;gap:12px}.deye-language-setting .lcd-number-value{inline-size:100%;max-inline-size:18rem}.deye-language-setting select{min-height:36px}
    @container (max-width:600px){.settings{aspect-ratio:auto;min-block-size:390px;max-block-size:min(76svh,650px)}.settings-body{overflow:hidden}.settings-main{overflow:auto;overscroll-behavior:contain}.settings-page{font-size:13px;padding:4px}.settings-nav{grid-template-rows:44px auto 44px}.settings-actions{grid-template-rows:44px 44px}.settings-page-name{font-size:11px}.lcd-number input,.lcd-number select{min-height:36px}.lcd-check{min-height:36px}.deye-columns{gap:8px}.deye-column{gap:8px}.deye-field-grid{gap:8px}.deye-field-grid .lcd-number-value{width:100%}.deye-table{font-size:12px}.deye-table select{font-size:12px}.deye-submenu{gap:1em;padding:1em 0}.deye-language-setting{grid-template-columns:1fr}.deye-language-setting .lcd-number-value{max-inline-size:none}.deye-charge-start{grid-template-columns:auto 1fr 1fr;gap:8px}.deye-charge-start>[data-setting=generator_force]{grid-column:1/-1;grid-row:3}.deye-charge-start>span:last-child{display:none}.deye-charge-options{gap:8px}.deye-charge-options .lcd-number{flex-direction:column;align-items:flex-start}.deye-charge-options .lcd-number-value{inline-size:100%}.deye-charge-options .lcd-check{align-items:flex-start}.deye-charge-options .lcd-check input{width:22px;height:22px}.deye-week{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:14px}.deye-calendar{gap:5px}.deye-calendar .lcd-number-value{inline-size:100%;max-inline-size:100%}.deye-inline{grid-template-columns:repeat(2,minmax(0,1fr))}.deye-ct{grid-template-columns:1fr auto}.deye-columns .lcd-number{flex-direction:column;align-items:flex-start}.deye-columns .lcd-number-value{inline-size:100%}.deye-battery-thresholds .lcd-number{grid-template-columns:1fr 1fr;gap:8px}.deye-battery-thresholds .lcd-number-value{max-inline-size:100%}}
    .deye-firmware-viewport .settings-controls{height:100%}.deye-firmware-viewport .settings-nav,.deye-firmware-viewport .settings-actions{flex:1}.deye-firmware-viewport .settings-nav{grid-template-rows:1fr auto 1fr}.deye-firmware-viewport .settings-actions{grid-template-rows:1fr 1fr}
    .deye-firmware-viewport{width:720px;container-type:inline-size;transform-origin:top left}.deye-firmware-viewport .settings{aspect-ratio:1.65!important;min-block-size:0!important;max-block-size:none!important;width:100%}.deye-firmware-viewport .settings-page{font-size:18px;padding:4px;gap:10px}.deye-firmware-viewport .settings-feedback{margin-top:8px;font-size:10px}.deye-firmware-viewport .settings-hint{font-size:10px}.deye-grid-type{display:grid;grid-template-columns:1fr 2fr;align-items:start;gap:12px}.deye-firmware-viewport .deye-battery-thresholds{max-width:390px}.deye-firmware-viewport .deye-week{padding-top:25px}.deye-firmware-viewport .deye-tou-schedule .deye-table{font-size:13px}.deye-firmware-viewport .deye-tou-schedule .deye-table th{white-space:nowrap}.deye-firmware-viewport .lcd-number input,.deye-firmware-viewport .lcd-number select{min-height:26px}.deye-firmware-viewport .deye-charge-start{grid-template-columns:auto 1fr 1fr 1.2fr}.deye-firmware-viewport .settings-page[data-settings-page="battery:1"]{gap:12px}
    .deye-firmware-viewport .settings-main,.deye-firmware-viewport .settings-body,.deye-firmware-viewport .deye-table-wrap{overflow:hidden!important}.deye-fit-content{display:flex;flex-direction:column;gap:8px;flex:none;transform-origin:top left}.deye-firmware-viewport .deye-fit-content .settings-page{font-size:inherit}.deye-firmware-viewport .deye-fit-content .settings-feedback{flex:none;margin-top:6px}.deye-firmware-viewport .deye-scroll-hint{display:none!important}
    .deye-firmware-viewport .settings{height:408px!important;aspect-ratio:auto!important}.deye-firmware-viewport .settings-header{height:46px;box-sizing:border-box;padding:4px 14px}.deye-firmware-viewport .settings-header h2{font-size:30px!important}.deye-firmware-viewport .settings-body{padding:10px 12px;gap:12px;grid-template-columns:minmax(0,1fr) 64px}.deye-firmware-viewport .settings-controls{gap:4px}.deye-firmware-viewport .settings-nav{flex:1.35}.deye-firmware-viewport .settings-actions{flex:1}.deye-firmware-viewport [data-view-only],.deye-firmware-viewport [data-no-settings]{display:none!important}.deye-firmware-viewport .lcd-battery-mode{grid-template-columns:40% 60%;gap:4px}.deye-firmware-viewport .lcd-battery-limits{gap:12px;padding-top:36px}.deye-firmware-viewport .lcd-battery-limits .lcd-number{justify-content:space-between}.deye-firmware-viewport .lcd-battery-limits .lcd-number-value{inline-size:95px}.deye-firmware-viewport .lcd-check{min-height:34px}.deye-firmware-viewport .lcd-check input{width:24px;height:24px}.deye-firmware-viewport .deye-charge-start{grid-template-columns:60px 110px 110px 1fr;gap:10px 12px}.deye-firmware-viewport .deye-charge-options{gap:8px 12px}.deye-firmware-viewport .deye-battery-thresholds{max-width:470px;gap:22px}.deye-firmware-viewport .deye-battery-thresholds .lcd-number{grid-template-columns:220px 170px}.deye-firmware-viewport .deye-week{padding-top:35px}

    /* Grid uses the full reference canvas; register labels must never shrink into letters. */
    .deye-firmware-viewport .settings-page[data-settings-page^="grid:"]{font-size:17px!important;gap:9px;padding:2px;line-height:1.2}
    .settings-page[data-settings-page^="grid:"] .lcd-label{overflow-wrap:normal;word-break:normal}
    .settings-page[data-settings-page^="grid:"] .lcd-number-value{inline-size:96px;max-inline-size:none;flex:0 1 96px}
    .settings-page[data-settings-page^="grid:"] .lcd-number{min-width:0;justify-content:space-between}
    .settings-page[data-settings-page^="grid:"] .lcd-check{min-height:28px}
    .settings-page[data-settings-page^="grid:"] .deye-register-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
    .settings-page[data-settings-page^="grid:"] .deye-register-row .lcd-label{white-space:nowrap;flex:none}
    .settings-page[data-settings-page^="grid:"] .deye-register-row .lcd-number-value{width:auto;inline-size:auto;flex:1;min-width:0}
    .settings-page[data-settings-page^="grid:"] .deye-register-row .lcd-label:empty{display:none}
    .settings-page[data-settings-page^="grid:"] .deye-register-rows{gap:12px}
    .settings-page[data-settings-page^="grid:"] .deye-grid-line{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-bottom:13px}
    .settings-page[data-settings-page^="grid:"] .deye-grid-line b{font-size:.95em;font-weight:600}
    .settings-page[data-settings-page^="grid:"] .deye-field-grid{gap:12px 10px}
    .settings-page[data-settings-page="grid:0"]{gap:15px}
    .deye-grid-frequency{display:grid;grid-template-columns:155px 115px 1fr;gap:8px;align-items:start}
    .deye-grid-frequency>.lcd-number{flex-direction:column;align-self:end;align-items:center;gap:5px}
    .deye-grid-frequency>.lcd-number .lcd-number-value{flex:none;inline-size:165px}
    .deye-grid-frequency .deye-column{gap:4px}
    .settings-page[data-settings-page="grid:0"] .deye-grid-type{grid-template-columns:155px 1fr;gap:8px;margin-top:12px}
    .settings-page[data-settings-page="grid:0"]>[data-setting="grid_mode"]{justify-content:flex-start;gap:15px}
    .settings-page[data-settings-page="grid:0"]>[data-setting="grid_mode"] .lcd-number-value{flex:none;inline-size:300px}
    .deye-grid-unlock{width:280px}
    .settings-page[data-settings-page="grid:2"]>[data-setting]{justify-content:flex-end;font-size:.9em}
    .settings-page[data-settings-page="grid:2"] .deye-register-row{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)}
    .settings-page:is([data-settings-page="grid:4"],[data-settings-page="grid:5"]) .deye-box>.deye-field-grid .lcd-number{flex-direction:column;align-items:stretch;gap:5px}
    .settings-page:is([data-settings-page="grid:4"],[data-settings-page="grid:5"]) .deye-box>.deye-field-grid .lcd-label{white-space:nowrap;font-size:.9em;text-align:center}
    .settings-page:is([data-settings-page="grid:4"],[data-settings-page="grid:5"]) .deye-box>.deye-field-grid .lcd-number-value{inline-size:100%;width:100%;flex:none}
    .settings-page:is([data-settings-page="grid:4"],[data-settings-page="grid:5"]) .deye-box>.deye-field-grid{margin-bottom:14px}
    .settings-page[data-settings-page="grid:5"] .deye-column:first-child>.deye-field-grid{grid-template-columns:1fr 1.2fr;font-size:.75em;gap:6px}
    .settings-page[data-settings-page="grid:5"] .deye-column:first-child>.deye-field-grid .lcd-number{flex-direction:column;align-items:stretch}
    .settings-page[data-settings-page="grid:5"] .deye-column:first-child>.deye-field-grid .lcd-number-value{flex:none;inline-size:100%;width:100%}
    .settings-page[data-settings-page="grid:5"] .deye-column:first-child>.lcd-check{justify-content:center}
    .settings-page[data-settings-page="grid:6"] .deye-lvrt-box{width:60%}
    .settings-page[data-settings-page="grid:6"] .deye-register-row{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}
    .anma-only{display:none}:host([data-theme="anma"]) .anma-only{display:inline}:host([data-theme="anma"]) .symbol .classic-only{display:none}:host([data-theme="anma"]) ha-card{background:#202429;border:1px solid #454b52}:host([data-theme="anma"]) .screen{background:#202429}:host([data-theme="anma"]) .top,:host([data-theme="anma"]) .scale,:host([data-theme="anma"]) .unit{fill:#cbd1d8}:host([data-theme="anma"]) .track{stroke:#383e45}:host([data-theme="anma"]) .fill{stroke:#ff8a32}:host([data-theme="anma"]) .value,:host([data-theme="anma"]) .soc,:host([data-theme="anma"]) .status-text{fill:#ff943f}:host([data-theme="anma"]) .status{fill:#292e34;stroke:#ff8a32}:host([data-theme="anma"]) .wire-track{stroke:#858d96}:host([data-theme="anma"]) .dot,:host([data-theme="anma"]) .arrow{fill:#ff8a32}:host([data-theme="anma"]) [data-gear]{fill:#ff8a32}:host([data-theme="anma"]) .settings,:host([data-theme="anma"]) .details-screen{background:#24282e;color:#edf0f4}:host([data-theme="anma"]) .settings-header,:host([data-theme="anma"]) .details-header{background:#30363e;border-bottom:2px solid #ff8a32}:host([data-theme="anma"]) .settings-button{background:#30363e;border-color:#ff8a32;color:#ff9a4e}:host([data-theme="anma"]) .lcd-number input,:host([data-theme="anma"]) .lcd-number select{background:#414954;color:#fff}:host([data-theme="anma"]) .settings-tile{background:#30363e;border-color:#ff8a32;color:#fff}:host([data-theme="anma"]) .grid-outage [fill="#ffffff"]{fill:#202429}
  `};
})(typeof window!=='undefined'?window:globalThis);
