/* ANMA Energy Advisor — shared studio and offline Lovelace view. */
(function(root){
  'use strict';
  const station=root.AnmaEnergyStation || require('./energy-station.js');
  const types=['inverters','batteries','pv_modules'];
  const fields={
    ac:['rated_ac_power_w','ac_rated_power_w'],count:['num_mppt','number_of_mppt','mppt_count'],
    low:['mppt_min_voltage_v','mppt_voltage_min_v'],high:['mppt_max_voltage_v','mppt_voltage_max_v'],
    dc:['max_dc_voltage_v','max_pv_voltage_v'],start:['startup_voltage_v'],amps:['max_input_current_per_mppt_a'],
    charge:['max_battery_charge_current_a','max_charge_current_a'],discharge:['max_battery_discharge_current_a','max_discharge_current_a'],
    min:['battery_voltage_min_v'],max:['battery_voltage_max_v'],phases:['phase_count'],
    capacity:['nominal_energy_kwh','energy_kwh','nominal_capacity_kwh'],nom:['nominal_voltage_v','battery_nominal_voltage_v'],
    pv:['rated_power_w','pmax_w'],voc:['voc_v'],vmp:['vmp_v'],imp:['imp_a'],isc:['isc_a']
  };
  const keys=new Set(Object.values(fields).flat());
  const clean=s=>typeof s==='string'?s.slice(0,150):'';
  const positive=x=>Number.isFinite(+x)&&+x>0?+x:null;
  function passport(p,type){
    if(!p||p.category!==type||!Number.isSafeInteger(p.id)||p.id<=0)return null;
    const out={id:p.id,category:type,name:clean(p.name),region:clean(p.region),blocked:!!p.blocked,fields:{}};
    if(!out.blocked)for(const [k,f] of Object.entries(p.fields||{})){
      if(!keys.has(k)||!positive(f?.value))continue;
      const unit=k.endsWith('_w')?'W':k.endsWith('_v')?'V':k.endsWith('_a')?'A':k.endsWith('_kwh')?'kWh':'';
      if(unit&&f.unit&&f.unit!==unit&&!(k==='rated_power_w'&&f.unit==='Wp'))continue;
      out.fields[k]={value:+f.value,unit,url:/^https?:\/\//i.test(f.url)?String(f.url).slice(0,1000):'',page:clean(f.page),qualifier:clean(f.qualifier)};
    }
    return out;
  }
  function value(p,key){
    const list=fields[key].map(k=>p?.fields[k]?.value).filter(Number.isFinite);
    return list.length&&list.every(v=>v===list[0])?list[0]:null;
  }
  const base={solar_power:'W',load_power:'W',grid_power:'W',battery_power:'W',battery_soc:'%',battery_voltage:'V',battery_current:'A',ac:'W',forecast:'kWh',tomorrow:'kWh'};
  function normalize(raw){
    const c=raw||{}, profiles=types.map((t,i)=>passport(c.profiles?.[i],t));
    const channels=Math.min(32,Math.max(1,Math.floor(positive(c.channels)||value(profiles[0],'count')||2)));
    const sensors={};
    const strings=Array.from({length:32},(_,i)=>Math.min(1000,Math.floor(positive(c.strings?.[i])||0)));
    for(const [k,v] of Object.entries(c.sensors||{})){
      if((Object.hasOwn(base,k)||/^(pv([1-9]|[12]\d|3[0-2])|l[123])[va]$/.test(k))&&/^sensor\.[a-z0-9_]+$/.test(v))sensors[k]=clean(v);
    }
    const limits=Object.fromEntries(['ac','high','amps','charge','discharge','max'].map(k=>[k,positive(c.limits?.[k])]));
    return {limits,profiles,sensors,strings,channels,reserve:c.reserve!=null&&+c.reserve>=0&&+c.reserve<=100?+c.reserve:20,
      phaseLimit:positive(c.phaseLimit),capacity:positive(c.capacity),invertBattery:!!c.invertBattery,invertGrid:!!c.invertGrid,
      palette:['dark','light'].includes(c.palette)?c.palette:'auto'};
  }
  function reading(state,unit){
    if(!state||String(state.state??'').trim()===''||!Number.isFinite(+state.state))return null;
    const u=state.attributes?.unit_of_measurement;
    if(u===unit)return +state.state;
    if(unit==='W'&&u==='kW')return +state.state*1000;
    if(unit==='kWh'&&u==='Wh')return +state.state/1000;
    return null;
  }
  const demoData={solar_power:4800,load_power:2800,grid_power:-500,battery_power:-1500,battery_soc:76,battery_voltage:51.6,battery_current:-29.1,ac:3300,forecast:31.2,tomorrow:27.6,
    pv1v:356,pv1a:7.2,pv2v:412,pv2a:5.43,l1v:230,l2v:229,l3v:231,l1a:5.2,l2a:4.8,l3a:4.4};
  const demoLimits={ac:6000,low:150,high:650,dc:800,amps:16,charge:80,discharge:100,min:40,max:60,phases:3};
  function calculate(layout,hass,demo=false){
    const c=normalize(layout.powerFlow?.advisor),[inv,bat,panel]=c.profiles;
    const read=(k,u=base[k])=>demo?demoData[k]??null:reading(hass?.states?.[c.sensors[k]||layout.bindings?.[k]],u);
    const limit=k=>demo?demoLimits[k]??null:(value(inv,k)??(inv?.blocked?null:c.limits[k]??null));
    const capacity=demo?18:c.capacity||value(bat,'capacity');
    const signed=(k,rev)=>read(k)==null?null:read(k)*(rev&&!demo?-1:1);
    const power=signed('battery_power',c.invertBattery), grid=signed('grid_power',c.invertGrid);
    const soc=read('battery_soc')>=0&&read('battery_soc')<=100?read('battery_soc'):null;
    const energy=soc!=null&&capacity?capacity*Math.max(0,soc-c.reserve)/100:null;
    const hours=station.runtimeHours(soc,capacity,power,c.reserve);
    const solar=read('solar_power'),load=read('load_power'),rows=[];
    function add(name,v,max,u,min=null){
      const state=v==null?'missing':(max!=null&&v>max)?'over':(min!=null&&v<min)?'below':!max?'unknown':v>=max*.9?'near':'normal';
      rows.push({name,v,max,min,u,state});
    }
    add('AC',read('ac'),limit('ac'),'W');
    for(let i=1;i<=(demo?2:c.channels);i++){
      const a=read('pv'+i+'a','A'), v=read('pv'+i+'v','V');
      add('MPPT '+i,v,limit('high'),'V',a>0?limit('low'):null);
      add('MPPT '+i,a,limit('amps'),'A');
      if(limit('dc')&&v>limit('dc'))add('DC '+i,v,limit('dc'),'V');
    }
    const amps=read('battery_current'),dir=power>0?'discharge':power<0?'charge':null;
    const caps=dir?[limit(dir),demo?null:value(bat,dir)].filter(Number.isFinite):[];
    add('BAT',amps==null?null:Math.abs(amps),caps.length?Math.min(...caps):null,'A');
    add('BAT',read('battery_voltage'),limit('max'),'V',limit('min'));
    for(let i=1;i<=(limit('phases')===1?1:limit('phases')===3||c.sensors.l3v||c.sensors.l3a?3:c.sensors.l2v||c.sensors.l2a?2:1);i++){
      add('L'+i,read('l'+i+'a','A'),demo?25:c.phaseLimit,'A');
      add('L'+i,read('l'+i+'v','V'),null,'V');
    }
    return {c,soc,energy,hours,solar,load,power,grid,rows,forecast:read('forecast'),tomorrow:read('tomorrow'),
      delta:solar!=null&&load!=null?solar-load:null,capacity,panel};
  }
  const el=(tag,cls='',text)=>{
    const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e;
  };
  const fmt=(v,d=1)=>Number.isFinite(v)?String(+v.toFixed(d)):'—';
  const kw=v=>v==null?'—':fmt(v/1000,2)+' kW';

  const css=`
  .anma-energy-advisor,.anma-advisor-editor{--bg:#0c131e;--panel:#182330;--ink:#f1f6ff;--muted:#acbdd0;--line:#344456;--green:#52e679;--orange:#ffa34e;--blue:#76bcff;--purple:#bca4ff;--red:#ff827d;color:var(--ink);font:14px/1.42 system-ui,sans-serif;box-sizing:border-box}
  .anma-energy-advisor.light,.anma-energy-advisor.light .anma-advisor-editor{--bg:#edf3fa;--panel:white;--ink:#152237;--muted:#465e72;--line:#ccd9e6;--green:#087843;--orange:#b94d00;--blue:#1764ad;--purple:#6642b6;--red:#bd2136}
  .anma-energy-advisor{container-type:inline-size;background:var(--bg)!important;grid-column:1/-1;width:100%!important;max-width:100%;height:auto!important;min-width:0;padding:clamp(8px,1.1vw,18px)!important;border-radius:18px;display:block!important;text-align:left;overflow:auto}
  .anma-energy-advisor:fullscreen{width:100vw!important;height:100dvh!important;max-height:none!important;overflow:auto!important;border-radius:0}
  .anma-energy-advisor .av-expand{background:var(--panel);border:1px solid var(--line);color:var(--ink);font:24px system-ui;cursor:pointer;width:42px;height:42px;border-radius:12px}
  .anma-energy-advisor .av-hover{position:relative;touch-action:pan-y;cursor:crosshair}
  .anma-energy-advisor .av-tooltip{position:absolute;top:4px;background:var(--bg);color:var(--ink);border:1px solid var(--line);box-shadow:0 4px 18px #0004;border-radius:10px;font-size:12px;padding:9px;pointer-events:none;width:178px;max-width:100%;z-index:2}
  .anma-energy-advisor .av-tooltip div{display:flex;justify-content:space-between;gap:4px}
  .anma-energy-advisor *,.anma-advisor-editor *{box-sizing:border-box;min-width:0}
  .anma-energy-advisor .av-head,.anma-energy-advisor .av-row,.anma-energy-advisor .av-tabs,.anma-energy-advisor .av-key{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .anma-energy-advisor .av-head{margin-bottom:14px}.anma-energy-advisor .av-brand{font-size:clamp(16px,2.1cqw,26px);font-weight:750;letter-spacing:-.04em}
  .anma-energy-advisor .av-brand:before{content:"";display:inline-block;width:.32em;height:.84em;background:#ff902e;transform:skew(-26deg);box-shadow:.46em 0 #ff902e;margin:0 .9em 0 .25em}
  .anma-energy-advisor .av-tabs{gap:4px}.anma-energy-advisor .av-tabs button,.anma-advisor-editor button,.anma-advisor-editor input,.anma-advisor-editor select{font:inherit;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:9px;padding:8px 13px;cursor:pointer}
  .anma-energy-advisor .av-tabs button[aria-pressed=true],.anma-energy-advisor .av-pill{color:var(--orange);border:1px solid var(--orange);background:#fa8b2318}
  .anma-energy-advisor .av-pill{padding:4px 10px;border-radius:20px;font:bold 11px system-ui}
  .anma-energy-advisor .av-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}
  .anma-energy-advisor .av-box{grid-column:span 12;border:1px solid var(--line);background:linear-gradient(135deg,var(--panel),color-mix(in srgb,var(--panel),var(--bg) 40%));padding:clamp(12px,1.5cqw,23px);border-radius:15px;overflow-wrap:anywhere}
  .anma-energy-advisor .av-small{grid-column:span 4}.anma-energy-advisor .av-wide{grid-column:span 8}
  .anma-energy-advisor .av-title{font-size:clamp(15px,1.48cqw,21px);font-weight:680;letter-spacing:-.025em;margin-bottom:12px}
  .anma-energy-advisor .av-caption,.anma-energy-advisor small{color:var(--muted);font-size:12px;line-height:1.5}
  .anma-energy-advisor .av-kpi{font-size:clamp(19px,2.4cqw,36px);font-weight:730;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
  .anma-energy-advisor .av-dial{position:relative;text-align:center;width:100%;max-width:300px;margin:0 auto}
  .anma-energy-advisor .av-dial b{position:absolute;inset:29% 0 0;font-size:clamp(37px,5.2cqw,70px);color:var(--green);letter-spacing:-.07em}
  .anma-energy-advisor .av-graph{display:block;width:100%;margin:8px auto;max-height:330px}
  .anma-energy-advisor .av-key{justify-content:center;font-size:12px;gap:14px}
  .anma-energy-advisor .av-flow{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;margin:22px 0 12px}
  .anma-energy-advisor .av-art{container-type:size;width:100%;height:14cqw;max-height:210px;display:flex;align-items:center;justify-content:center}
  .anma-energy-advisor .av-art div{background-repeat:no-repeat;filter:drop-shadow(0 8px 7px #0004)}
  .anma-energy-advisor .av-node{border:1px solid currentColor;border-radius:10px;background:color-mix(in srgb,currentColor 7%,transparent);padding:7px 0;font-weight:600}
  .anma-energy-advisor .av-node b{display:block;font-size:clamp(14px,1.85cqw,25px)}
  .anma-energy-advisor .av-m{display:grid;grid-template-columns:58px minmax(90px,1.5fr) 1fr 40px;gap:5px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line);font:12px/1.4 system-ui;font-variant-numeric:tabular-nums}
  .anma-energy-advisor .av-track{height:7px;background:var(--line);border-radius:6px;overflow:hidden}.anma-energy-advisor .av-track i{height:100%;display:block;background:currentColor}
  .anma-energy-advisor .av-notes,.anma-advisor-editor .av-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px}
  .anma-energy-advisor .av-note{padding:14px;border:1px solid currentColor;border-radius:12px;background:color-mix(in srgb,currentColor 6%,transparent)}
  .anma-energy-advisor .av-note div{color:var(--ink);margin-top:4px}.anma-energy-advisor a{color:var(--blue)}
  .anma-advisor-editor{display:block;background:var(--bg);padding:12px;border-radius:12px;margin-top:12px}
  .anma-advisor-editor summary{color:var(--orange);cursor:pointer;font-weight:650}.anma-advisor-editor label{display:grid;gap:4px;font-size:13px}.anma-advisor-editor input:not([type=checkbox]),.anma-advisor-editor select{width:100%}
  .anma-advisor-editor fieldset{margin:12px 0;border:1px solid var(--line);padding:12px;border-radius:10px;min-width:0}.anma-advisor-editor legend{color:var(--blue)}
  .anma-advisor-editor button{white-space:normal;text-align:left;margin:3px;overflow-wrap:anywhere}
  @container(max-width:950px){.anma-energy-advisor .av-small,.anma-energy-advisor .av-wide{grid-column:span 12}.anma-energy-advisor .av-art{height:22cqw}.anma-energy-advisor .av-dial{max-width:210px}.anma-energy-advisor .av-dial b{font-size:47px}}
  @container(max-width:520px){.anma-energy-advisor .av-grid{gap:8px}.anma-energy-advisor .av-tabs button{font-size:12px;padding:7px 9px}.anma-energy-advisor .av-flow{grid-template-columns:1fr 1fr;margin:0}.anma-energy-advisor .av-art{height:32cqw}.anma-energy-advisor .av-flow{row-gap:16px}.anma-energy-advisor .av-m{grid-template-columns:52px 1fr 16% 34px;font-size:11px}.anma-energy-advisor .av-key{gap:7px;font-size:10px}.anma-energy-advisor .av-graph{height:165px}.anma-energy-advisor .av-pill{order:-1}}
  `;
  function editor(raw,uk,commit,getStates=()=>({}),layout=null){
    const t=(ua,en)=>uk?ua:en,c=normalize(raw),box=el('details','anma-advisor-editor'),style=el('style','',css);
    box.append(style,el('summary','',t('Налаштування Energy Advisor','Energy Advisor settings')));
    const save=()=>commit(normalize(c));
    box.addEventListener('click',e=>e.stopPropagation());
    function group(title){
      const fs=el('fieldset'),form=el('div','av-form');
      fs.append(el('legend','',title),form);box.append(fs);return form;
    }
    const settings=group(t('Система','System'));
    function input(parent,title,key,type='number',obj=c){
      const label=el('label','',title),i=el('input');i.type=type;
      if(type==='checkbox')i.checked=obj[key];else i.value=obj[key]??'';
      if(type==='number'){i.min=key==='reserve'?0:0.01;i.step='any';if(key==='reserve')i.max=100;}
      i.onchange=()=>{
        if(!i.reportValidity())return;
        obj[key]=type==='checkbox'?i.checked:type==='number'?(i.value===''?null:+i.value):i.value.trim();
        save();
      };
      label.append(i);parent.append(label);return i;
    }
    const palette=el('select');
    for(const p of ['auto','dark','light'])palette.add(new Option(p,p));
    palette.value=c.palette;palette.onchange=()=>{c.palette=palette.value;save();};settings.append(palette);
    input(settings,t('Резерв SOC, %','SOC reserve, %'),'reserve');
    input(settings,t('Ємність всієї АКБ, кВт·год','Total bank capacity, kWh'),'capacity').placeholder=fmt(value(c.profiles[1],'capacity'));
    input(settings,t('Ліміт фази, А','Phase limit, A'),'phaseLimit');
    input(settings,t('Інвертувати АКБ (+ розряд)','Invert battery (+ discharge)'),'invertBattery','checkbox');
    input(settings,t('Інвертувати мережу (+ імпорт)','Invert grid (+ import)'),'invertGrid','checkbox');
    const references=group(t('Межі з паспорта · для відсутніх значень','Datasheet references · missing values only'));
    const limitLabels={ac:'AC · W',high:'MPPT max · V',amps:'I max / MPPT · A',charge:t('Заряд · A','Charge · A'),discharge:t('Розряд · A','Discharge · A'),max:'BAT max · V'};
    for(const [key,name] of Object.entries(limitLabels))input(references,name,key,'number',c.limits);
    const api=layout&&document.getElementById('dashboard-app')?.dataset.catalogUrl;
    const channels=input(settings,'MPPT','channels');channels.max=32;channels.min=1;channels.step=1;
    if(api){
      const products=group(t('Паспорти ANMA · одна модель кожного типу','ANMA profiles · one model per type'));
      types.forEach((type,j)=>{
        const col=el('div'),title=el('b','',[t('Інвертор','Inverter'),t('Батарея','Battery'),t('Панель','PV module')][j]);
        const selected=el('div'),q=el('input'),results=el('div'),search=el('button','',t('Знайти','Search')),clear=el('button','',t('Очистити','Clear'));
        search.type=clear.type='button';q.placeholder=t('Назва моделі','Model name');
        let seq=0;
        function show(){selected.textContent=c.profiles[j]?.name||'—';}
        async function fetchData(path,handler){
          const n=++seq;results.textContent='…';
          try{
            const r=await fetch(path);if(!r.ok)throw Error();
            const data=await r.json();if(seq!==n)return;
            results.replaceChildren();handler(data);
          }catch{if(seq===n)results.textContent=t('Не вдалося отримати паспорт','Catalog unavailable');}
        }
        function choose(id){
          fetchData(api+id+'/?profile=advisor',p=>{
            const next=passport(p,type);if(!next)throw Error();
            c.profiles[j]=next;
            if(!j&&value(next,'count'))channels.value=c.channels=Math.min(32,value(next,'count'));
            show();refresh();save();
          });
        }
        function list(items){
          if(!items.length)results.textContent=t('Нічого не знайдено','No results');
          for(const p of items){
            const b=el('button','',p.name||[p.manufacturer,p.model,p.region].filter(Boolean).join(' '));
            b.type='button';b.onclick=()=>choose(p.productId||p.id);results.append(b);
          }
        }
        search.onclick=()=>fetchData(api+'?category='+type+'&limit=20&q='+encodeURIComponent(q.value),data=>list(data.results));
        q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click();}};
        clear.onclick=()=>{seq++;c.profiles[j]=null;show();results.replaceChildren();save();};
        show();col.append(title,selected,q,search,clear,results);products.append(col);
        const devices=(layout.devices||[]).filter(d=>d.productId&&d.category===type);
        if(devices.length)list(devices);
      });
    }
    const names=uk?['Сонце','Будинок','Мережа','АКБ · потужність','АКБ · SOC','АКБ · напруга','АКБ · струм','Вихід інвертора AC','Прогноз сьогодні','Прогноз завтра']:['Solar','Home','Grid','Battery power','Battery SOC','Battery voltage','Battery current','Inverter AC output','Forecast today','Forecast tomorrow'];
    const sensors=group(t('Сенсори Home Assistant','Home Assistant sensors'));
    const dl=el('datalist');dl.id='av-'+Math.random().toString(36).slice(2);box.append(dl);
    for(const id of Object.keys(getStates()||{}).filter(k=>k.startsWith('sensor.')))dl.append(new Option(id,id));
    function bind(parent,k,name,u){
      const i=input(parent,name+' · '+u,k,'text',c.sensors);
      i.placeholder=layout?.bindings?.[k]||'sensor.…';i.pattern='sensor\\.[a-z0-9_]+';i.setAttribute('list',dl.id);
    }
    Object.entries(base).forEach(([k,u],i)=>bind(sensors,k,names[i],u));
    const pv=group('MPPT · L1–L3');
    function refresh(){
      pv.replaceChildren();
      for(const [prefix,n] of [['pv',c.channels],['l',3]])for(let j=1;j<=n;j++)for(const u of ['V','A'])bind(pv,prefix+j+u.toLowerCase(),(prefix==='pv'?'MPPT ':'L')+j,u);
      for(let j=0;j<c.channels;j++){
        const i=input(pv,'MPPT '+(j+1)+t(' · панелей послідовно',' · modules in series'),j,'number',c.strings);
        i.min=0;i.max=1000;i.step=1;
      }
    }
    refresh();channels.addEventListener('change',refresh);
    return box;
  }

  function history(hass,ids,day,cache,draw){
    if(!ids.some(Boolean)||!hass?.callApi)return;
    const key=day.getTime()+ids.join(',');
    if(cache.key===key&&Date.now()-cache.time<300000)return;
    Object.assign(cache,{key,time:Date.now(),data:[],loading:true});
    const path='history/period/'+day.toISOString()+'?filter_entity_id='+encodeURIComponent(ids.filter(Boolean).join(','));
    Promise.resolve().then(()=>hass.callApi('GET',path)).then(series=>{
      if(cache.key!==key)return;
      cache.data=ids.map(id=>{
        const points=Array(96).fill(null);
        for(const s of series.find(a=>a[0]?.entity_id===id)||[]){
          const date=new Date(s.last_changed||s.last_updated);
          const i=date.getHours()*4+Math.floor(date.getMinutes()/15),w=reading(s,'W');
          if(date.toDateString()===day.toDateString())points[i]=w==null?null:w/1000;
        }
        return points;
      });
    }).catch(()=>{if(cache.key===key)cache.data=[];}).finally(()=>{
      if(cache.key===key){cache.loading=false;draw();}
    });
  }
  function chart(box,d,hass,demo,cache,t){
    const curves=[...(cache.data||[])],forecast=Array(96).fill(null);
    const attrs=hass?.states?.[d.c.sensors.forecast]?.attributes;
    if(Array.isArray(attrs?.detailedForecast))for(const f of attrs.detailedForecast){
      const date=new Date(f?.period_start);
      if(date.toDateString()!==new Date().toDateString()||!Number.isFinite(f.pv_estimate))continue;
      const i=date.getHours()*4+Math.floor(date.getMinutes()/15);forecast[i]=forecast[i+1]=f.pv_estimate;
    }
    curves[2]=forecast;
    if(demo){
      const sun=i=>Math.max(0,Math.sin((i-24)*Math.PI/52));
      curves[0]=forecast.map((_,i)=>i<=54?4.8*sun(i)/sun(54)*(1-.16*Math.sin(i*Math.PI/6)**2):null);
      curves[1]=forecast.map((_,i)=>i<=54?2.8+.36*Math.sin(i*Math.PI/9):null);
      curves[2]=forecast.map((_,i)=>5.8*sun(i));
    }
    const nums=curves.flat().filter(Number.isFinite);
    if(!nums.length){
      box.append(el('p','av-caption',cache.loading?'…':t('Для графіка потрібна історія Home Assistant або прогноз Solcast.','Connect Home Assistant history or Solcast detailed forecast.')));return;
    }
    const top=Math.max(1,Math.ceil(Math.max(...nums))),bottom=Math.min(0,Math.floor(Math.min(...nums)));
    const y=v=>180-155*(v-bottom)/(top-bottom),x=i=>42+592*i/96;
    const colors=['var(--green)','var(--orange)','var(--purple)'];
    let svg='';
    for(let j=0;j<=4;j++){
      const v=bottom+(top-bottom)*j/4;
      svg+=`<path d="M42 ${y(v)}H634" stroke="var(--line)"/><text x="35" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`;
    }
    for(let i=0;i<=96;i+=12)svg+=`<path d="M${x(i)} 25V180" stroke="var(--line)"/><text x="${x(i)}" y="202" text-anchor="middle">${i/4}h</text>`;
    const legend=el('div','av-key');
    curves.forEach((arr,j)=>{
      if(!arr.some(Number.isFinite))return;
      const label=el('span','',['● '+t('Сонце','Solar'),'● '+t('Дім','Home'),'┄ '+t('Прогноз','Forecast')][j]);
      label.style.color=colors[j];legend.append(label);
      arr.forEach((v,i)=>{
        if(!Number.isFinite(v))return;
        svg+=`<path d="M${x(i)} ${y(v)}H${x(i+1)}${Number.isFinite(arr[i+1])?'V'+y(arr[i+1]):''}" fill="none" stroke="${colors[j]}" stroke-width="2.6" ${j===2?'stroke-dasharray="4 2"':''}><title>${Math.floor(i/4)}:${String(i%4*15).padStart(2,'0')} · ${fmt(v,2)} kW</title></path>`;
        if(j!==1)svg+=`<path d="M${x(i)} ${y(v)}V${y(0)}h6.2V${y(v)}Z" fill="${colors[j]}" opacity=".13"/>`;
      });
    });
    const wrap=el('div');
    wrap.innerHTML=`<svg class="av-graph" viewBox="0 0 660 215" fill="var(--muted)" font-size="14" role="img" aria-label="24 h · kW">${svg}</svg>`;
    wrap.className='av-hover';
    const plot=wrap.querySelector('svg'),tip=el('div','av-tooltip');
    plot.querySelectorAll('title').forEach(n=>n.remove());
    const cursor=document.createElementNS(plot.namespaceURI,'rect');
    Object.entries({y:25,height:155,width:592/96,fill:'var(--ink)','fill-opacity':.17,stroke:'var(--ink)','stroke-width':.6}).forEach(([k,v])=>cursor.setAttribute(k,v));
    plot.append(cursor);tip.hidden=true;cursor.style.display='none';wrap.append(tip);
    const clock=i=>String(Math.floor(i/4)).padStart(2,'0')+':'+String(i%4*15).padStart(2,'0');
    function hide(){tip.hidden=true;cursor.style.display='none';cache.slot=null;}
    function inspect(i){
      cache.slot=i;cursor.setAttribute('x',x(i));cursor.style.display='';
      tip.replaceChildren(el('b','',clock(i)+' – '+clock(i+1)));
      [t('Сонце','Solar'),t('Дім','Home'),t('Прогноз','Forecast')].forEach((name,j)=>{
        const row=el('div','',name),v=curves[j]?.[i];
        row.style.color=colors[j];row.append(el('b','',Number.isFinite(v)?fmt(v,2)+' kW':'—'));tip.append(row);
      });
      tip.hidden=false;
      const at=plot.getScreenCTM();
      const pos=at?at.e+at.a*x(i+.5)-wrap.getBoundingClientRect().left:wrap.clientWidth*i/96;
      tip.style.left=Math.max(0,Math.min(wrap.clientWidth-tip.offsetWidth,pos+(i<48?10:-tip.offsetWidth-10)))+'px';
    }
    wrap.onpointerdown=wrap.onpointermove=e=>{
      const m=plot.getScreenCTM();if(!m)return;
      const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
      if(point.x<42||point.x>634||point.y<25||point.y>180)return hide();
      inspect(Math.min(95,Math.floor((point.x-42)*96/592)));
    };
    wrap.onpointerleave=e=>{if(e.pointerType==='mouse')hide();};
    wrap.onpointercancel=hide;
    box.append(wrap,legend);
    if(cache.slot!=null)requestAnimationFrame(()=>{if(wrap.isConnected&&cache.slot!=null)inspect(cache.slot);});
  }
  function render(layout,{uk=false,demo=false,hass=null,change=null}={}){
    const t=(ua,en)=>uk?ua:en,card=el('section','anma-energy-advisor db-widget-box'),head=el('div','av-head'),tabs=el('div','av-tabs'),grid=el('div','av-grid');
    card.dataset.size='full';
    const cache={},pill=el('span','av-pill'),tools=el('div','av-row apf-tools');
    let tab=0;
    const expand=el('button','av-expand','⛶');expand.type='button';
    expand.title=t('На весь екран','Full screen');expand.setAttribute('aria-label',expand.title);
    expand.onclick=()=>root.AnmaDashboard.expandDashboard(card);
    tools.append(expand);
    head.append(el('div','av-brand','ANMA Energy Advisor'),tabs,tools);tools.append(pill);
    card.append(el('style','',css),head,grid);
    [t('Зараз','Live'),t('Прогноз','Forecast'),t('Система','System')].forEach((name,i)=>{
      const btn=el('button','',name);btn.type='button';btn.onclick=()=>{tab=i;draw();};tabs.append(btn);
    });
    function draw(){
      const d=calculate(layout,hass,demo),c=d.c;
      card.classList.toggle('light',c.palette==='light'||(c.palette==='auto'&&(layout.theme?.mode?.startsWith('light_')||(!layout.theme&&hass?.themes?.darkMode===false))));
      pill.textContent=demo?'DEMO · 13:30':hass?'HA':t('Без сенсорів','Offline');
      [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)));
      grid.replaceChildren();
      function section(name,size=''){
        const box=el('div','av-box '+size);box.append(el('div','av-title',name));grid.append(box);return box;
      }
      function metric(parent,v,color){
        const b=el('div','av-kpi',v);b.style.color='var(--'+color+')';parent.append(b);
      }
      const minutes=d.hours==null?null:Math.round(d.hours*60);
      const runtime=minutes!=null?'≈ '+Math.floor(minutes/60)+t(' год ',' h ')+minutes%60+t(' хв',' min'):d.power<0?t('Заряджання','Charging'):t('Час невідомий','Runtime unavailable');
      if(tab===0){
        const box=section(t('Резерв батареї','Battery reserve'),'av-small'),dial=el('div','av-dial');
        dial.innerHTML=`<svg viewBox="0 0 220 148"><g fill="none" stroke-width="15" stroke-linecap="round"><path d="M24 135A91 91 0 1 1 196 135" stroke="var(--line)"/><path d="M24 135A91 91 0 1 1 196 135" pathLength="100" stroke="var(--green)" stroke-dasharray="${d.soc||0} 101" opacity="${d.soc?1:0}"/></g></svg>`;
        dial.append(el('b','',fmt(d.soc)+'%'));box.append(dial);
        metric(box,runtime,'orange');
        box.append(el('p','av-caption',t('Резерв ','Reserve ')+c.reserve+'% · '+(minutes==null?t('Ємність ','Capacity ')+fmt(d.capacity)+' kWh':t('за поточного розряду','at current discharge'))));
        metric(box,fmt(d.energy,2)+' kWh','green');
        box.append(el('small','',t('Енергія понад резерв · АКБ ','Above reserve · battery ')+kw(d.power)));
      }
      if(tab!==2){
        const box=section(t('Потужність за добу · кВт','Daily power · kW'),tab?'':'av-wide'),row=el('div','av-row');
        metric(row,'☀ '+kw(d.solar),'green');metric(row,'⌂ '+kw(d.load),'orange');box.append(row);
        if(!demo){
          const day=new Date();day.setHours(0,0,0,0);
          history(hass,['solar_power','load_power'].map(k=>c.sensors[k]||layout.bindings?.[k]),day,cache,draw);
        }
        chart(box,d,hass,demo,cache,t);
        if(tab===1){
          for(const [i,v] of [d.forecast,d.tomorrow].entries()){
            const forecast=section(i?t('Завтра','Tomorrow'):t('Сьогодні','Today'),'av-small');
            metric(forecast,fmt(v,2)+' kWh','purple');
            forecast.append(el('small','',demo?'DEMO':c.sensors[i?'tomorrow':'forecast']||t('Під’єднайте прогноз генерації','Bind a yield forecast sensor')));
          }
          const diff=section(t('Зміна прогнозу','Forecast change'),'av-small');
          metric(diff,d.forecast>0&&d.tomorrow!=null?fmt(100*(d.tomorrow/d.forecast-1))+'%':'—','blue');
        }
      }
      if(tab===0){
        const flow=section(t('Потоки енергії','Energy flow'),'av-wide'),line=el('div','av-flow');
        const {assets,crops}=root.AnmaCloudFlow;
        ['solar','battery','house','grid'].forEach((k,i)=>{
          const node=el('div'),art=el('div','av-art'),sprite=el('div'),[x,y,w,h]=crops[k];
          Object.assign(sprite.style,{aspectRatio:w+'/'+h,width:'min(96%, '+(w/h*92)+'cqh)',backgroundImage:'url("'+assets.atlas+'")',backgroundSize:1536/w*100+'% '+1024/h*100+'%',backgroundPosition:x/(1536-w)*100+'% '+y/(1024-h)*100+'%'});
          art.append(sprite);
          const v=[d.solar,d.power,d.load,d.grid][i];
          const name=[t('Сонце','Solar'),v<0?t('Заряд','Charge'):v>0?t('Розряд','Discharge'):t('Батарея','Battery'),t('Дім','Home'),v<0?t('Експорт','Export'):v>0?t('Імпорт','Import'):t('Мережа','Grid')][i];
          const label=el('div','av-node',name);label.style.color=['var(--green)','var(--green)','var(--orange)','var(--blue)'][i];
          label.append(el('b','',kw(v==null?null:Math.abs(v))));node.append(art,label);line.append(node);
        });
        flow.append(line);
        const ac=d.rows[0],summary=el('div','av-row');
        summary.append(el('b','',t('Вихід інвертора','Inverter output')+' · '+kw(ac.v)),el('span','av-caption',t('До номіналу AC','To AC rating')+' · '+(ac.max&&ac.v!=null?kw(ac.max-ac.v):'—')));
        flow.append(summary);
        const bus=el('div','av-key');
        for(const [name,w] of [['PV',d.solar],['BAT',d.power],[t('Дім','Home'),d.load==null?null:-d.load],[t('Мережа','Grid'),d.grid]]){
          if(w==null||w===0)continue;
          const item=el('span','',w>0?name+' → '+t('система','system'):t('Система','System')+' → '+name);
          item.style.color=w>0?'var(--green)':'var(--blue)';bus.append(item);
        }
        bus.style.marginTop='20px';flow.append(bus);
      }

      if(tab!==1){
        const limits=section(t('Межі системи','System limits')+(demo?' · DEMO':''),tab?'':'av-small');
        for(const r of d.rows){
          const line=el('div','av-m'),track=el('div','av-track'),bar=el('i');
          const pct=r.max&&r.v!=null?100*r.v/r.max:null;
          line.style.color='var(--'+({over:'red',below:'orange',near:'orange',normal:'green',unknown:'blue',missing:'muted'}[r.state])+')';
          bar.style.width=Math.min(100,Math.max(0,pct||0))+'%';track.append(bar);
          if(pct==null){
            track.style.cssText='height:auto;background:none;grid-column:3/5;font-size:11px;text-align:right';
            track.textContent=r.v==null?t('Немає даних','No data'):t('Без межі','No limit');
          }
          line.append(el('b','',r.name),el('span','',fmt(r.v)+' / '+(r.min?fmt(r.min)+'–':'')+fmt(r.max)+' '+r.u),track,...(pct==null?[]:[el('span','',fmt(pct,0)+'%')]));limits.append(line);
        }
        limits.append(el('small','',t('Вимір / межа · риска означає відсутність даних','Reading / limit · dash means unavailable')));
        const actions=section(t('Рекомендації','Energy actions')),notes=el('div','av-notes');actions.append(notes);
        function note(title,body,color){
          const n=el('div','av-note');n.style.color='var(--'+color+')';
          n.append(el('b','',title),el('div','',body));notes.append(n);
        }
        for(const r of d.rows.filter(r=>['over','below','near'].includes(r.state))){
          note(r.name+' · '+fmt(r.v)+' '+r.u,r.state==='below'&&r.name==='BAT'?t('Напруга АКБ нижча за межу інвертора. Перевірте покази.','Battery voltage below inverter range. Check readings.'):r.state==='below'?t('Нижче робочого діапазону. Перевірте конфігурацію стрінга.','Below tracking range. Review string configuration.'):r.state==='over'?t('Вище паспортного або заданого порога. Звірте покази та налаштування.','Above reference. Check readings and configuration.'):t('Використано щонайменше 90% ліміту.','At least 90% of reference.'),r.state==='over'?'red':'orange');
        }
        if(d.delta!=null)note(t('Сонце мінус дім','Solar minus home')+' · '+kw(d.delta),d.grid<0?t('Є експорт. Розгляньте перенесення гнучких навантажень на цей час.','Exporting. Consider shifting flexible loads to this time.'):t('Різниця без урахування АКБ та втрат.','Excludes storage and losses.'),'green');
        note(t('Резерв АКБ','Battery reserve'),d.soc!=null&&d.soc<=c.reserve?t('Досягнуто резерв. Перегляньте другорядні навантаження.','Reserve reached. Review optional loads.'):!d.capacity?t('Вкажіть ємність усієї батареї.','Set total bank capacity.'):runtime,'orange');
        if(d.forecast!=null)note(t('Прогноз на сьогодні','Today’s forecast'),fmt(d.forecast)+' kWh · '+t('Завтра ','Tomorrow ')+fmt(d.tomorrow)+' kWh','purple');
        if(c.profiles.some(p=>p?.blocked))note('ANMA',t('Відкритий критичний конфлікт. Паспорт виключено з розрахунків.','Safety conflict. Affected profile excluded.'),'red');
        if(!demo&&!c.profiles[0])note('ANMA',t('Оберіть інвертор у налаштуваннях ANMA та експортуйте картку з паспортом.','Select an inverter in ANMA and export with its profile.'),'purple');
        if(!demo&&d.rows.some(r=>r.state==='missing'))note('Home Assistant',t('Перевірте прив’язки, одиниці й доступність сенсорів.','Check sensor bindings, availability and units.'),'blue');
      }
      if(tab===2){
        const panel=c.profiles[2],inv=c.profiles[0];
        if(panel){
          const strings=section(t('Стрінги · за стандартних умов STC','PV strings · STC'));
          strings.append(el('small','',t('Один стрінг на канал. Без температурної поправки. Остаточну конфігурацію перевірте в System Builder.','One string per channel. No temperature correction. Verify the design in System Builder.')));
          for(let i=0;i<c.channels;i++){
            const n=c.strings[i],total=k=>value(panel,k)&&n?value(panel,k)*n:null;
            const v=total('vmp'),oc=total('voc'),low=value(inv,'low'),high=value(inv,'high'),max=value(inv,'dc');
            const warn=(oc&&max&&oc>=max)||(v&&((low&&v<low)||(high&&v>high)));
            const row=el('p','', 'MPPT '+(i+1)+' · '+(n||'—')+' × '+panel.name+' · '+kw(total('pv'))+' · Vmp '+fmt(v)+' V · Voc '+fmt(oc)+' V · DC max '+fmt(max)+' V');
            if(warn){row.style.color='var(--red)';row.append(t(' · Перевірте напругу стрінга',' · Check string voltage'));}
            strings.append(row);
          }
        }
        c.profiles.forEach((p,i)=>{
          const box=section([t('Інвертор','Inverter'),t('Батарея','Battery'),t('Панель','Panel')][i],'av-small');
          box.append(el('b','',p?[p.name,p.region,'#'+p.id].filter(Boolean).join(' · '):t('Виберіть у налаштуваннях ANMA','Choose in ANMA studio')));
          if(!p)return;
          if(!Object.keys(p.fields).length)box.append(el('p','',p.blocked?t('Конфлікт','Conflict'):t('Немає перевірених числових полів','No verified numeric fields')));
          for(const [k,f] of Object.entries(p.fields)){
            const item=el('p','av-caption',k.replaceAll('_',' ')+' · '+f.value+' '+f.unit+' '+f.qualifier+' ');
            if(f.url){const a=el('a','',t('Джерело ','Source ')+f.page);a.href=f.url;a.target='_blank';a.rel='noopener noreferrer';item.append(a);}
            box.append(item);
          }
        });
      }
    }
    if(change){
      const settings=editor(layout.powerFlow.advisor,uk,next=>{layout.powerFlow.advisor=next;change(false);draw();},()=>hass?.states,layout);
      const configure=el('button','',t('Налаштувати','Configure'));
      configure.type='button';
      configure.onclick=()=>{settings.open=true;settings.scrollIntoView({block:'center'});};
      tabs.append(configure);card.append(settings);
    }
    const ids=[...Object.values(layout.bindings||{}),...Object.values(layout.powerFlow?.advisor?.sensors||{})];
    let lastDraw=Date.now();
    let readings=ids.map(id=>hass?.states?.[id]);
    card.refresh=next=>{
      hass=next;
      const now=ids.map(id=>next?.states?.[id]);
      if(now.every((s,i)=>s===readings[i])&&Date.now()-(cache.time||lastDraw)<300000)return;
      lastDraw=Date.now();readings=now;draw();
    };draw();return card;
  }
  function update(host,layout,options){
    const key=JSON.stringify([layout.powerFlow?.advisor,layout.bindings,layout.theme,options.uk]);
    let card=host.firstElementChild;
    if(card?.advisorKey===key)card.refresh(options.hass);
    else{card=render(layout,options);card.advisorKey=key;host.replaceChildren(card);}
    return card;
  }
  const api={normalize,calculate,editor,render,update};root.AnmaAdvisor=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
