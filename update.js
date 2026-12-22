function parseBio16(text){
 const out={},seen=new Set();
 for(const raw of text.split('\n')){
  const s=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const numbers=s.match(/\d+(?:[.,]\d+)?/g);
  if(numbers?.length!==1||/[-+]|meta|ideal|controle|variacao|anterior|recomend|diferenca|objetivo/.test(s))continue;
  const v=Number(numbers[0].replace(',','.')),pct=s.includes('%'),kg=/kg/.test(s);
  if(pct&&kg)continue;
  let k;
  if(/imc|bmi/.test(s))k='bmi';
  else if(/visceral/.test(s))k='visceral';
  else if(/esquelet/.test(s))k=pct?'skeletal':kg?'skeletalKg':'';
  else if(/muscul/.test(s))k=pct?'muscle':kg?'muscleKg':'';
  else if(/magra|livre de gordura|lbm/.test(s)&&kg)k='lean';
  else if(/gordura/.test(s))k=pct?'fat':kg?'fatKg':'';
  else if(/agua/.test(s))k=pct?'waterPct':kg?'waterKg':'';
  else if(/proteina/.test(s))k=pct?'protein':kg?'proteinKg':'';
  else if(/osso|ossea/.test(s)&&kg)k='bone';
  else if(/idade metabolica/.test(s))k='metAge';
  else if(/metabolismo|basal/.test(s))k='basal';
  else if(/altura/.test(s)&&/cm/.test(s))k='height';
  else if(/cintura/.test(s)&&/cm/.test(s))k='waist';
  else if(/^peso\s*(?:corporal\s*)?[( ]*kg|^peso\s+\d.*kg/.test(s))k='weight';
  if(!k||v<=0||pct&&v>100||numbers[0].length>9)continue;
  if(seen.has(k)){delete out[k];continue}
  seen.add(k);out[k]={v,raw};
 }
 return out;
}
function import16(f,dlg){
 const box=document.createElement('div');box.className='ocr16';
 f.querySelector('.hint').before(box);
 box.innerHTML=`<label>Importar foto ou print do exame<input type="file" accept="image/jpeg,image/png,image/webp"></label><p>Leitura neste aparelho. Use um recorte nítido da tabela com unidades. A imagem não é salva no Diário.</p><p role="status"></p><div></div>`;
 const file=box.querySelector('input'),status=box.querySelector('[role=status]'),list=box.querySelector('div'),save=f.querySelector('.foot14 button');
 let worker,closed=false;
 dlg.addEventListener('close',()=>{closed=true;worker?.terminate();box.remove()},{once:true});
 file.onchange=async()=>{
  const img=file.files[0];if(!img)return;
  file.disabled=save.disabled=true;list.replaceChildren();status.textContent='Lendo imagem…';
  try{
   if(img.size>12000000||!['image/jpeg','image/png','image/webp'].includes(img.type))throw Error();
   const bitmap=await createImageBitmap(img),canvas=document.createElement('canvas'),scale=Math.min(3,2200/bitmap.width,4500/bitmap.height);
   canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   if(closed)return;
   const url=x=>new URL('./ocr/'+x,location.href).href;
   worker=await Tesseract.createWorker('por',1,{workerPath:url('worker.min.js'),corePath:url('tesseract-core-lstm.wasm.js'),langPath:url(''),workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}});
   if(closed)return;
   await worker.setParameters({tessedit_pageseg_mode:'6'});
   const result=await worker.recognize(canvas);
   if(closed)return;
   const rows=Object.entries(parseBio16(result.data.text)).filter(([k])=>!f.elements[k].value);
   status.textContent=rows.length?'Marque apenas as leituras corretas. Confira a data e as unidades antes de salvar.':'Nenhuma medida nova identificada. Recorte a tabela ou preencha manualmente.';
   if(rows.length){
    list.innerHTML=rows.map(([k,x])=>`<label><input type="checkbox" value="${k}"> ${fieldTitle(k)} · ${fmt14(x.v)}<small>${esc(x.raw)}</small></label>`).join('')+'<button type="button" class="dc-button">Preencher selecionadas</button>';
    list.querySelector('button').onclick=()=>{
     let count=0;
     for(const [k,x] of rows)if(list.querySelector('[value="'+k+'"]').checked&&!f.elements[k].value){f.elements[k].value=String(x.v).replace('.',',');count++}
     if(!count){status.textContent='Selecione medidas que ainda estão em branco.';return}
     list.replaceChildren();status.textContent=count+' medida(s) preenchida(s). Revise o formulário e salve.';
    };
   }
  }catch{status.textContent='Falha na leitura. Tente uma imagem PNG, JPEG ou WebP de até 12 MB ou digite os valores.'}
  finally{worker?.terminate();worker=null;file.disabled=save.disabled=false;file.value=''}
 };
}
function openReportModal(){
 if(!requirePro())return;
 byId('reportModal').hidden=false;byId('days16').value='0';byId('notes16').checked=false;render16();byId('days16').focus()
}
function closeReportModal(){
 byId('reportModal').hidden=true;byId('paper16').replaceChildren();byId('medicalReportText').value='';
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeReportModal()});
async function copyMedicalReport(){
 if(!entitled())return;
 try{await navigator.clipboard.writeText(byId('medicalReportText').value);byId('copy16').textContent='Copiado ✓'}
 catch{byId('copy16').textContent='Selecione o texto';getSelection().selectAllChildren(byId('paper16'))}
}
function render16(){
 if(!entitled())return closeReportModal();
 const n=+byId('days16').value,d=new Date(),end=day15(),notes=byId('notes16').checked;
 d.setDate(d.getDate()-n+1);
 const start=n?local14(d).slice(0,10):'';
 const rows=[...trackLog(),...getDiaryEntries().map(x=>({...x,at:x.date,kind:'full'}))].filter(r=>r.at>=start&&r.at.slice(0,10)<=end).sort((a,b)=>a.at.localeCompare(b.at));
 const first=start||rows[0]?.at||end,weights=rows.filter(x=>+x.weight>0),exams=rows.filter(x=>x.kind==='bio'),a=exams.at(-2),b=exams.at(-1);
 const days=new Set(rows.map(r=>r.at.slice(0,10))).size;
 const w=weights.at(-1)?.weight,change=weights.length>1?delta14(w-weights[0].weight)+' kg':'—';
 const stat=(name,v)=>`<div>${name}<strong>${v}</strong></div>`;
 let html=`<div class="hero16">DOSE CERTA　 /　 ${date14(end)}<h2>${esc(profileName())}</h2>Acompanhamento de ${date14(first)} a ${date14(end)}</div>`;
 if(rows.length){
 html+=`<div class="stats16">${stat('Dias com registro',days)}${stat('Último peso',w?fmt14(w)+' kg':'—')}${stat('Variação',change)}</div>`;
 if(weights.length>1){
 const vals=weights.map(x=>+x.weight),min=Math.min(...vals),range=Math.max(...vals)-min;
 const pts=vals.map((v,i)=>[6+i*288/(vals.length-1),range?66-56*(v-min)/range:38]);
 html+=`<section><h3>Peso por registro</h3><svg viewBox="0 0 300 75" width="100%" style="max-height:145px"><path stroke="#e9ddf8" d="M0 10H300 M0 38H300 M0 66H300"/><polyline fill="none" points="${pts.join(' ')}" stroke="#7231ab" stroke-width="2.5"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#7231ab"/>`).join('')}</svg><div class="filters16">${[weights[0],weights.at(-1)].map(x=>'<span>'+date14(x.at)+' · '+fmt14(x.weight)+' kg</span>').join('')}</div></section>`;
 }
 if(b){
 const value=(r,k)=>r?.[k]!=null?fmt14(r[k]):'—';
 html+=`<h3>Bioimpedância</h3><p>${a?time14(a.at)+' → ':''}${time14(b.at)}</p><table><thead><tr><th>Indicador</th><th>Anterior</th><th>Atual</th><th>Dif.</th></tr></thead><tbody>${Object.keys(bioFields).filter(k=>a?.[k]!=null||b[k]!=null).map(k=>`<tr><td>${fieldTitle(k)}</td><td>${value(a,k)}</td><td>${value(b,k)}</td><td>${a?.[k]!=null&&b[k]!=null?delta14(b[k]-a[k])+(bioFields[k][1]==='%'?' p.p.':''):'—'}</td></tr>`).join('')}</tbody></table><small>p.p. = pontos percentuais. Traço indica dado ausente.</small>`;
 }
 const events=rows.slice().reverse();
 const section=(title,items,describe)=>items.length?'<h3>'+title+'</h3>'+items.map(x=>'<div class="line16"><b>'+(x.kind==='full'?date14(x.at):time14(x.at))+'</b><p>'+esc(describe(x))+'</p></div>').join(''):'';
 html+=section('Medicamentos registrados',events.filter(x=>x.kind==='dose'||x.kind==='full'&&x.dose&&x.med!=='Sem medicamento'),x=>x.kind==='dose'?describe14(x):[x.med,x.dose+' mg',x.site].filter(Boolean).join(' · '));
 html+=section('Sintomas relatados',events.filter(x=>x.kind==='symptom'||x.symptoms?.length),x=>x.kind==='symptom'?describe14(x):x.symptoms.join(', '));
 html+=section('Medidas e hábitos',events.filter(x=>['weight','bio','full'].includes(x.kind)),x=>x.kind==='full'?[x.weight&&x.weight+' kg',x.muscle&&'Músculo '+x.muscle+'%',x.waist&&'Cintura '+x.waist+' cm',x.hip&&'Quadril '+x.hip+' cm',x.water&&'Água '+x.water+' L',notes&&x.workout,notes&&x.diet].filter(Boolean).join(' · ')||'Registro diário':[x.source,describe14(x)].filter(Boolean).join(' · '));
 if(notes)html+=section('Observações',events.filter(x=>x.note),x=>x.note);
 }else html+='<p>Nenhum registro neste período.</p>';
 const paper=byId('paper16');paper.innerHTML=html+'<p>Informações registradas pelo usuário para conversar com o profissional de saúde. Sem avaliação clínica.</p>';
 paper.scrollTop=0;byId('copy16').textContent='Copiar texto';byId('medicalReportText').value=paper.innerText;
}
