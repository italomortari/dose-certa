const social17=(()=>{
const topics=['Rotina','Movimento','Receitas','Evolução'],root=()=>byId('tab-feed'),who=()=>member?.id||'guest',can=()=>entitled()||isBusiness()&&paid()&&member.verified;
let data,owner='',view='Tudo',seq=0,expanded='',busy=false,notice='';
const key=()=> 'dc17.'+owner,ownPic=x=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(x||'')?x:'';
const icons={heart:'M12 21 3 12A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 9 7Z',chat:'M21 11a9 9 0 0 1-12 9l-6 1 1-6a9 9 0 1 1 17-4Z',save:'M6 3h12v18l-6-4-6 4Z',bell:'M4 17h16l-2-3V9A6 6 0 0 0 6 9v5ZM10 21h4',user:'M4 21a8 7 0 0 1 16 0M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
function local(p){
 const state=stored(key())||{profile:{name:'Participante',bio:'',pic:''},posts:topics.slice(0,3).flatMap(topic=>readList('dc15.posts.'+topic+'.'+owner).map(x=>({...x,topic}))),blocked:[],alerts:[],links:{}};
 const editorial={id:'capi',name:'Dose Certa',handle:'team',topic:'Rotina',body:'Qual pequena mudança facilitou sua semana? Compartilhe uma ideia que outras pessoas possam experimentar na rotina.',approved:true,team:true};
 const find=()=>state.posts.find(x=>x.id===p.target);
 if(p.op==='profile')state.profile={...p,approved:true};
 if(p.op==='post')state.posts.unshift({...p,id:crypto.randomUUID(),own:true,approved:true,created:new Date().toISOString(),parent:p.target,root:find()?.root||p.target});
 if(p.op==='delete'){
  const gone=new Set([p.target]);for(const x of [...state.posts].reverse())if(gone.has(x.parent))gone.add(x.id);
  state.posts=state.posts.filter(x=>!gone.has(x.id))
 }
 if(p.op==='block'){state.blocked=['team'];state.links.followteam=false}
 if(p.op==='unblock')state.blocked=[];
 if(['like','follow','save','report'].includes(p.op))state.links[p.op+p.target]=p.on;
 if(p.op!=='read')persist(key(),state);
 const posts=[...state.posts,editorial].filter(x=>!state.links['report'+x.id]&&!(x.team&&state.blocked.length)).map(x=>({...x,name:x.anon?'Anônimo':x.team?x.name:state.profile.name,avatar:x.anon||x.team?'':state.profile.pic,bio:x.anon||x.team?'':state.profile.bio,liked:state.links['like'+x.id],likes:+!!state.links['like'+x.id],saved:state.links['save'+x.id],following:x.team&&state.links.followteam}));
 return {...state,posts}
}
function enter(tab){
 seq++;busy=false;owner=who();data=null;root().replaceChildren();view='Tudo';expanded='';notice='';
 if(tab==='feed')send()
}
function sync(){if(activeTab==='feed'&&owner!==who())enter('feed')}
function guard(){if(can())return true;openProModal(isBusiness());return false}
async function send(p={op:'read'}){
 if(busy)return;
 if(p.op!=='read'&&!['block','unblock','report','delete'].includes(p.op)&&!guard())return;
 if(!member&&p.op!=='read')return openAccountModal('login',false);
 const ticket=++seq;busy=true;
 if(!data)root().innerHTML='<p>Carregando comunidade…</p>';
 try{
 const next=remote?await api(member?'feed':'feedPublic',{payload:p}):local(p);
 if(ticket!==seq||owner!==who())return;
 data=next;notice=remote&&['post','profile'].includes(p.op)?'Enviado para análise.':p.op==='report'?(remote?'Denúncia enviada.':'Ocultado apenas neste aparelho.'):p.op==='profile'?'Perfil atualizado.':p.op==='post'?'Publicado neste aparelho.':'';
 if(p.op==='post'&&!p.target)view='Tudo';
 draw()
 }catch{
 if(ticket!==seq)return;
 const el=byId('status17')||root();el.textContent='Não foi possível concluir. Confira a conexão ou o espaço disponível. ';
 const retry=document.createElement('button');retry.textContent='Recarregar';retry.onclick=()=>send();el.append(retry)
 }finally{if(ticket===seq)busy=false}
}
const btn=(a,label,text,active=false)=>`<button type="button" data-do="${a}" aria-label="${label}" aria-pressed="${!!active}">${text}</button>`;
function card(x,reply=false){
 const children=data.posts.filter(r=>r.parent===x.id),count=data.posts.filter(r=>r.root===x.id).length;
 return `<article class="${reply?'reply17':'post17'}" data-index="${data.posts.indexOf(x)}"><div class="line17"><div class="avatar17">${x.team?'<img src="./icons/king.webp" alt="">':ownPic(x.avatar)?'<img src="'+x.avatar+'" alt="">':esc(x.name.slice(0,1).toUpperCase())}</div>
 <div class="identity17"><b>${esc(x.name)}${x.badge?' · ✓ '+esc(x.badge):''}</b><small>${!x.approved?'Em análise · ':''}${x.team?'Equipe':new Date(x.created).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})} · ${esc(x.topic)}</small></div>
 ${!x.own&&x.handle?btn('follow','Seguir perfil',x.following?'Seguindo':'+ Seguir',x.following):''}</div>
 ${x.bio?'<details><summary>Sobre o perfil</summary>'+esc(x.bio)+'</details>':''}
 <p>${esc(x.body)}</p>${ownPic(x.pic)?'<img class="photo17" alt="Foto da publicação" src="'+x.pic+'">':''}
 <div class="line17 actions17">${btn('like','Curtir',icon('heart')+x.likes,x.liked)}
 ${reply?btn('reply','Responder','Responder'):btn('comments','Comentários',icon('chat')+count,expanded===x.id)}
 ${!reply?btn('save','Salvar',icon('save'),x.saved):''}
 ${x.own?btn('delete','Excluir','Excluir'):btn('more','Opções','•••')}</div>
 ${!reply&&expanded===x.id?'<div class="thread17">'+data.posts.filter(r=>r.root===x.id).reverse().map(r=>`<small>${r.parent!==x.id?'Em resposta a '+esc(data.posts.find(t=>t.id===r.parent)?.name||'comentário'):''}</small>`+card(r,true)).join('')+btn('reply','Comentar','＋ Comentar')+'</div>':''}</article>`
}
function draw(){
 const filters=['Tudo','Seguindo',...topics,'Salvos'],posts=data.posts.filter(x=>!x.parent&&(view==='Tudo'||view===x.topic||view==='Seguindo'&&x.following||view==='Salvos'&&x.saved));
 const days=entitled()?new Set([...trackLog().map(r=>r.at.slice(0,10)),...getDiaryEntries().map(r=>r.date)]).size:0;
 root().innerHTML=`<div class="line17 head17"><h2>Comunidade</h2>${btn('refresh','Atualizar',icon('refresh'))}${btn('alerts','Notificações',icon('bell')+(data.alerts.some(x=>x.at>(stored(key()+'.seen')||''))?'●':''))}${btn('profile','Meu perfil público',icon('user'))}</div>
 <div class="compose17"><button data-do="new">＋　Compartilhar com a comunidade</button><small>${remote?'As publicações aprovadas são públicas.':'Modo local · só este perfil vê o que você publica aqui.'}</small></div>
 <div class="tabs17">${filters.map((g,i)=>btn('tab'+i,g,g,g===view)).join('')}</div>
 <div id="status17" role="status">${esc(notice)}</div>
 ${posts.map(x=>card(x)).join('')||'<div class="empty17">Nenhuma publicação aqui ainda.</div>'}
 ${entitled()?'<div class="streak16">★ '+days+' dia(s) de registro · '+[1,3,7,30].filter(x=>days>=x).length+'/4 conquistas<small>Somente você vê estes dados.</small></div>':''}
 <div id="editor17"></div>`;
 root().onclick=e=>{
 const b=e.target.closest('button[data-do]');if(!b||busy)return;
 const op=b.dataset.do,x=data.posts[b.closest('article')?.dataset.index];
 if(op.startsWith('tab')){view=filters[+op.slice(3)];notice='';draw();return}
 if(op==='refresh')return send();
 if(op==='comments'){expanded=expanded===x.id?'':x.id;draw();return}
 if(op==='more')return options(x);
 if(op==='delete'){if(confirm('Excluir publicação e respostas?'))send({op,target:x.id});return}
 if(!guard())return;
 if(op==='alerts')return alerts();
 if(['new','profile','reply'].includes(op))return editor(op,x);
 if(['like','save','follow'].includes(op))send({op,target:op==='follow'?x.handle:x.id,on:!x[{like:'liked',save:'saved',follow:'following'}[op]]});
 };
}
function sheet(title,html){
 const dialog=document.createElement('dialog');dialog.className='dc-sheet';dialog.setAttribute('aria-label',title);
 dialog.innerHTML='<div class="dc-card"><div class="dc-sheet-head"><h2>'+title+'</h2><button aria-label="Fechar">×</button></div>'+html+'</div>';
 byId('editor17').replaceChildren(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();dialog.showModal();return dialog
}
function options(x){
 if(!member)return openAccountModal('login',false);
 const d=sheet('Opções','<p>Denúncias ocultam a publicação. Bloquear também oculta outras publicações desse perfil.</p><button class="dc-button">Denunciar</button><button class="dc-button dc-secondary">Bloquear perfil</button>');
 d.querySelectorAll('.dc-button').forEach((b,i)=>b.onclick=()=>{if(confirm(b.textContent+'?')){d.close();send({op:i?'block':'report',target:x.id,on:true})}})
}
function alerts(){
 const d=sheet('Notificações',data.alerts.map(x=>'<p>'+({like:'Curtiram sua publicação',follow:'Alguém começou a seguir você',reply:'Responderam à sua publicação'})[x.type]+' · '+new Date(x.at).toLocaleString('pt-BR')+'</p>').join('')||'<p>Sem novas interações. Atualize o feed para conferir.</p>');
 persist(key()+'.seen',new Date().toISOString());d.addEventListener('close',draw,{once:true})
}
async function photo(file,profile){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12000000)throw Error();
 const bitmap=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,(profile?180:900)/Math.max(bitmap.width,bitmap.height));
 c.width=Math.max(1,bitmap.width*k);c.height=Math.max(1,bitmap.height*k);
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);bitmap.close();
 for(const q of [.82,.65,.45,.3]){
 const v=c.toDataURL('image/jpeg',q);if(v.length<(profile?40000:230000))return v
 }
 throw Error()
}
function editor(mode,x){
 const profile=mode==='profile',reply=mode==='reply',u=data.profile||{},isNew=mode==='new';
 const d=sheet(profile?'Perfil público':reply?'Responder':'Nova publicação',`<p>${remote?'Qualquer visitante poderá ver o conteúdo aprovado.':'Apenas neste perfil e navegador.'} Evite dados pessoais e orientações sobre doses.</p>
 <form>${profile?`<label>Nome público<input name="nick" required minlength="2" maxlength="32" value="${esc(u.name||'')}"></label><label>Biografia<textarea name="bio" maxlength="160">${esc(u.bio)}</textarea></label>`:
 `${isNew?'<label>Assunto<select name="topic">'+topics.map(t=>'<option>'+t+'</option>').join('')+'</select></label>':''}
 <label>${reply?'Resposta':'Texto'}<textarea name="body" required maxlength="500" rows="4" placeholder="Compartilhe sua experiência…"></textarea></label>
 ${isNew&&entitled()?'<button id="progress17" type="button">Prévia da minha evolução</button><div id="preview17"></div>':''}
 <label class="dc-accept"><input type="checkbox" name="anon">Publicar como anônimo</label><small>Oculta nome e perfil dos leitores. A moderação identifica a conta. Texto e fotos podem revelar sua identidade.</small>`}
 ${reply?'':'<label>Foto opcional<input type="file" accept="image/png,image/jpeg,image/webp"></label><img hidden class="sample17" alt="Prévia"><button type="button" hidden id="remove17">Remover foto</button>'}
 <p role="alert"></p><button class="dc-button" type="submit">${remote?'Enviar para análise':profile?'Salvar perfil':'Publicar aqui'}</button></form>
 ${profile?data.blocked.map((_,i)=>'<button class="unblock17">Desbloquear perfil '+(i+1)+'</button>').join(''):''}`);
 const f=d.querySelector('form'),a=f.elements,err=f.querySelector('[role=alert]'),submit=f.querySelector('[type=submit]');
 d.querySelectorAll('.unblock17').forEach((b,i)=>b.onclick=()=>{d.close();send({op:'unblock',target:data.blocked[i]})});
 let pic=profile?ownPic(u.pic):'';
 if(!reply){
 const input=f.querySelector('[type=file]'),img=f.querySelector('img'),clear=byId('remove17');
 function preview(){img.hidden=clear.hidden=!pic;if(pic)img.src=pic;else img.removeAttribute('src')}
 preview();clear.onclick=()=>{pic='';input.value='';preview()};
 input.onchange=async()=>{
 if(!input.files.length)return;
 input.disabled=submit.disabled=clear.disabled=true;err.textContent='';
 try{pic=await photo(input.files[0],profile);preview()}catch{err.textContent='Escolha uma imagem menor em JPEG, PNG ou WebP.'}
 finally{input.disabled=submit.disabled=clear.disabled=false}
 };
 }
 if(byId('progress17'))byId('progress17').onclick=()=>{
 const weights=[...trackLog(),...getDiaryEntries().map(x=>({...x,at:x.date}))].filter(r=>+r.weight>0).sort((a,b)=>a.at.localeCompare(b.at));
 const out=byId('preview17');if(weights.length<2){out.textContent='Registre o peso em duas ocasiões para comparar.';return}
 const start=weights[0],last=weights.at(-1),summary='Minha variação de peso de '+date14(start.at)+' a '+date14(last.at)+' foi de '+delta14(last.weight-start.weight)+' kg.';
 out.textContent=summary;
 const add=document.createElement('button');add.type='button';add.textContent='Incluir este texto na publicação';out.append(add);
 add.onclick=()=>{if(a.body.value.length+summary.length>498){err.textContent='Encurte a mensagem para incluir a evolução.';return}a.body.value=(a.body.value+'\n'+summary).trim();a.topic.value='Evolução';out.replaceChildren()}
 };
 f.onsubmit=e=>{
 e.preventDefault();if(!d.open||!can()||owner!==who())return;
 const payload=profile?{op:'profile',name:a.nick.value.trim(),bio:a.bio.value.trim(),pic}:{op:'post',body:a.body.value.trim(),anon:a.anon.checked,topic:reply?x.topic:a.topic.value,pic,target:x?.id};
 if(profile?payload.name.length<2:!payload.body){err.textContent='Confira o preenchimento.';return}
 if(remote&&!confirm('Enviar para moderação e publicação aberta a visitantes?'))return;
 send(payload).then(()=>{if(d.open)err.textContent='Confira sua conexão ou o espaço disponível. Atualize o feed antes de reenviar.'})
 }
}
return {enter,sync}
})();
