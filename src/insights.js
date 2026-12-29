// Energy Map and Smart Day share one portable renderer and never call device services.
(function(root){
  'use strict';
  const strings={
    en:'Where does the power go?|Home|Solar|Grid|Battery|EV|Water heater|Kitchen|Other|By consumption|Unmetered remainder|Check sensor totals|When to run appliances?|Best solar window|Night rate|Day rate|Suggested schedule|Washer|Forecast surplus|Suggestions only. You control your appliances.|Connections|Hourly surplus|Currency|Demo|No data|Night starts|Night ends|Name|Solar share|Load',
    uk:'Куди йде енергія?|Дім|Сонце|Мережа|Батарея|Авто|Бойлер|Кухня|Інше|За споживанням|Залишок без окремих датчиків|Перевірте суму показників|Коли вигідніше вмикати прилади?|Найкраще сонячне вікно|Нічний тариф|Денний тариф|План на сьогодні|Пральна машина|Прогноз надлишку|Лише рекомендації. Прилади вмикаєте ви.|Прив’язки|Погодинний надлишок|Валюта|Демо|Немає даних|Початок ночі|Кінець ночі|Назва|Частка сонця|Споживання',
    ru:'Куда идёт энергия?|Дом|Солнце|Сеть|Батарея|Авто|Бойлер|Кухня|Прочее|По потреблению|Остаток без датчиков|Проверьте показания|Когда включать приборы?|Лучшее солнечное окно|Ночной тариф|Дневной тариф|План на сегодня|Стиральная машина|Прогноз избытка|Только рекомендации. Приборы включаете вы.|Привязки|Почасовой избыток|Валюта|Демо|Нет данных|Начало ночи|Конец ночи|Название|Доля солнца|Потребление',
    de:'Wohin fließt der Strom?|Haus|Solar|Netz|Akku|Auto|Boiler|Küche|Sonstiges|Nach Verbrauch|Rest ohne eigene Sensoren|Messwerte prüfen|Wann Geräte einschalten?|Beste Solarzeit|Nachttarif|Tagtarif|Tagesplan|Waschmaschine|Erwarteter Überschuss|Nur Vorschläge. Sie schalten die Geräte ein.|Verbindungen|Stündlicher Überschuss|Währung|Demo|Keine Daten|Nachtbeginn|Nachtende|Name|Solaranteil|Verbrauch',
    es:'¿Adónde va la energía?|Casa|Solar|Red|Batería|Coche|Termo|Cocina|Otros|Por consumo|Resto sin sensores|Revise las lecturas|¿Cuándo usar los aparatos?|Mejor franja solar|Tarifa nocturna|Tarifa diurna|Plan de hoy|Lavadora|Excedente previsto|Solo sugerencias. Usted controla los equipos.|Conexiones|Excedente horario|Moneda|Demo|Sin datos|Inicio noche|Fin noche|Nombre|Cuota solar|Consumo',
    it:'Dove va l’energia?|Casa|Solare|Rete|Batteria|Auto|Boiler|Cucina|Altro|Per consumo|Residuo senza sensori|Verifica i valori|Quando usare gli apparecchi?|Fascia solare migliore|Tariffa notte|Tariffa giorno|Piano di oggi|Lavatrice|Surplus previsto|Solo suggerimenti. Decidi tu quando accendere.|Collegamenti|Surplus orario|Valuta|Demo|Dati assenti|Inizio notte|Fine notte|Nome|Quota solare|Consumo',
    fr:'Où va l’énergie ?|Maison|Solaire|Réseau|Batterie|Auto|Chauffe-eau|Cuisine|Autres|Par consommation|Reste sans capteurs|Vérifiez les mesures|Quand utiliser les appareils ?|Meilleur créneau solaire|Tarif de nuit|Tarif de jour|Programme du jour|Lave-linge|Surplus prévu|Suggestions uniquement. Vous gardez le contrôle.|Connexions|Surplus horaire|Devise|Démo|Aucune donnée|Début de nuit|Fin de nuit|Nom|Part solaire|Consommation',
    pl:'Dokąd płynie energia?|Dom|Słońce|Sieć|Bateria|Auto|Bojler|Kuchnia|Inne|Według zużycia|Reszta bez czujników|Sprawdź odczyty|Kiedy włączyć urządzenia?|Najlepsze godziny słoneczne|Taryfa nocna|Taryfa dzienna|Plan na dziś|Pralka|Prognoza nadwyżki|Tylko sugestie. Sam włączasz urządzenia.|Połączenia|Nadwyżka godzinowa|Waluta|Demo|Brak danych|Początek nocy|Koniec nocy|Nazwa|Udział słońca|Zużycie'
  };
  const labels=lang=>(strings[lang]||strings.en).split('|');
  const roles=['load','solar','grid','battery','ev','heater','kitchen'];
  const clean=v=>typeof v==='string'?v.trim().slice(0,120):'';
  const number=v=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(+v)?+v:null;
  function normalize(raw){
    const out={};
    for(const k of [...roles,'surplus','currency','evName','heaterName','kitchenName','washerName'])out[k]=clean(raw?.[k]);
    out.washer=clean(raw?.washer);
    out.appliances=Array.isArray(raw?.appliances)?raw.appliances.map(item=>({
      name:clean(item?.name),entity:clean(item?.entity)
    })):[];
    for(const k of ['night','day'])out[k]=number(raw?.[k])??'';
    for(const k of ['start','end']){
      const h=number(raw?.[k]);
      out[k]=Number.isInteger(h)&&h>=0&&h<24?h:k==='start'?23:7;
    }
    return out;
  }
  function reading(hass,id){
    const state=hass?.states?.[id],v=number(state?.state),unit=state?.attributes?.unit_of_measurement;
    return v===null||!['W','kW'].includes(unit)?null:Math.max(0,v/(unit==='W'?1000:1));
  }
  function displayName(item,hass){
    return item.name||hass?.states?.[item.entity]?.attributes?.friendly_name||item.entity||'—';
  }
  function mapData(layout,c,hass,demo){
    const values=roles.map((k,i)=>{
      if(demo)return [5.4,4.2,1.2,0,2.4,1.5,.9][i];
      const state=hass?.states?.[c[k]||layout.bindings?.[k+'_power']];
      const v=number(state?.state), unit=state?.attributes?.unit_of_measurement;
      if(v===null||!['kW','W'].includes(unit))return null;
      return Math.max(0,v*(layout.flowInverted?.[k]?-1:1)/(unit==='W'?1000:1));
    });
    const seen=new Set();
    let duplicate=false;
    function unique(id,value){
      if(!id)return value;
      if(seen.has(id)){duplicate=true;return null}
      seen.add(id);return value;
    }
    for(let i=4;i<roles.length;i++){
      const k=roles[i];
      values[i]=unique(c[k]||layout.bindings?.[k+'_power'],values[i]);
    }
    for(const item of c.appliances||[]){
      values.push(unique(item.entity,demo&&item.entity?.length?0.1:reading(hass,item.entity)));
    }
    if(demo)values[0]=values[1]=values.slice(4).reduce((a,b)=>a+(b||0),0)+.6;
    if(demo)values[1]-=values[2];
    const total=values[0],used=values.slice(4).reduce((a,b)=>a+(b||0),0);
    values.push(total===null?null:Math.max(0,total-used));
    return {values,duplicate,over:total!==null&&used>total+.001};
  }
  function plan(c,hass,demo){
    const hours=Array.from({length:24},(_,h)=>h);
    const start=demo?23:c.start,end=demo?7:c.end;
    const night=h=>start>end?h>=start||h<end:h>=start&&h<end;
    const prices=hours.map(h=>night(h)?(demo?2.16:number(c.night)):(demo?4.32:number(c.day)));
    const raw=hass?.states?.[c.surplus]?.attributes?.hourly_kw;
    const surplus=hours.map(h=>demo?([2,3.6,2.8][h-12]||0):Array.isArray(raw)&&raw.length===24?number(raw[h]):null);
    let best=null,score=0;
    for(let h=0;h<=21;h++){
      const block=surplus.slice(h,h+3);
      if(!block.every(v=>v>0))continue;
      const sum=block.reduce((a,b)=>a+b);
      if(sum>score){best=h;score=sum}
    }
    return {prices,surplus,best,night,start};
  }
  const css=`
    .an-ins{container-type:inline-size;grid-column:1/-1;width:100%;min-width:0;background:#09131e;color:#f5f9ff;--panel:#122130;--edge:#293a4a;--soft:#adc1d5;--mint:#60e6c0;--wash:#123133;padding:16px;border-radius:18px;font:15px/1.45 system-ui;box-sizing:border-box}
    .an-ins.day{background:#f3f4ef;color:#102532;--panel:#fff;--edge:#dce4e6;--soft:#466073;--mint:#00755e;--wash:#e9f8f1}
    .an-ins:fullscreen{height:100%;overflow:auto;display:grid;align-content:center}
    .an-ins *{box-sizing:border-box;min-width:0}
    .an-ins .apf-tools,.an-ins .ir{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;position:static}
    .an-ins .apf-tools{justify-content:flex-end}
    .an-ins .apf-tools strong{margin-right:auto;letter-spacing:.08em}
    .an-ins button{cursor:pointer;border:1px solid var(--edge);color:inherit;background:var(--panel);padding:7px 11px;border-radius:10px}
    .an-ins .ig{display:grid;grid-template-columns:1.6fr 1fr;gap:16px}
    .an-ins .ip{background:var(--panel);border:1px solid var(--edge);border-radius:20px;padding:clamp(12px,2cqw,26px);overflow-wrap:anywhere}
    .an-ins .it{font-size:clamp(22px,3.2cqw,38px);font-weight:750;letter-spacing:-.04em;margin:14px 0}
    .an-ins .iv{font-size:clamp(26px,4cqw,46px);font-weight:750;letter-spacing:-.04em}
    .an-ins .inote{padding:12px;background:var(--wash);color:var(--mint);border-radius:14px;margin-top:15px}
    .an-ins .il{padding:15px 0;border-bottom:1px solid var(--edge)}
    .an-ins small{color:var(--soft);font-size:13px}
    .an-ins svg{display:block;width:100%;margin:12px auto;max-height:380px}
    .an-ins .ibars{display:flex;align-items:flex-end;gap:1%;height:150px;margin-top:22px;background:repeating-linear-gradient(to top,var(--edge) 0 1px,transparent 1px 33%)}
    .an-ins .ibars[hidden]{display:none}.an-ins .ibars div{flex:1;border-radius:6px 6px 0 0}
    .an-ins .ibar{height:6px;border-radius:6px;margin-top:7px}
    .an-ins details{margin-top:14px}
    .an-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px;padding:12px 0}
    .an-fields input{display:block;width:100%;box-sizing:border-box;padding:8px;border:1px solid #718399;border-radius:8px;color:inherit;background:transparent}
    @container(max-width:760px){.an-ins .ig{grid-template-columns:1fr;gap:10px}.an-ins .il{padding:9px 0}}
  `;
  function el(p,tag,text='',cls=''){
    const e=document.createElement(tag);e.textContent=text;e.className=cls;p.append(e);return e;
  }
  function row(p,a,b,cls='ir'){
    const r=el(p,'div','',cls);el(r,'strong',a);el(r,'span',b);return r;
  }
  function mapView(layout,c,hass,demo,t,fmt,left,right){
    const {values:v,over,duplicate}=mapData(layout,c,hass,demo),total=v[0];
    const colors=['#fff','#ffc464','#7abaff','#b69bff','#5fe5bf','#ba9cff','#ffc464','#7abaff'];
    const names=[t[1],t[2],t[3],t[4],c.evName||t[5],c.heaterName||t[6],c.kitchenName||t[7],t[8]];
    const outputs=Array.from({length:v.length-4},(_,i)=>4+i);
    for(const item of c.appliances){
      names.splice(names.length-1,0,displayName(item,hass));
      colors.splice(colors.length-1,0,'hsl('+((colors.length*137)%360)+' 72% 65%)');
    }
    const kw=n=>n==null?'—':fmt(n)+' kW';
    const balanced=total>0&&v.slice(1,4).every(x=>x!=null)&&Math.abs(v[1]+v[2]+v[3]-total)<.01;
    const heading=row(left,kw(total),balanced?t[28]+' '+Math.round(100*v[1]/total)+'%':'');
    heading.firstChild.className='iv';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const height=Math.max(310,outputs.filter(i=>v[i]>0).length*75+64);
    svg.setAttribute('viewBox','0 0 600 '+height);
    svg.style.maxHeight='none';
    left.append(svg);
    function shape(tag,attrs,label=''){
      const e=document.createElementNS(svg.namespaceURI,tag);
      for(const [k,val] of Object.entries(attrs))e.setAttribute(k,val);
      e.textContent=label;svg.append(e);
    }
    for(const side of [[1,2,3],outputs]){
      const input=side[0]===1, x=input?146:454,dir=input?-1:1;
      if(input&&!balanced)continue;
      const active=side.filter(i=>v[i]>0);
      const sum=active.reduce((a,i)=>a+v[i],0);
      let mid=height/2-68;
      active.forEach((i,j)=>{
        const y=height/2+(j-(active.length-1)/2)*75,w=136*v[i]/sum;
        const cy=mid+w/2;mid+=w;
        shape('path',{d:'M'+x+' '+y+' C'+(input?225:375)+' '+y+' '+(input?225:375)+' '+cy+' 300 '+cy,stroke:colors[i],'stroke-width':w,opacity:.68,fill:'none'});
        shape('rect',{x:x-3,y:y-w/2,width:6,height:w,fill:colors[i]});
        const attr={x:x+dir*12,'text-anchor':input?'end':'start',fill:'currentColor','font-size':19};
        const name=names[i].length>15?names[i].slice(0,14)+'…':names[i];
        shape('text',{...attr,y:y-4,'font-size':Math.min(19,198/name.length)},name);
        shape('text',{...attr,y:y+19,'font-weight':700},kw(v[i]));
      });
    }
    shape('rect',{x:297,y:height/2-68,width:6,height:136,fill:'white'});
    shape('text',{x:300,y:height/2-82,'text-anchor':'middle',fill:'white','font-size':20},t[1]);
    if(!total||over){svg.remove();el(left,'div',over?t[11]:kw(total),'inote')}
    el(right,'strong',t[9]);
    for(const i of outputs.sort((a,b)=>v[b]-v[a])){
      const item=el(right,'div','','il');
      const pct=total&&v[i]!=null?Math.round(100*v[i]/total):null;
      row(item,names[i],kw(v[i])+(pct!=null&&!over?' · '+pct+'%':''));
      if(pct&&!over)el(item,'div','','ibar').style.cssText='width:'+pct+'%;background:'+colors[i];
    }
    if(duplicate)el(right,'div',t[11]+' · '+t[20],'inote');
    el(right,'small',t[10]);
    el(left,'div',[1,2,3].map(i=>names[i]+' '+kw(v[i])).join(' · '),'inote');
  }
  function dayView(c,hass,demo,t,fmt,left,right){
    const {prices,surplus,best,night,start}=plan(c,hass,demo);
    const hour=h=>String(h).padStart(2,'0')+':00';
    const currency=demo?'UAH':c.currency;
    const max=Math.max(...prices.map(x=>Math.abs(x||0)),.01);
    el(left,'strong',t[13]);
    el(left,'div',best===null?'—':hour(best)+' – '+hour(best+3),'iv');
    if(best!==null)el(left,'small',t[18]+' · '+fmt(Math.max(...surplus.slice(best,best+3)))+' kW');
    const bars=el(left,'div','','ibars');
    if(prices.every(v=>v===null))bars.hidden=true;
    prices.forEach((v,i)=>{
      const bar=el(bars,'div');
      const solar=best!==null&&i>=best&&i<best+3;
      bar.style.background=solar?'#eba32a':night(i)?'#00846b':'#abc6c0';
      bar.style.height=v===null?'0':Math.max(3,Math.abs(v)*95/max)+'%';
      bar.title=hour(i)+' · '+(v===null?'—':fmt(v)+' '+currency+'/kWh');
    });
    const axis=el(left,'div','','ir');
    for(let h=0;h<=24;h+=4)el(axis,'small',String(h).padStart(2,'0'));
    const cost=n=>n==null?'—':fmt(n)+' '+currency+'/kWh';
    el(left,'div',t[14]+' '+cost(prices.find((_,h)=>night(h)))+' · '+t[15]+' '+cost(prices.find((_,h)=>!night(h))),'inote');
    el(right,'strong',t[16]);
    const jobs=[];
    if(best!==null){
      jobs.push([hour(best),c.heaterName||t[6],t[18]]);
      jobs.push([hour(best+1).replace(':00',':30'),c.washerName||t[17],t[13]]);
    }
    if(prices[start]!=null&&prices.some(v=>v!=null&&v>prices[start]))jobs.push([hour(start),c.evName||t[5],t[14]]);
    for(const [time,name,why] of jobs.sort()){
      const item=el(right,'div','','il');row(item,time,name);el(item,'small',why);
    }
    if(!jobs.length)el(right,'div',t[24],'il');
    el(right,'div',t[19],'inote');
    const meters=['heater','washer','ev'].map((key,i)=>({
      name:c[key+'Name']||t[[6,17,5][i]],entity:c[key]
    })).concat(c.appliances).filter(item=>item.entity);
    if(meters.length){
      el(right,'h3',t[29]);
      meters.forEach((item,i)=>{
        const value=demo?(i%5+1)*.1:reading(hass,item.entity);
        row(right,displayName(item,hass),value===null?t[24]:fmt(value)+' kW','ir il');
      });
    }
  }
  function editor(template,raw,lang,save,getStates=()=>null){
    const t=labels(lang),c=normalize(raw),box=document.createElement('details');
    el(box,'summary',t[20]);
    const fields=el(box,'div','','an-fields');
    const list=template==='smart_day'?
      [['surplus',21],['currency',22],['night',14],['day',15],['start',25],['end',26],['heaterName',6],['heater',6],['washerName',17],['washer',17],['evName',5],['ev',5]]:
      [...roles.map((k,i)=>[k,i+1]),['evName',5],['heaterName',6],['kitchenName',7]];
    const options=el(box,'datalist');
    options.id='ins-power-'+Math.random().toString(36).slice(2);
    function bind(input){
      input.setAttribute('list',options.id);
      input.onfocus=()=>{
        options.replaceChildren();
        for(const [id,state] of Object.entries(getStates()||{})){
          if(!['W','kW'].includes(state.attributes?.unit_of_measurement))continue;
          const option=el(options,'option',state.attributes.friendly_name||id);
          option.value=id;
        }
      };
    }
    for(const [key,idx] of list){
      const label=el(fields,'label',t[idx]+(key.endsWith('Name')?' · '+t[27]:''));
      const input=el(label,'input');
      if(['start','end','day','night'].includes(key)){
        input.type='number';input.step='any';
        if(key==='start'||key==='end'){input.min=0;input.max=23;input.step=1}
      }else input.placeholder=key==='currency'?'UAH':key.endsWith('Name')?t[idx]:'sensor.'+key;
      if(roles.includes(key)||key==='washer')bind(input);
      input.value=c[key];input.maxLength=120;
      input.onchange=()=>{if(input.reportValidity()){c[key]=input.value;save(normalize(c))}};
      if(key==='surplus')el(label,'small','hourly_kw · 24 × kW');
      label.style.display='grid';label.style.gap='4px';label.style.marginBottom='8px';
    }
    const words=({uk:['Додати прилад','Видалити'],ru:['Добавить прибор','Удалить'],pl:['Dodaj urządzenie','Usuń'],fr:['Ajouter un appareil','Supprimer'],es:['Añadir aparato','Eliminar'],de:['Gerät hinzufügen','Entfernen'],it:['Aggiungi dispositivo','Rimuovi']})[lang]||['Add appliance','Remove'];
    const rows=el(box,'div');
    function append(item){
      const line=el(rows,'div','','an-fields');
      line.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:8px;align-items:end;margin-bottom:10px';
      let first;
      for(const key of ['name','entity']){
        const label=el(line,'label',key==='name'?t[27]:t[29]+' (W / kW)');
        const input=el(label,'input');
        input.style.cssText='display:block;width:100%;min-width:0;box-sizing:border-box';
        input.value=item[key];input.maxLength=120;
        if(key==='entity'){input.placeholder='sensor.power';bind(input)}else first=input;
        input.onchange=()=>{item[key]=clean(input.value);save(normalize(c))};
      }
      const remove=el(line,'button','× '+words[1]);remove.type='button';
      remove.onclick=()=>{c.appliances.splice(c.appliances.indexOf(item),1);line.remove();save(normalize(c))};
      return first;
    }
    c.appliances.forEach(append);
    const add=el(box,'button','+ '+words[0]);add.type='button';
    add.onclick=()=>{
      const item={name:'',entity:''};
      c.appliances.push(item);
      append(item).focus();
    };
    return box;
  }
  function render(layout,{uk=false,demo=false,hass=null,change=null}={}){
    const day=layout.template==='smart_day';
    const lang=change && !['uk','en'].includes(layout.language)
      ? document.documentElement.lang.split('-')[0] : uk?'uk':'en';
    const t=labels(lang),fmt=v=>v.toLocaleString(lang,{maximumFractionDigits:2});
    const card=document.createElement('div');card.className='an-ins'+(day?' day':'');
    el(card,'style',css);
    const tools=el(card,'div','','apf-tools');
    el(tools,'strong',day?'ANMA Smart Day':'ANMA Energy Map');
    if(demo)el(tools,'small',t[23]);
    const full=el(tools,'button','⛶','apf-expand');full.type='button';
    full.onclick=()=>document.fullscreenElement?document.exitFullscreen():card.requestFullscreen();
    el(card,'div',t[day?12:0],'it');
    const grid=el(card,'div','','ig');
    const draw=()=>{
      grid.replaceChildren();
      const left=el(grid,'div','','ip'),right=el(grid,'div','','ip');
      const c=normalize(layout.powerFlow?.insights);
      if(day)dayView(c,hass,demo,t,fmt,left,right);
      else mapView(layout,c,hass,demo,t,fmt,left,right);
    };
    draw();
    if(change)card.append(editor(layout.template,layout.powerFlow?.insights,lang,next=>{
      layout.powerFlow.insights=next;change(false);draw();
    },()=>hass?.states));
    card.refresh=next=>{hass=next;draw()};
    return card;
  }
  function update(host,layout,options){
    const key=JSON.stringify([layout.template,layout.powerFlow?.insights,layout.bindings,layout.flowInverted,options.uk]);
    let card=host.firstElementChild;
    if(card?.insightKey===key)card.refresh(options.hass);
    else{card=render(layout,options);card.insightKey=key;host.replaceChildren(card)}
    return card;
  }
  const api={normalize,render,editor,update,mapData,plan};
  root.AnmaInsights=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
