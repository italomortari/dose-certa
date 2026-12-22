const bioFields={
 weight:['Peso','kg'],fat:['Gordura corporal','%'],muscleKg:['Massa muscular','kg'],muscle:['Massa muscular','%'],lean:['Massa livre de gordura','kg'],fatKg:['Massa de gordura','kg'],
 skeletal:['Músculo esquelético','%'],skeletalKg:['Músculo esquelético','kg'],bone:['Massa óssea','kg'],waterPct:['Água corporal','%'],waterKg:['Água corporal','kg'],protein:['Proteína','%'],proteinKg:['Proteína','kg'],visceral:['Gordura visceral','nível'],basal:['Metabolismo basal','kcal/dia'],metAge:['Idade metabólica','anos'],bmi:['IMC','kg/m²'],height:['Altura','cm'],waist:['Cintura','cm'],abdomen:['Abdômen','cm'],hip:['Quadril','cm']
};
const labels14={bio:'Bioimpedância',weight:'Peso',dose:'Dose registrada',symptom:'Sintoma'};
let metric='weight',period=0,whichHistory='all',selectedExam='',previousExam='',focusPoint=-1,trackOwner='',savedMessage='';
const local14=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
const trackKey=()=> 'dc14.log.'+member.id;
const trackLog=()=>entitled()?readList(trackKey()).sort((a,b)=>a.at.localeCompare(b.at)):[];
const fmt14=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:3});
const date14=t=>t.slice(0,10).split('-').reverse().join('/');
const time14=t=>date14(t)+' · '+t.slice(11,16);
const delta14=n=>(n>0?'+':'')+fmt14(n);
const fieldTitle=k=>bioFields[k][0]+' ('+bioFields[k][1]+')';
const getExams=()=>trackLog().filter(x=>x.kind==='bio').reverse();
function clearTracking(){end15();closeReportModal();
 byId('trackDialog').close();byId('trackDialog').replaceChildren();trackOwner='';
 metric='weight';period=0;whichHistory='all';selectedExam=previousExam=savedMessage='';focusPoint=-1;
 byId('fullLog').open=false;
}
function nextReminder14(){
 const now=new Date(),list=[];
 for(const r of readList(RKEY)){
   if(r.enabled===false)continue;
   let dt=new Date(r.date+'T'+r.time);
   if(isNaN(dt))continue;
   if(dt<now&&['daily','weekly'].includes(r.repeat)){
     const weekday=dt.getDay();
     dt=new Date(local14().slice(0,10)+'T'+r.time);
     if(r.repeat==='weekly')dt.setDate(dt.getDate()+(weekday-dt.getDay()+7)%7);
     if(dt<now)dt.setDate(dt.getDate()+(r.repeat==='weekly'?7:1));
   }
   if(dt>=now)list.push({dt,title:r.title});
 }
 const first=list.sort((a,b)=>a.dt-b.dt)[0];
 if(!first)return '<p>Próximo lembrete</p><b>Sem horário agendado</b><p>Defina um horário em Meus lembretes.</p>';
 const m=Math.ceil((first.dt-now)/60000);
 return '<p>Próximo lembrete · '+esc(first.title)+'</p><b>Em '+(m>=1440?Math.floor(m/1440)+' d ':'')+Math.floor(m%1440/60)+' h '+m%60+' min</b><p>'+time14(local14(first.dt))+'</p>';
}
setInterval(()=>{if(entitled()&&activeTab==='diario'&&byId('next14'))byId('next14').innerHTML=nextReminder14()},15000);
function describe14(x){
 if(x.kind==='dose')return [x.med,fmt14(x.dose)+' mg',x.route,x.site].filter(Boolean).join(' · ');
 if(x.kind==='symptom')return x.symptom+' · '+x.level+'/10';
 return Object.keys(bioFields).filter(k=>x[k]!=null).map(k=>bioFields[k][0]+' '+fmt14(x[k])+' '+bioFields[k][1]).join(' · ');
}
function trackingReport(){
 return trackLog().map(x=>[time14(x.at),labels14[x.kind],x.source,describe14(x),x.note].filter(Boolean).join(' | '));
}
function trackerForm(kind,id=''){
 if(!requirePro())return;
 const x=trackLog().find(r=>r.id===id)||{},dlg=byId('trackDialog');
 trackOwner=member.id;
 const input=k=>'<label>'+fieldTitle(k)+'<input inputmode="decimal" name="'+k+'" maxlength="10" placeholder="—"></label>';
 const group=(title,keys)=>'<fieldset><legend>'+title+'</legend><div class="dc-row">'+keys.map(input).join('')+'</div></fieldset>';
 let form='';
 if(kind==='bio'){
   const keys=Object.keys(bioFields);
   form='<p class="hint">Copie apenas os valores do laudo. Confira se cada medida está em kg ou em %.</p><label>Aparelho ou clínica (opcional)<input name="source" maxlength="80"></label>'+group('Composição corporal',keys.slice(0,6))+group('Músculos, ossos e hidratação',keys.slice(6,13))+group('Outros indicadores',keys.slice(13,18))+group('Circunferências',keys.slice(18));
 }else if(kind==='weight')form=input('weight');
 else if(kind==='dose')form='<p>Registre somente uma dose que já tomou.</p><label>Medicamento<select required name="med"><option value="">Selecione</option>'+byId('dMed').innerHTML.split('<option value="Sem medicamento"')[0]+'</select></label><label>Dose tomada (mg)<input required name="dose" inputmode="decimal" maxlength="10"></label><label>Via de administração<select name="route" required><option value="">Selecione</option><option>Injetável</option><option>Oral</option></select></label><label id="site14">Local registrado<select name="site"><option value="">Não informado</option>'+byId('dSite').innerHTML.split('<option value="Não apliquei hoje"')[0]+'</select></label>';
 else form='<label>Sintoma<input name="symptom" required maxlength="80" placeholder="Ex. Náusea"></label><label>Intensidade · <output id="level14"></output>/10<input type="range" min="1" max="10" name="level" value="1"></label><p>1 indica a menor intensidade e 10, a maior.</p>';
 dlg.innerHTML='<form class="dc-card" id="record14"><div class="dc-sheet-head"><h2 id="trackTitle">'+(id?'Editar registro':kind==='dose'?'Registrar dose':labels14[kind])+'</h2><button type="button" aria-label="Fechar" onclick="byId(\'trackDialog\').close()">×</button></div><label>Data e hora<input type="datetime-local" name="at" required min="1900-01-01T00:00" max="'+local14()+'" value="'+local14()+'"></label>'+form+'<label>Observações (opcional)<textarea rows="2" name="note" maxlength="350"></textarea></label><p class="hint">Salvo apenas neste navegador. Use dados fictícios na conta compartilhada.</p><div class="foot14"><p id="trackError" role="alert"></p><button class="dc-button">'+(id?'Salvar alterações':'Salvar registro')+'</button></div></form>';
 const f=byId('record14'),el=f.elements;
 if(kind==='bio')import16(f,dlg);
 for(const k of Object.keys(x))if(el.namedItem(k))el.namedItem(k).value=x[k];
 if(kind==='dose'){
   const setRoute=()=>{map15(el,id);
     byId('site14').hidden=el.route.value!=='Injetável';
     let info=byId('siteInfo14');
     if(!info){info=document.createElement('p');info.id='siteInfo14';byId('site14').append(info)}
     const recent=pastSites15(el,id).filter(r=>r.site===el.site.value);
     info.textContent=el.site.value?(recent.length?'Registros anteriores neste local · '+recent.slice(0,3).map(r=>date14(r.at)).join(', '):'Sem registro anterior neste local.'):'';
   };
   el.site.onchange=el.at.onchange=setRoute;
   el.route.onchange=setRoute;setRoute();
 }
 if(kind==='symptom'){
   el.level.oninput=()=>byId('level14').value=el.level.value;el.level.oninput();
 }
 f.onsubmit=e=>{
   e.preventDefault();if(!entitled()||member.id!==trackOwner){dlg.close();return}
   const obj={kind,id:id||crypto.randomUUID()},data=new FormData(f);
   const error=t=>byId('trackError').textContent=t;
   for(let [k,v] of data){
     v=v.trim();if(!v)continue;
     if(bioFields[k]||k==='dose'){
       if(!/^\d+(?:[.,]\d{1,3})?$/.test(v))return error('Confira '+(bioFields[k]?fieldTitle(k):'a dose')+'. Use até três casas decimais.');
       v=Number(v.replace(',','.'));
       if((['dose','weight','height','bmi'].includes(k)&&v<=0)||(bioFields[k]?.[1]==='%'&&v>100))return error('Valor inválido em '+(bioFields[k]?fieldTitle(k):'dose')+'.');
     }
     obj[k]=v;
   }
   if(!obj.at||obj.at>local14())return error('Escolha uma data e hora já passadas.');
   if(kind==='symptom'&&!obj.symptom)return error('Informe o sintoma.');
   if(kind==='dose'&&obj.route!=='Injetável')delete obj.site;
   if(kind==='dose'&&!obj.dose)return error('Informe a dose registrada.');
   if(['weight','bio'].includes(kind)&&!Object.keys(bioFields).some(k=>obj[k]!=null))return error('Preencha ao menos uma medida.');
   const all=trackLog().filter(r=>r.id!==id);
   if(all.some(r=>r.kind===kind&&r.at===obj.at&&(kind!=='symptom'||r.symptom===obj.symptom)&&(kind!=='dose'||r.med===obj.med)))return error('Já existe um registro nesse horário. Edite pelo histórico.');
   try{persist(trackKey(),[...all,obj])}catch{return error('Não foi possível salvar. Confira o espaço neste aparelho.')}
   if(kind==='bio'){selectedExam=obj.id;previousExam=''}
   if(['bio','weight'].includes(kind)){metric=Object.keys(bioFields).find(k=>obj[k]!=null);period=0;focusPoint=-1}
   whichHistory='all';savedMessage=id?'Alterações salvas.':kind==='dose'?'Dose registrada.':'Registro salvo.';
   dlg.close();drawTracking();updateHomePanel();byId('tracking').scrollIntoView({block:'start'});
 };
 dlg.showModal();dlg.scrollTop=0;
}
function remove14(id){
 if(!requirePro()||!confirm('Excluir este registro do aparelho?'))return;
 persist(trackKey(),trackLog().filter(r=>r.id!==id));focusPoint=-1;drawTracking();updateHomePanel();
}
function drawTracking(){
 if(!entitled())return;
 const log=trackLog(),dose=log.filter(x=>x.kind==='dose').at(-1);

 byId('tracking').innerHTML=`
 ${savedMessage?'<div role="status" class="saved14">'+savedMessage+'</div>':''}
 <div class="summary14"><div id="next14">${nextReminder14()}</div><button onclick="switchTab('lembretes')">Meus lembretes <span style="float:right">→</span></button></div>
 <div class="actions14">${[['dose','＋','Dose'],['weight','㎏','Peso'],['symptom','♡','Sintoma']].map(([k,i,t])=>`<button onclick="trackerForm('${k}')"><i aria-hidden="true">${i}</i>${t}</button>`).join('')}</div>
 ${dock15()}<div class="block14"><div class="between"><h3>Bioimpedância</h3><button class="add14" onclick="trackerForm('bio')">+ Exame</button></div><div id="bio14"></div></div>
 <div class="block14"><div class="between"><h3>Evolução</h3><small id="count14"></small></div><select id="metric14" aria-label="Indicador de evolução" onchange="metric=this.value;focusPoint=-1;graph14()">${Object.keys(bioFields).map(k=>`<option value="${k}">${fieldTitle(k)}</option>`).join('')}</select><div id="trend14"></div></div>
 <div class="block14"><h3>Histórico rápido</h3>${dose?'<p>Última dose registrada aqui · '+time14(dose.at)+'<br>'+esc(describe14(dose))+'</p>':''}<select id="historyChoice" aria-label="Filtrar registros" onchange="whichHistory=this.value;history14()"><option value="all">Todos os registros rápidos</option>${Object.entries(labels14).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><div id="history14"></div></div>`;
 savedMessage='';byId('metric14').value=metric;byId('historyChoice').value=whichHistory;
 compare14();graph14();history14();
}
function controls14(x){return `<button class="plain14" onclick="trackerForm('${x.kind}','${x.id}')">Editar</button><button class="plain14" onclick="remove14('${x.id}')">Excluir</button>`}
function history14(){
 const rows=trackLog().reverse().filter(x=>whichHistory==='all'||x.kind===whichHistory);
 byId('history14').innerHTML=rows.map(x=>`<details class="line14"><summary>${labels14[x.kind]} · ${time14(x.at)}<p>${esc(x.kind==='bio'?x.source||'Ver medidas':describe14(x))}</p></summary>${x.kind==='symptom'?'<div class="bar14"><span style="width:'+Number(x.level)*10+'%"></span></div>':''}${x.kind==='bio'?esc(describe14(x)):''}<p>${esc(x.note)}</p>${controls14(x)}</details>`).join('')||'<p>Sem registros nesta seleção.</p>';
}
function compare14(){
 const exams=getExams(),out=byId('bio14');
 if(!exams.length){out.innerHTML='<p style="margin-top:9px">Transcreva o laudo da balança ou da clínica. Com dois exames, você pode comparar os resultados.</p>';return}
 const a=exams.find(x=>x.id===selectedExam)||exams[0],others=exams.filter(x=>x.at<a.at);
 const b=others.find(x=>x.id===previousExam)||others[0];
 const choose=(arr,selected,action,label)=>`<label>${label}<select onchange="${esc(action)};compare14()">${arr.map(x=>`<option value="${x.id}" ${x===selected?'selected':''}>${time14(x.at)}</option>`).join('')}</select></label>`;
 const keys=Object.keys(bioFields).filter(k=>a[k]!=null||b?.[k]!=null);
 out.innerHTML='<div style="margin:10px 0">'+choose(exams,a,'selectedExam=this.value;previousExam=""','Exame selecionado')+(b?choose(others,b,'previousExam=this.value','Comparar com'):'')+'</div>'+
 [a,b].filter(x=>x?.source).map(x=>'<p>'+date14(x.at)+' · '+esc(x.source)+'</p>').join('')+
 '<div class="compare14"><b>Indicador</b><b>Selecionado</b><b>'+(b?'Anterior':'Unidade')+'</b></div>'+
 keys.map(k=>{
   const v=a[k],old=b?.[k],u=bioFields[k][1];
   const diff=v!=null&&old!=null?'<p>Variação '+delta14(v-old)+' '+(u==='%'?'p.p.':u)+'</p>':'';
   return '<div class="compare14"><div>'+bioFields[k][0]+(b?' ('+u+')':'')+diff+'</div><strong>'+(v==null?'—':fmt14(v))+'</strong><span>'+(b?(old==null?'—':fmt14(old)):u)+'</span></div>';
 }).join('')+'<p>'+esc(a.note)+'</p>'+controls14(a)+(b?'<p>p.p. = pontos percentuais. A variação compara o exame selecionado com o anterior escolhido.</p>':'');
}
function graph14(){
 const box=byId('trend14'),start=new Date();
 start.setDate(start.getDate()-period+1);
 const combined=[...getDiaryEntries().map(x=>({...x,at:x.date+'T00:00',kind:'diary'})),...trackLog().filter(x=>x.kind==='weight'||x.kind==='bio')];
 const rows=combined.filter(x=>x[metric]!=null&&x[metric]!==''&&Number.isFinite(Number(x[metric]))&&!(x.kind==='diary'&&Number(x[metric])===0)&&(!period||x.at.slice(0,10)>=local14(start).slice(0,10))).sort((a,b)=>a.at.localeCompare(b.at));
 byId('count14').textContent=rows.length===1?'1 medida':rows.length+' medidas';
 const filters='<div class="tabs14">'+[30,60,90,0].map(n=>`<button aria-pressed="${period===n}" onclick="period=${n};focusPoint=-1;graph14()">${n?n+' dias':'Tudo'}</button>`).join('')+'</div>';
 if(!rows.length){box.innerHTML=filters+'<p>Sem medidas neste período. Registre o indicador ou escolha outro intervalo.</p>';return}
 const values=rows.map(r=>Number(r[metric])),last=values.length-1,unit=bioFields[metric][1];
 const stats=[['Inicial',fmt14(values[0])],['Atual',fmt14(values[last])],['Variação',last?delta14(values[last]-values[0])+(unit==='%'?' p.p.':''):'—']];
 box.innerHTML=filters+'<div class="stats14">'+stats.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><canvas id="curve14" aria-label="Gráfico de evolução"></canvas><div class="between"><small>'+date14(rows[0].at)+'</small><small>'+date14(rows[last].at)+'</small></div><div class="between"><button class="plain14" id="prev14" aria-label="Medida anterior">‹</button><p class="date14" id="point14" aria-live="polite"></p><button id="nextPoint14" class="plain14" aria-label="Próxima medida">›</button></div>';
 const c=byId('curve14'),ctx=c.getContext('2d'),w=c.clientWidth||310;
 c.width=w*2;c.height=264;ctx.scale(2,2);
 const low=Math.min(...values),high=Math.max(...values),span=Math.max(1,high*.10,(high-low)*1.3);
 const min=Math.max(0,(low+high-span)/2),max=min+span,dates=rows.map(x=>Date.parse(x.at));
 const pts=values.map((v,i)=>[last?49+(w-59)*(dates[last]===dates[0]?i/last:(dates[i]-dates[0])/(dates[last]-dates[0])):w/2,max===min?66:112-92*(v-min)/(max-min)]);
 function draw(i){
   focusPoint=Math.min(last,Math.max(0,i));ctx.clearRect(0,0,w,132);
   ctx.strokeStyle='#efe9f5';ctx.lineWidth=1;
   for(const y of [20,66,112]){ctx.beginPath();ctx.moveTo(44,y);ctx.lineTo(w,y);ctx.stroke();ctx.fillStyle='#726581';ctx.font='11px system-ui';ctx.fillText(fmt14(+((112-y)*span/92+min).toFixed(2)),0,y+4,40)}
   ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.strokeStyle='#7137b3';ctx.lineWidth=2.6;ctx.stroke();
   ctx.lineTo(pts[last][0],126);ctx.lineTo(pts[0][0],126);
   const g=ctx.createLinearGradient(0,10,0,126);g.addColorStop(0,'#a569e644');g.addColorStop(1,'#a569e600');ctx.fillStyle=g;ctx.fill();
   function dot([x,y],on){ctx.beginPath();ctx.arc(x,y,on?6:3.2,0,Math.PI*2);ctx.fillStyle=on?'#ffbe48':'white';ctx.fill();ctx.stroke()}
   if(last<50)pts.forEach(p=>dot(p,false));dot(pts[focusPoint],true);
   const row=rows[focusPoint];
   byId('point14').textContent=(row.kind==='diary'?date14(row.at):time14(row.at))+' · '+fmt14(values[focusPoint])+' '+unit;
   byId('prev14').disabled=!focusPoint;byId('nextPoint14').disabled=focusPoint===last;
 }
 c.onclick=e=>{const x=e.offsetX*w/c.clientWidth;draw(pts.reduce((best,p,i)=>Math.abs(p[0]-x)<Math.abs(pts[best][0]-x)?i:best,0))};
 byId('prev14').onclick=()=>draw(focusPoint-1);byId('nextPoint14').onclick=()=>draw(focusPoint+1);
 draw(focusPoint<0?last:focusPoint);
}
byId('trackDialog').addEventListener('close',()=>{if(!byId('trackDialog').open)byId('trackDialog').replaceChildren()});
