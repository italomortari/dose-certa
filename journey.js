const tools15=[['calendar','Calendário','Datas e registros','calendar-days'],['stock','Estoque','Itens disponíveis','package'],['photos','Fotos','Comparar datas','images'],['community','Comunidade','Grupos e conquistas','users']];
const glyphs15=['M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15h1 M14 15h1','M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M8 4l9 5','M6 3h15v14H6z M3 7v14h14 M6 14l5-5 4 4 3-3 3 3 M16 7h.2','M3 20v-2a6 5 0 0 1 12 0v2 M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M16 4a3 3 0 0 1 0 6 M17 13q5 1 4 7'];
const dock15=()=>'<div class="dock15">'+tools15.map(([id,name,detail],i)=>`<button onclick="open15('${id}')"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.85"><path d="${glyphs15[i]}"/></svg><span>${name}<small>${detail}</small></span></button>`).join('')+'</div>';
const day15=()=>local14().slice(0,10);
let selected15='',group15=0,epoch15=0,owner15='',urls15=[],capiIndex=0;
const key15=part=>'dc15.'+part+'.'+owner15;
function mascot15(){
 const messages=['Oi, sou a Capi! Toque em mim para ver outras dicas.','No Diário, toque em + Exame para acompanhar a bioimpedância.','O calendário reúne seus registros e os lembretes agendados.','Em Fotos, escolha duas datas para comparar seus registros.'];
 const el=byId('capiText');el.hidden=false;el.textContent=messages[capiIndex++%messages.length];
}
function release15(){urls15.forEach(u=>URL.revokeObjectURL(u));urls15=[]}
function end15(){
 epoch15++;release15();owner15='';const dialog=byId('journeyDialog');dialog.close();dialog.replaceChildren();
 byId('capiText').hidden=true;
}
function current15(n){return n===epoch15&&entitled()&&member.id===owner15&&byId('journeyDialog').open}
function open15(id){
 if(!requirePro())return;
 end15();owner15=member.id;selected15=day15();group15=0;
 const d=byId('journeyDialog');
 d.innerHTML=`<div class="dc-card"><div class="dc-sheet-head"><h2 id="title15">${tools15.find(t=>t[0]===id)[1]}</h2><button aria-label="Fechar" onclick="end15()">×</button></div><div id="panel15"></div><p id="msg15" role="status"></p></div>`;
 d.showModal();d.scrollTop=0;({calendar:calendar15,stock:stock15,photos:photos15,community:community15})[id]();
}
byId('journeyDialog').oncancel=e=>{e.preventDefault();end15()};
function calendar15(){
 const day=new Date(selected15+'T12:00'),y=day.getFullYear(),m=day.getMonth(),first=new Date(y,m,1,12),count=new Date(y,m+1,0).getDate();
 const rows=trackLog(),full=getDiaryEntries(),alarms=readList(RKEY).filter(a=>a.enabled!==false);
 function events(date){
  const dow=new Date(date+'T12:00').getDay();
  return [...rows.filter(x=>x.at.startsWith(date)).map(x=>[x.at.slice(11),labels14[x.kind],describe14(x)]),
  ...full.filter(x=>x.date===date).map(x=>['','Diário',[x.med,x.weight?fmt14(x.weight)+' kg':'',...(x.symptoms||[])].filter(Boolean).join(' · ')]),
  ...alarms.filter(a=>a.date===date||(a.date<date&&(a.repeat==='daily'||a.repeat==='weekly'&&new Date(a.date+'T12:00').getDay()===dow))).map(a=>[a.time,'Lembrete',a.title])].sort((a,b)=>a[0].localeCompare(b[0]));
 }
 let days='<span></span>'.repeat(first.getDay());
 for(let i=1;i<=count;i++){
  const date=local14(new Date(y,m,i,12)).slice(0,10),all=events(date);
  days+=`<button aria-label="${date14(date)}, ${all.length} eventos" aria-pressed="${date===selected15}" class="${date===day15()?'today15':''}" onclick="selected15='${date}';calendar15()">${i}<span>${all.some(x=>x[1]!=='Lembrete')?'●':''}${all.some(x=>x[1]==='Lembrete')?'<i>●</i>':''}</span></button>`;
 }
 const month=n=>local14(new Date(y,m+n,1,12)).slice(0,10);
 byId('panel15').innerHTML=`<div class="row15"><button aria-label="Mês anterior" onclick="selected15='${month(-1)}';calendar15()">‹</button><b>${first.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</b><button aria-label="Próximo mês" onclick="selected15='${month(1)}';calendar15()">›</button></div>
 <div class="cal15">${[...'DSTQQSS'].map(c=>'<b>'+c+'</b>').join('')}${days}</div><div class="row15"><small>● Registro　<i>●</i> Lembrete</small><button onclick="selected15=day15();calendar15()">Hoje</button></div>
 <h3>${date14(selected15)}</h3>${events(selected15).map(([t,k,v])=>`<div class="entry15"><b>${esc(t)} ${k}</b><p>${esc(v)}</p></div>`).join('')||'<p>Sem registros ou lembretes para este dia.</p>'}
 <button class="dc-button" onclick="const d=selected15;end15();switchTab('lembretes');byId('reminderDate').value=d">Abrir lembretes nesta data</button>`;
}
function stock15(){
 const rows=readList(key15('stock'));
 byId('panel15').innerHTML='<p>Atualize a quantidade de embalagens ou dispositivos manualmente. Registrar uma dose não altera o estoque.</p>'+rows.map((r,i)=>`<div class="entry15"><strong>${esc(r.name)}</strong><div class="row15"><button aria-label="Retirar unidade" ${r.count?'':'disabled'} onclick="adjust15(${i},-1)">−</button><b>${r.count} · ${esc(r.unit)}</b><button aria-label="Adicionar unidade" onclick="adjust15(${i},1)">+</button></div><small>${r.count<=r.limit?'Estoque baixo · ':''}Avisar com ${r.limit} ou menos</small><div class="row15"><button onclick="editStock15(${i})">Editar</button><button onclick="adjust15(${i},0)">Excluir</button></div></div>`).join('')+
 `<form id="stockForm"><h3 id="stockHeading">Adicionar item</h3><label>Princípio ativo ou insumo<input required name="itemName" maxlength="70"></label><label>Unidade<select name="unit"><option>Canetas</option><option>Frascos</option><option>Caixas</option><option>Comprimidos</option><option>Agulhas</option><option>Seringas</option><option>Unidades</option></select></label><div class="dc-row"><label>Quantidade<input name="qty" required type="number" min="0" max="9999" step="1"></label><label>Aviso de estoque baixo<input name="limit" type="number" min="0" max="9999" required value="1"></label></div><button class="dc-button">Salvar item</button></form>`;
 const f=byId('stockForm');f.onsubmit=e=>{
  e.preventDefault();if(!current15(epoch15))return;
  const a=f.elements;if(!a.itemName.value.trim())return;
  rows[f.dataset.index??rows.length]={name:a.itemName.value.trim(),unit:a.unit.value,count:+a.qty.value,limit:+a.limit.value};
  persist(key15('stock'),rows);stock15();byId('journeyDialog').scrollTop=0;
 };
}
function editStock15(i){
 const f=byId('stockForm'),e=f.elements,r=readList(key15('stock'))[i];f.dataset.index=i;
 e.itemName.value=r.name;e.qty.value=r.count;e.unit.value=r.unit;e.limit.value=r.limit;byId('stockHeading').textContent='Editar item';e.itemName.focus();
}
function adjust15(i,d){
 if(!current15(epoch15))return;
 const rows=readList(key15('stock'));
 if(!d){if(!confirm('Excluir item do estoque?'))return;rows.splice(i,1)}
 else rows[i].count=Math.max(0,Math.min(9999,rows[i].count+d));
 persist(key15('stock'),rows);stock15();
}
const sites15=['Braço (direito)','Braço (esquerdo)','Abdômen (direito)','Abdômen (esquerdo)','Coxa (direita)','Coxa (esquerda)'];
function pastSites15(el,id){
 return [...trackLog().filter(r=>r.id!==id&&r.kind==='dose'&&r.site&&r.at<el.at.value),
 ...getDiaryEntries().filter(r=>r.dose&&r.site&&r.date<el.at.value.slice(0,10)).map(r=>({site:r.site,at:r.date}))].sort((a,b)=>b.at.localeCompare(a.at));
}
function map15(el,id){
 let box=byId('map15');
 if(!box){box=document.createElement('div');box.id='map15';byId('site14').after(box)}
 box.hidden=el.route.value!=='Injetável';if(box.hidden)return;
 const past=pastSites15(el,id);
 box.innerHTML=`<div class="body15"><svg viewBox="0 0 150 230" width="150" height="230" aria-hidden="true"><circle cx="75" cy="19" r="17"/><path d="M64 38Q36 39 28 57L9 125Q8 136 20 133L47 76L43 126L46 215Q53 228 64 217L75 146L86 217Q97 228 104 215L107 126L103 76L130 133Q142 136 141 125L122 57Q114 39 86 38Z"/></svg>${sites15.map((s,i)=>`<button type="button" aria-label="${s}" aria-pressed="${el.site.value===s}" class="${past.some(r=>r.site===s)?'used15':''}" style="left:${[31,119,56,94,53,97][i]}px;top:${[64,64,105,105,155,155][i]}px"></button>`).join('')}</div><div><b>Vista frontal</b><p>Toque no local que usou. Direita e esquerda são as do seu corpo.</p><p>● Já registrado<br>○ Sem registro</p><strong>${esc(el.site.value)}</strong></div>`;
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{el.site.value=sites15[i];el.site.onchange()});
}
function db15(op,item){
 const uid=owner15;
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('dc15-gallery',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'}).createIndex('owner','owner');
  req.onerror=reject;
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('photos',op?'readwrite':'readonly'),s=tx.objectStore('photos');
   const r=op==='add'?s.add(item):op==='remove'?s.delete(item.id):s.index('owner').getAll(uid);
   tx.oncomplete=()=>resolve(r.result);tx.onabort=reject;db.close();
  };
 });
}
async function photos15(){
 const n=++epoch15,p=byId('panel15');release15();
 p.innerHTML=`<p>As fotos ficam neste navegador. Quem usar o mesmo perfil neste aparelho poderá vê-las. Limpar os dados do site apaga o álbum. Use imagens fictícias no perfil de teste.</p><div id="album15"></div>
 <form id="photoForm"><label>Data da foto<input name="date" type="date" required max="${day15()}" value="${day15()}"></label><label>Imagem de até 10 MB<input required name="imageFile" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="dc-button">Adicionar foto</button></form>`;
 const msg=byId('msg15'),f=byId('photoForm');msg.textContent='';
 try{
 const items=(await db15()).sort((a,b)=>a.date.localeCompare(b.date)||a.time-b.time);
 if(!current15(n))return;
 f.onsubmit=async e=>{
  e.preventDefault();if(!current15(n))return;
  const file=f.elements.imageFile.files[0];
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10000000){msg.textContent='Escolha PNG, JPEG ou WebP de até 10 MB.';return}
  f.querySelector('button').disabled=true;
  try{
   (await createImageBitmap(file)).close();if(!current15(n))return;
   await db15('add',{id:crypto.randomUUID(),owner:owner15,date:f.elements.date.value,time:Date.now(),file});
   if(current15(n)){photos15();byId('journeyDialog').scrollTop=0}
  }catch{msg.textContent='Não foi possível salvar. Confira a imagem e o espaço no aparelho.';f.querySelector('button').disabled=false}
 };
 if(!items.length)return;
 const box=byId('album15'),opts=items.map((x,i)=>`<option value="${i}">${date14(x.date)} · ${i+1}</option>`).join('');
 box.innerHTML='<div class="pair15">'+(items.length>1?['Antes','Depois']:['Minha foto']).map((s,i)=>`<div><label>${s}<select>${opts}</select></label><img alt="Foto do acompanhamento"><button>Excluir foto</button></div>`).join('')+'</div>';
 const sels=[...box.querySelectorAll('select')];sels.at(-1).value=items.length-1;
 function draw(){
  release15();
  sels.forEach((sel,i)=>{
   const x=items[+sel.value],url=URL.createObjectURL(x.file);urls15.push(url);
   sel.closest('div').querySelector('img').src=url;
   sel.closest('div').querySelector('button').onclick=async()=>{
    if(current15(n)&&confirm('Excluir esta foto do aparelho?')){try{await db15('remove',x);if(current15(n))photos15()}catch{msg.textContent='Erro ao excluir foto.'}}
   };
   sel.onchange=()=>{if(sels.length===2&&+sels[0].value>=+sels[1].value){if(i===0)sels[1].value=+sel.value+1;else sels[0].value=+sel.value-1}draw()};
   if(sels.length>1)sel.options[i===0?items.length-1:0].disabled=true;
  });
 }draw();
 }catch{msg.textContent='Álbum indisponível. Verifique o armazenamento do navegador.';f.hidden=true}
}
async function community15(args={}){
 const n=++epoch15,groups=['Rotina','Movimento','Receitas'],group=groups[group15],key=key15('groups'),follow=readList(key),joined=follow.includes(group);
 const days=new Set([...trackLog().map(x=>x.at.slice(0,10)),...getDiaryEntries().map(x=>x.date)].filter(Boolean)).size;
 const p=byId('panel15'),msg=byId('msg15');msg.textContent='';
 p.innerHTML=`<h3>Minhas conquistas</h3><p>${days} dia(s) com registros no Diário. Cada data conta uma vez, mesmo com pausas.</p>
 <div class="awards15">${[1,3,7,30].map(d=>`<span class="${days>=d?'earned15':''}">${days>=d?'★':'☆'} ${d}d</span>`).join('')}</div>
 <h3>Grupos</h3><div class="row15">${groups.map((g,i)=>`<button aria-pressed="${group15===i}" onclick="group15=${i};community15()">${g}</button>`).join('')}</div>
 <p>${remote?'Mensagens aprovadas aparecem para outros membros PRO.':'Espaço local. Só este perfil neste navegador vê as mensagens.'} Evite dados pessoais, prescrições e orientações de dose.</p>
 <div class="row15"><small>Seguindo aqui · ${esc(follow.join(', '))||'nenhum grupo'}</small><button id="join15">${joined?'Deixar de seguir':'Seguir grupo'}</button></div>
 <form id="post15" ${joined?'':'hidden'}><label>Mensagem para ${group}<textarea required maxlength="500"></textarea></label><button class="dc-button" disabled>${remote?'Enviar para moderação':'Salvar mensagem local'}</button></form><div id="feed15">Carregando…</div>`;
 byId('join15').onclick=()=>{if(current15(n)){persist(key,joined?follow.filter(g=>g!==group):[...follow,group]);community15()}};
 const form=byId('post15'),feed=byId('feed15');
 try{
 let posts;
 if(remote)posts=await api('community',{group,...args});
 else{
  const k=key15('posts.'+group);posts=readList(k);
  if(args.body)posts.unshift({id:crypto.randomUUID(),body:args.body,created:new Date().toISOString(),own:true,approved:true});
  if(args.remove)posts=posts.filter(x=>x.id!==args.remove);
  persist(k,posts);
 }
 if(!current15(n))return;
 form.querySelector('button').disabled=false;
 form.onsubmit=e=>{e.preventDefault();const body=form.querySelector('textarea').value.trim();if(body&&current15(n))community15({body})};
 feed.innerHTML=posts.map((r,i)=>`<div class="entry15"><small>${r.own?'Você':'Participante'} · ${shortDate(r.created)}${r.approved?'':' · Em análise'}</small><p>${esc(r.body)}</p>${r.own?`<button data-post="${i}">Excluir mensagem</button>`:''}</div>`).join('')||'<p>Ainda não há mensagens neste grupo.</p>';
 feed.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(current15(n)&&confirm('Excluir mensagem?'))community15({remove:posts[b.dataset.post].id})});
 }catch{if(current15(n)){feed.textContent='Não foi possível atualizar o grupo. Confira a conexão e recarregue o grupo.'}}
}
