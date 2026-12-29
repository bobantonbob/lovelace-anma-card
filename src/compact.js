// Shared by the studio and the self-contained Lovelace card.
(() => {
  const words = {
    uk:'Сонце|Батарея|Дім|Мережа|Зараз|Дім на резерві|Сонце покриває споживання|Заряд|Розряд|Імпорт|Експорт|Сьогодні|Без мережі|Додати показник|Історія|Мережа доступна|Резерв|Налаштування показників|Немає даних|Пік|Графік|Шкала|Кільце|Ємність|До резерву|До повного заряду|Прогноз|Навантаження',
    en:'Solar|Battery|Home|Grid|Live|On backup|Solar covers demand|Charging|Discharging|Import|Export|Today|Grid outage|Add metric|History|Grid available|Reserve|Metric settings|No data|Peak|Chart|Bar|Ring|Capacity|To reserve|Until full|Forecast|Load',
    ru:'Солнце|Батарея|Дом|Сеть|Сейчас|Дом на резерве|Солнце покрывает расход|Заряд|Разряд|Импорт|Экспорт|Сегодня|Без сети|Добавить показатель|История|Сеть доступна|Резерв|Настройки показателей|Нет данных|Пик|График|Шкала|Кольцо|Ёмкость|До резерва|До полного заряда|Прогноз|Нагрузка',
    de:'Solar|Akku|Haus|Netz|Aktuell|Ersatzstrom|Solar deckt den Bedarf|Laden|Entladen|Bezug|Einspeisung|Heute|Netzausfall|Messwert hinzufügen|Verlauf|Netz verfügbar|Reserve|Anzeigeoptionen|Keine Daten|Spitze|Kurve|Balken|Ring|Kapazität|Bis zur Reserve|Bis voll|Prognose|Last',
    es:'Solar|Batería|Casa|Red|Ahora|En respaldo|El sol cubre la demanda|Carga|Descarga|Importación|Exportación|Hoy|Sin red|Añadir indicador|Historial|Red disponible|Reserva|Ajustes de indicadores|Sin datos|Pico|Curva|Barra|Anillo|Capacidad|Hasta la reserva|Hasta completar|Previsión|Consumo',
    it:'Solare|Batteria|Casa|Rete|Ora|Alimentazione di riserva|Il solare copre i consumi|Carica|Scarica|Prelievo|Immissione|Oggi|Senza rete|Aggiungi indicatore|Storico|Rete disponibile|Riserva|Impostazioni indicatori|Dati assenti|Picco|Grafico|Barra|Anello|Capacità|Alla riserva|Alla carica completa|Previsione|Carico',
    fr:'Solaire|Batterie|Maison|Réseau|En direct|Sur secours|Le solaire couvre les besoins|Charge|Décharge|Import|Injection|Aujourd’hui|Hors réseau|Ajouter un indicateur|Historique|Réseau disponible|Réserve|Réglages des indicateurs|Aucune donnée|Pic|Courbe|Barre|Anneau|Capacité|Avant réserve|Avant charge complète|Prévision|Charge',
    pl:'Słońce|Akumulator|Dom|Sieć|Teraz|Zasilanie awaryjne|Słońce pokrywa zużycie|Ładowanie|Rozładowanie|Pobór|Oddawanie|Dzisiaj|Bez sieci|Dodaj wskaźnik|Historia|Sieć dostępna|Rezerwa|Ustawienia wskaźników|Brak danych|Szczyt|Wykres|Pasek|Pierścień|Pojemność|Do rezerwy|Do pełna|Prognoza|Obciążenie'
  };
  const labels = lang => (words[lang] || words.en).split('|');
  const metricName=(w,lang)=>{
    const role=w.replace(/_\d+$/,''), n=w.slice(role.length+1);
    const extra={
      uk:['Генератор','Зарядка EV','Датчик'],en:['Generator','EV charger','Sensor'],
      ru:['Генератор','Зарядка EV','Датчик'],de:['Generator','Ladestation','Sensor'],
      es:['Generador','Cargador EV','Sensor'],it:['Generatore','Ricarica EV','Sensore'],
      fr:['Générateur','Borne VE','Capteur'],pl:['Generator','Ładowarka EV','Czujnik']
    };
    const name=[...labels(lang).slice(0,4),...(extra[lang]||extra.en)][['solar','battery','load','grid','generator','ev','metric'].indexOf(role)];
    return (name||role)+(n?' #'+n:'');
  };
  const css = `
  .ac-live{container-type:inline-size;container-name:metrics;min-width:0}
  .ac-live .db-compact-group-grid{grid-template-columns:repeat(min(var(--ac-cols),var(--ac-limit,7)),minmax(0,1fr))!important;grid-auto-rows:1fr;align-items:stretch}
  .ac-live .db-compact-group-head{flex-wrap:wrap;gap:8px}
  .ac-live .db-compact-group-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
  .ac-live .ac-tile .db-widget-head b{color:var(--tone)!important}
  .ac-live .ac-read summary b{font-size:clamp(20px,4cqw,34px)!important}
  .ac-live .ac-status strong{font-size:18px!important}
  .ac-foot{font-size:14px;line-height:1.6;border-top:1px solid #8899aa33;padding-top:10px}
  @container metrics (max-width:400px){
    .ac-live .db-compact-group-grid{gap:6px}
    .ac-live .ac-read small{font-size:11px}
    .ac-live .db-compact-card.ac-tile{padding:8px}
  }
  .ac-status{border-left:3px solid var(--signal);padding:6px 12px;flex:1 1 170px;overflow-wrap:anywhere}
  .ac-status strong,.ac-status small,.ac-read small{display:block;line-height:1.45}
  .ac-status small,.ac-read small{opacity:.8;font-size:13px}
  .ac-live .db-compact-card.ac-tile{min-width:0;min-height:0;align-self:stretch!important;height:auto!important;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:clamp(10px,2cqw,20px);overflow-wrap:anywhere}
  .ac-tile>.db-metric-value,.ac-tile>.db-meter,.ac-tile>p{display:none!important}
  .ac-tile .db-widget-head b{color:var(--tone);font-size:clamp(13px,2cqw,17px)}
  .ac-read{width:100%;margin-top:0}
  .ac-live .ac-read summary small{display:block;min-height:1.4em}
  .ac-live .ac-empty{height:42px;margin:8px 0;background:linear-gradient(#8997aa40,#8997aa40) center/100% 1px no-repeat}
  .ac-read summary{list-style:none;cursor:pointer}
  .ac-read b{font-size:clamp(20px,4cqw,34px);letter-spacing:-.04em}
  .ac-read svg{display:block;width:100%;height:42px;color:var(--tone);margin:8px 0}
  .ac-read meter{width:100%;accent-color:var(--tone)}
  .ac-options{padding:8px 0;font-size:14px}
  .ac-options label{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:8px 0}
  .ac-options :is(input,select){min-width:0;width:160px;max-width:100%}
  @container metrics (max-width:1390px){.ac-live .db-compact-group-grid{--ac-limit:6}}
  @container metrics (max-width:1190px){.ac-live .db-compact-group-grid{--ac-limit:5}}
  @container metrics (max-width:990px){.ac-live .db-compact-group-grid{--ac-limit:4}}
  @container metrics (max-width:790px){.ac-live .db-compact-group-grid{--ac-limit:3}}
  @container metrics (max-width:590px){.ac-live .db-compact-group-grid{grid-template-columns:repeat(min(2,var(--ac-cols)),minmax(0,1fr))!important}}
  @container metrics (max-width:215px){.ac-live .db-compact-group-grid{grid-template-columns:1fr!important}}
  `;
  function node(parent,tag,txt='',cls=''){
    const el=document.createElement(tag);
    el.className=cls;
    el.textContent=txt;
    parent.append(el);
    return el;
  }
  function settings(parent,l,lang,save){
    const t=labels(lang), cfg=l.widgetConfigs?.compact_group||{};
    const box=node(parent,'details','','ac-options');
    box.onclick=e=>e.stopPropagation();
    node(box,'summary',t[17]);
    for(const [key,title,options] of [
      ['period',t[14],{15:'15 min',60:'60 min',360:'6 h',1440:'24 h'}],
      ['plot',t[20],{line:t[20],bar:t[21],ring:t[22]}],
      ['online',t[15]+' (on)','binary_sensor.'],
      ['forecast',t[26]+' (kWh)','sensor.'],
      ['capacity',t[23]+' (kWh)','number'],['reserve',t[16]+' (%)','number']
    ]){
      const label=node(box,'label',title);
      const input=node(label,typeof options==='object'?'select':'input');
      if(input.tagName==='SELECT'){
        for(const [v,name] of Object.entries(options)) node(input,'option',name).value=v;
      }else if(options==='number'){
        input.type='number';input.min=0;input.step='any';
        if(key==='reserve') input.max=100;
      }else input.placeholder=options;
      input.value=cfg[key]??({period:60,plot:'line'}[key]??'');
      input.onchange=()=>{if(input.reportValidity())save({[key]:input.value.trim()})};
    }
    return box;
  }
  const cache=new WeakMap();
  function sample(state){
    if(!state?.state?.trim()||!Number.isFinite(+state.state))return null;
    let unit=state.attributes?.unit_of_measurement||'', v=+state.state;
    if(unit==='W'||unit==='Wh'){v/=1000;unit='k'+unit}
    return {v,unit};
  }
  function history(group,hass,ids,period){
    const key=JSON.stringify([period,ids]);
    let data=cache.get(group);
    if(data?.key!==key){
      data={key,at:0,points:{}};cache.set(group,data);
    }
    const now=Date.now(),start=now-period*60000;
    if(hass?.callApi && ids.length && now-data.at>=60000){
      data.at=now;
      const url='history/period/'+new Date(start).toISOString()+'?filter_entity_id='+encodeURIComponent(ids.join(','));
      Promise.resolve().then(()=>hass.callApi('GET',url)).then(rows=>{
        if(cache.get(group)!==data||!Array.isArray(rows))return;
        for(const row of rows){
          const id=row[0]?.entity_id;
          if(!ids.includes(id))continue;
          data.points[id]=row.map(s=>({...sample(s),time:Date.parse(s.last_changed||s.last_updated)}));
        }
        data.refresh?.();
      }).catch(()=>{}); // Recorder may be disabled. Keep the current readings.
    }
    return data;
  }
  function graph(parent,points){
    if(points.length<2)return;
    const low=Math.min(...points),high=Math.max(...points);
    const path=points.map((v,i)=>(i?'L':'M')+(100*i/(points.length-1)).toFixed(2)+' '+(high===low?20:36-32*(v-low)/(high-low)).toFixed(2)).join('');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 100 40');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML='<path d="'+path+' L100 40H0Z" fill="currentColor" opacity=".13"/><path d="'+path+'" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>';
    parent.append(svg);
  }
  function render(group,l,{lang,demo=false,outage=false,hass}){
    if(!group||l.template!=='compact')return;
    const t=labels(lang), c=l.widgetConfigs?.compact_group||{}, b=l.bindings||{};
    const period=Number(c.period)||60;
    const fmt=n=>n.toLocaleString(lang,{maximumFractionDigits:2});
    const keys={solar:'solar_power',battery:'battery_soc',load:'load_power',grid:'grid_power',generator:'generator_power',ev:'ev_power'};
    const tiles=[...group.querySelectorAll('.db-compact-card')].filter(el=>el.querySelector('.db-metric-value')).map(el=>{
      const w=el.dataset.widgetRole, role=w.replace(/_\d+$/,''),cfg=l.widgetConfigs?.[w]||{};
      const id=cfg.items?.[0]?.sensor||b[keys[role]];
      return {el,role,cfg,id,w};
    });
    const ids=[...new Set(tiles.map(x=>x.id).filter(id=>/^sensor\.\w+$/.test(id)))];
    const data=history(group,hass,ids,period);
    const offline=demo?outage:!!c.online&&hass?.states?.[c.online]?.state==='off';
    const values=offline?[.4,62,1.2,0,.8]:[4.8,76,2.4,-.8,-1.6];
    function read(key,unit,example){
      const s=sample(hass?.states?.[b[key]]);
      return demo?example:s?.unit===unit?s.v:null;
    }
    const power=(role,v)=>v!=null&&l.flowInverted?.[role]&&!demo?-v:v;
    const bp=power('battery',read('battery_power','kW',values[4]));
    const gp=power('grid',read('grid_power','kW',values[3]));
    const solar=read('solar_power','kW',values[0]), load=read('load_power','kW',values[2]);
    const soc=read('battery_soc','%',values[1]);
    const daily=read('solar_daily_energy','kWh',18.6);
    const capacity=demo?10:+c.capacity, reserve=demo?20:c.reserve;
    const forecast=sample(hass?.states?.[c.forecast]);
    const plan=demo?24:forecast?.unit==='kWh'?forecast.v:null;
    const stat=[];
    if(bp)stat.push(t[bp>0?8:7]+' '+fmt(Math.abs(bp))+' kW');
    if(gp&&!offline)stat.push(t[gp>0?9:10]+' '+fmt(Math.abs(gp))+' kW');
    const head=group.querySelector('.db-compact-group-head>div');
    if(!head)return;
    if(!group.classList.contains('ac-live')){
      group.classList.add('ac-live');
      node(group,'style',css);
      head.classList.add('ac-status');
      const add=group.querySelector('.db-compact-group-actions button');
      if(add)add.textContent=add.title='+ '+t[13];
    }
    group.style.setProperty('--ac-cols',String(Math.min(tiles.length||1,Number(c.gridColumns)||4)));
    head.style.setProperty('--signal',offline?'#ffa744':'#36cd93');
    head.replaceChildren();
    const title=offline?t[5]:load>0&&solar>=load&&gp!=null&&gp<=0&&bp!=null&&bp<=0?t[6]:t[4];
    node(head,'strong',[c.title,title].filter(Boolean).join(' · '));
    node(head,'small',stat.join(' · ')|| (ids.length&&!demo&&!hass?ids.join(' · '):''));
    const footer=group.querySelector('.ac-foot')||node(group,'div','','ac-foot');
    const info=[];
    if(bp&&capacity>0&&soc!=null&&soc>=0&&soc<=100&&(bp<0||reserve!=null&&reserve!=='')){
      const minutes=Math.max(0,Math.round(capacity*(bp>0?soc-reserve:100-soc)*.6/Math.abs(bp)));
      info.push(t[bp>0?24:25]+' ≈ '+Math.floor(minutes/60)+' h '+minutes%60+' min');
    }
    if(daily!=null&&plan>0)info.push(t[26]+' '+fmt(daily)+' / '+fmt(plan)+' kWh');
    if(load!=null&&l.ratedPower>0)info.push(t[27]+' '+fmt(load*100000/l.ratedPower)+'%');
    footer.textContent=info.join('   ·   ');
    footer.hidden=!info.length;
    function paint(){
      tiles.forEach(({el,role,cfg,id,w})=>{
        const i=Object.keys(keys).indexOf(role);
        const state=demo ? (role==='metric'?{v:22.5,unit:'°C'}:
          {v:i===4?0:i===5?(offline?0:1.2):values[i],unit:i===1?'%':'kW'}) : sample(hass?.states?.[id]);
        if(state&&state.unit==='kW'&&w===role&&id===b[keys[role]])state.v=power(role,state.v);
        const v=state?.v,unit=state?.unit||'';
        const tone=l.flowColors?.[role]||cfg.accent||'#38bdf8';
        el.classList.add('ac-tile');
        el.style.setProperty('--tone',tone);
        const suffix=w.slice(role.length+1);
        if(!cfg.title||cfg.title===role+(suffix?' #'+suffix:''))el.querySelector('.db-widget-head b').textContent=metricName(w,lang);
        const box=el.querySelector('.ac-read')||node(el,'details','','ac-read');
        box.onclick=e=>e.stopPropagation();
        const desc=[];
        if(w===role&&(!cfg.items?.[0]?.sensor||id===b[keys[role]]||demo)){
          const day=i===0?daily:i===2?read('load_daily_energy','kWh',12.4):null;
          if(day!=null)desc.push(t[11]+' '+fmt(day)+' kWh');
          if(i===1&&bp)desc.push(t[bp>0?8:7]+' '+fmt(Math.abs(bp))+' kW');
          if(i===3){
            if(offline)desc.push(t[12]);
            else{
              if(gp)desc.push(t[gp>0?9:10]);
              const volts=read('grid_voltage','V',231), hz=read('grid_frequency','Hz',50);
              if(volts!=null)desc.push(fmt(volts)+' V');
              if(hz!=null)desc.push(fmt(hz)+' Hz');
            }
          }
        }
        const start=Date.now()-period*60000;
        const series=(data.points[id]||[]).filter(s=>s.unit===unit&&s.time>=start).map(s=>unit==='kW'&&w===role&&id===b[keys[role]]?power(role,s.v):s.v);
        if(demo&&state)for(let n=0;n<40;n++)series.push(v*(.8+.005*n+.06*Math.sin(n*.6+i)));
        if(state)series.push(v);
        const stride=Math.max(1,Math.ceil(series.length/120));
        const points=series.filter((_,n)=>(series.length-1-n)%stride===0);
        const signature=JSON.stringify([desc,points,unit,period,c.plot,id,l.ratedPower,lang]);
        if(box.dataset.signature===signature)return;
        box.dataset.signature=signature;
        box.replaceChildren();
        const summary=node(box,'summary');
        node(summary,'b',state?fmt(v):'—');
        summary.append(' '+unit);
        node(summary,'small',!state?t[18]:desc.join(' · '));
        const max=unit==='%'?100:unit==='kW'?l.ratedPower/1000:0;
        if(state&&max>0&&['ring','bar'].includes(c.plot)){
          const ratio=Math.min(100,Math.abs(v)*100/max);
          const indicator=node(summary,'div');
          indicator.style.cssText=c.plot==='ring'?
            'width:42px;height:42px;border-radius:50%;mask:radial-gradient(transparent 48%,black 50%);background:conic-gradient(var(--tone) '+ratio+'%,#8997aa33 0)':
            'height:6px;margin:16px 0;border-radius:8px;background:linear-gradient(90deg,var(--tone) '+ratio+'%,#8997aa33 0)';
        }else if(points.length>1)graph(summary,points);
        else node(summary,'div','','ac-empty');
        if(points.length>1)node(summary,'small',period+' min · '+t[19]+' '+fmt(series.reduce((a,b)=>Math.abs(a)>Math.abs(b)?a:b))+' '+unit);
        node(box,'small',id||'—');
      });
    }
    data.refresh=paint;
    paint();
  }
  window.AnmaCompact={render,settings,labels,metricName};
})();
