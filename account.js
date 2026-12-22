// Identidade e assinatura. Os registros do Diário e os campos opcionais ficam no aparelho.
const config=window.DC_CONFIG || {online:true}, remote=config.online;
const memberKey='dc13.member.', sessionKey='dc13.session.'+(remote?'remote':'local');
const extraFields=['birth','phone','city','state','mainGoal','height','startWeight','treatment','started','clinician','conditions'];
const dayMs=86400000;
let member=null,offerBusiness=false,accountBusiness=false,planChoice='annual',busy=false;
const isBusiness=()=>member?.kind==='professional';
const isTrial=()=>member?.kind==='personal'&&Date.parse(member.trialUntil)>Date.now();
const paid=()=>member?.active===true&&Date.parse(member.paidUntil)>Date.now();
const kingEmail='teste2@dosecerta.app';
const secondTester=()=>({id:'king-test',name:'Marina Lima',email:kingEmail,kind:'personal'});
const testProfile=id=>!remote&&['italo','king-test'].includes(id);
const entitled=()=>member?.kind==='personal'&&(testProfile(member.id)||paid()||isTrial());
const shortDate=value=>new Date(value).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
const visible=(id,show)=>{byId(id).hidden=!show;byId(id).classList.toggle('hidden',!show)};
function stored(key,storage=localStorage){try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
function persist(key,value,storage=localStorage){storage.setItem(key,JSON.stringify(value))}
const extraKey=id=>'dc13.details.'+id;
function getDetails(){return stored(extraKey(member.id))||{}}
function profileName(){return member?.id==='italo'?'Ítalo Mortari':member?.name||'Visitante'}
function accountStatus(){
 if(!member)return 'Visitante · acesso gratuito';
 if(isBusiness())return paid()?'Profissional · mensalidade em dia':'Conta profissional';
 if(testProfile(member.id))return 'Dose Certa PRO';
 if(paid())return 'PRO '+(member.plan==='annual'?'anual':'mensal')+' · até '+shortDate(member.paidUntil);
 if(isTrial())return 'PRO grátis até '+shortDate(member.trialUntil);
 return 'Período gratuito encerrado';
}
function setMember(next){
 member=next;
 isProActive=entitled();
 const suffix=member?.id==='italo'?'':'.'+(member?.id||'guest');
 STORAGE_KEY='dose_segura_diary_v1'+suffix;RKEY='doseCerta.reminders.v1'+suffix;GKEY='doseCerta.goals.v1'+suffix;
 if(member?.plan&&member.plan!=='network')planChoice=member.plan;
 syncProUI();
}
function initAccounts(){
 document.querySelectorAll('.localOnly').forEach(e=>e.hidden=remote);
 byId('accountModal').addEventListener('cancel',e=>{e.preventDefault();closeAccountModal()});
 byId('state').innerHTML=byId('proState').innerHTML;
 for(const id of ['birth','started'])byId(id).max=new Date().toLocaleDateString('sv-SE');
 const old=stored(DEMO_SESSION_KEY,sessionStorage);
 const saved=stored(sessionKey,sessionStorage);
 try{localStorage.removeItem(LEGACY_PRO_KEY);sessionStorage.removeItem(DEMO_SESSION_KEY)}catch{}
 if(remote){
   if(location.hash.includes('access_token=')||location.hash.includes('error_description=')){
     history.replaceState({},'',location.pathname);
     openAccountModal('login',sessionStorage.getItem('dc13.pendingKind')==='professional');
     byId('accountStatus').textContent='Entre com o e-mail confirmado e a senha cadastrada.';
   }
   if(saved)refreshMember(true);
 }
 else if(saved?.email===kingEmail)setMember(secondTester());
 else if(saved?.email===DEMO_EMAIL||(!saved&&old?.email===DEMO_EMAIL&&old.role==='pro')){
   setMember(italo());persist(sessionKey,{email:DEMO_EMAIL},sessionStorage);
 }else if(saved?.email)setMember(stored(memberKey+saved.email));
 byId('accountForm').addEventListener('invalid',e=>{if(byId('healthDetails').contains(e.target))byId('healthDetails').open=true},true);
 const expire=()=>{
   if(member&&isProActive!==entitled()){closeAccountModal();closeReportModal();byId('medicalReportText').value='';syncExpired()}
   if(member&&isBusiness()&&member.active&&!paid()){member.active=false;paintAccount()}
   if(publicProfiles.length)filterProfessionalInfo();
 };
 function syncExpired(){isProActive=entitled();syncProUI();if(byId('proModal').open)planView(false)}
 setInterval(expire,15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){expire();if(remote&&member)refreshMember();if(activeTab==='profissionais')loadProfessionalDirectory()}});
 setInterval(()=>{if(remote&&!document.hidden){if(member)refreshMember();if(activeTab==='profissionais')loadProfessionalDirectory()}},60000);
}
function italo(){return {id:'italo',name:'Ítalo Mortari',email:DEMO_EMAIL,kind:'personal'}}
function paintAccount(){
 const business=isBusiness();
 byId('userGreeting').textContent=member?profileName():'Acesso gratuito';
 byId('menuProfileName').textContent=profileName();
 byId('menuProfileStatus').textContent=accountStatus();
 visible('homeStats',isProActive);
 byId('homeHeading').textContent=business?'Seu perfil na Rede':isProActive?'Olá, '+profileName().split(/\s+/)[0]+'!':'Seu cuidado, no seu ritmo.';
 byId('homeCaption').textContent=business?'Gerencie seus contatos e a divulgação do seu atendimento.':isProActive?'Veja como está seu acompanhamento.':'Crie seu perfil PRO para acompanhar a evolução, registrar metas e receber lembretes.';
 byId('homeMain').textContent=business?'Minha área profissional':isProActive?'Abrir meu Diário →':member?'Escolher assinatura':'Experimentar 7 dias grátis →';
 byId('homeMain').onclick=business?handleHomeAccount:isProActive?()=>switchTab('diario'):()=>openProModal(false);
 visible('homeAccountCTA',!business);
 byId('homeAccountCTA').textContent=business?'Minha área profissional':member?'Meu perfil e assinatura':'Já tenho uma conta · Entrar';
 byId('menuAccount').textContent=business?'Minha área profissional':isProActive?'Editar meu perfil':'Minha assinatura';
 visible('menuLoginBtn',!member);visible('menuLogoutBtn',!!member);visible('menuAccount',!!member);
 byId('headerPlan').textContent=business?'Rede':isProActive?'Perfil':'PRO';
 byId('headerPlan').onclick=member?handleHomeAccount:()=>openProModal();
 byId('homeAccessText').textContent=member?accountStatus()+(isProActive?' · Seus registros ficam neste aparelho.':''):'O Medidor, o IMC, os guias e a busca de profissionais são gratuitos e dispensam cadastro.';
 byId('homePlans').textContent=business?'Ver minha divulgação':member?'Ver assinatura':'PRO a partir de R$ 8/mês no anual · Ver planos';
 byId('homePlans').onclick=business?handleHomeAccount:()=>openProModal();
 visible('networkJoin',!business);visible('networkLogin',!member);visible('networkPrivate',business);
 byId('proAccessStatus').textContent='Apresente seu trabalho a quem busca médicos e nutricionistas por cidade ou especialidade.';
 if(business)paintListing();
}
function openProModal(professional=isBusiness()){
 closeAccountModal();planView(professional);
 const el=byId('proModal');if(!el.open)el.showModal();el.scrollTop=0;
}
function closeProModal(){byId('proModal').close()}
function planView(biz){
 offerBusiness=!!biz;
 for(const [id,state] of [['businessTab',biz],['personalTab',!biz]])byId(id).setAttribute('aria-pressed',String(state));
 visible('businessOffer',biz);visible('personalOffer',!biz);
 byId('planHeading').textContent=biz?'Rede profissional':'Dose Certa PRO';
 byId('trialHeadline').textContent=member&&!isBusiness()?accountStatus():'7 dias grátis';
 const different=member&&isBusiness()!==biz;
 const action=byId('activateProBtn');
 visible('planLogin',!member);visible('activateProBtn',true);action.disabled=false;
 byId('proModalStatus').textContent=different?'Para mudar de área, saia e entre com a conta correspondente.':'';
 action.textContent=different?'Sair e trocar de conta':biz?(member?'Abrir área profissional':'Criar conta profissional'):!member?'Começar 7 dias grátis':isProActive?'Abrir meu Diário':'Assinar PRO';
 if(member&&!different&&!biz&&remote&&member.managed)action.textContent='Gerenciar assinatura';
 if(member&&!different&&!biz&&!remote&&!isProActive){action.disabled=true;action.textContent='Pagamento indisponível'}
 pickPlan(planChoice);
}
function pickPlan(choice){
 planChoice=choice;
 for(const id of ['annual','monthly'])byId(id).setAttribute('aria-pressed',String(id===choice));
 const cost=choice==='annual'?'R$ 96 em uma cobrança anual. Economia de R$ 24 por ano.':'R$ 10 a cada mês.';
 byId('planNote').textContent=cost+(!member||isTrial()?' Os 7 dias grátis terminam sem cobrança automática.':'');
 if(member&&!isBusiness()&&!isProActive&&remote&&!member.managed)byId('activateProBtn').textContent=choice==='annual'?'Assinar por R$ 96/ano':'Assinar por R$ 10/mês';
}
function planAction(){
 if(member&&offerBusiness!==isBusiness()){logoutDemo();openAccountModal('login',offerBusiness);return}
 if(!member){openAccountModal('register',offerBusiness);return}
 if(isBusiness()){closeProModal();handleHomeAccount();return}
 if(remote&&(member.managed||!isProActive)){billingAction(planChoice);return}
 closeProModal();switchTab('diario');
}
function handleHomeAccount(){
 if(isBusiness()){openPart('profissionais','networkPanel');return}
 if(member&&!isProActive){openProModal();return}
 openAccountModal(member?'edit':'login');
}
function requirePro(){if(entitled())return true;openProModal(false);return false}
function openAccountModal(mode='login',professional=false){
 closeProModal();accountBusiness=professional;byId('accountForm').reset();
 setAccountMode(mode);
 if(!byId('accountModal').open)byId('accountModal').showModal();byId('accountModal').scrollTop=0;
}
function closeAccountModal(){
 byId('accountModal').close();byId('accountForm').reset();byId('healthDetails').open=false;
}
function switchAccountKind(){
 if(member){openProModal();return}
 openAccountModal(authMode,!accountBusiness);
}
function setAccountMode(mode){
 authMode=mode;
 const editing=mode==='edit',registration=mode==='register',personal=!accountBusiness&&(registration||editing);
 byId('accountModalTitle').textContent=editing?'Meu perfil PRO':accountBusiness?'Área profissional':registration?'Criar perfil PRO':'Entrar no Dose Certa';
 byId('accountIntro').textContent=editing?accountStatus():accountBusiness?'Médicos e nutricionistas · divulgação por R$ 10/mês após verificação.':registration?'7 dias grátis, sem cartão. '+(planChoice==='annual'?'Anual de R$ 96 (R$ 8/mês).':'Mensal de R$ 10.')+' Apenas nome, e-mail e senha são obrigatórios.':'Entre para acessar seu Diário, seus lembretes e suas metas.';
 byId('accountLoginTab').parentElement.hidden=editing;
 byId('accountRegisterTab').textContent=accountBusiness?'Criar conta':'Criar perfil PRO';
 byId('accountRegisterTab').setAttribute('aria-pressed',String(registration));byId('accountLoginTab').setAttribute('aria-pressed',String(!registration));
 visible('accountNameWrap',mode!=='login');byId('accountName').required=mode!=='login';
 byId('accountName').readOnly=testProfile(member?.id);
 byId('accountEmail').readOnly=editing;
 byId('accountPassword').parentElement.hidden=editing;byId('accountPassword').disabled=editing;
 byId('accountPassword').autocomplete=registration?'new-password':'current-password';
 byId('accountPassword').value='';byId('accountConfirm').value='';
 visible('confirmWrap',registration);byId('accountConfirm').required=registration;
 visible('personalFields',personal);byId('personalFields').querySelectorAll('input,select,textarea').forEach(e=>e.disabled=!personal);
 byId('accountAlternate').textContent=editing?'Minha assinatura':accountBusiness?'Acessar perfil pessoal':'Sou médico ou nutricionista';
 byId('backPlans').onclick=()=>openProModal(accountBusiness);visible('backPlans',!editing);
 byId('accountSubmit').textContent=editing?'Salvar alterações':!registration?'Entrar':accountBusiness?'Criar conta profissional':'Criar perfil e iniciar 7 dias grátis';
 byId('accountStatus').textContent='';
 if(editing){
   byId('accountName').value=profileName();byId('accountEmail').value=member.email;
   const details=getDetails();
   for(const id of extraFields)byId(id).value=details[id]||'';
   byId('healthConsent').checked=!!details.consent;
 }
 byId('accountModal').scrollTop=0;
}
function getFormDetails(){
 const data=Object.fromEntries(extraFields.map(id=>[id,byId(id).value.trim()]));
 data.consent=byId('healthConsent').checked;
 if(!data.consent&&extraFields.slice(4).some(id=>data[id]))throw Error('Para salvar informações de acompanhamento, autorize o armazenamento ou deixe esses campos em branco.');
 return data;
}
async function derive(password,salt){
 const bytes=new TextEncoder(),key=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits']);
 const result=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes.encode(salt),iterations:600000},key,256);
 return btoa(String.fromCharCode(...new Uint8Array(result)));
}
async function handleOptionalAccount(e){
 e.preventDefault();if(busy)return;
 const btn=byId('accountSubmit'),status=byId('accountStatus'),email=byId('accountEmail').value.trim().toLowerCase(),name=byId('accountName').value.trim(),password=byId('accountPassword').value;
 const reg=authMode==='register',edit=authMode==='edit',kind=accountBusiness?'professional':'personal';
 busy=true;btn.disabled=true;status.textContent='Aguarde…';
 try{
   if((reg||edit)&&name.length<2)throw Error('Informe seu nome completo.');
   if(reg&&password!==byId('accountConfirm').value)throw Error('As senhas são diferentes.');
   const details=(reg||edit)&&!accountBusiness?getFormDetails():null;
   let user;
   if(edit){
     if(!entitled())throw Error('Entre em uma conta PRO ativa.');
     user=remote?await api('rename',{name}):{...member,name};
     if(!remote&&!testProfile(member.id))persist(memberKey+email,user);
   }else if(remote){
     const token=await authenticate(email,password,reg?{name,kind,plan:planChoice}:null);
     if(!token){
       sessionStorage.setItem('dc13.pendingKind',kind);
       if(details)persist('dc13.awaiting.'+email,details,sessionStorage);
       setAccountMode('login');status.textContent='Confirme o e-mail e entre nesta aba para concluir o cadastro e recuperar os campos opcionais.';return;
     }
     persist(sessionKey,token,sessionStorage);
     user=await api('account');
     if(user.kind!==kind){sessionStorage.removeItem(sessionKey);throw Error('Selecione a área correspondente à sua conta.')}
   }else{
     const found=stored(memberKey+email);
     if(reg){
       if(found||email===DEMO_EMAIL||email===kingEmail)throw Error('E-mail já cadastrado neste aparelho. Entre com sua senha.');
       if(!crypto.subtle)throw Error('Abra o app por HTTPS para criar o perfil.');
       const salt=crypto.randomUUID();
       user={id:crypto.randomUUID(),email,name,kind,salt,hash:await derive(password,salt),plan:accountBusiness?'network':planChoice,trialUntil:accountBusiness?null:new Date(Date.now()+7*dayMs).toISOString()};
       persist(memberKey+email,user);
     }else{
       if(email===DEMO_EMAIL&&password==='DoseCerta2026!')user=italo();
       else if(email===kingEmail&&password==='KingTeste2026!')user=secondTester();
       else if(found&&found.hash===await derive(password,found.salt))user=found;
       if(!user||user.kind!==kind)throw Error('Confira o e-mail, a senha e a área de acesso.');
     }
     persist(sessionKey,{email},sessionStorage);
   }
   const pending='dc13.awaiting.'+email;
   const optional=details||(remote&&!accountBusiness&&!stored(extraKey(user.id))?stored(pending,sessionStorage):null);
   if(optional)persist(extraKey(user.id),optional);
   sessionStorage.removeItem(pending);sessionStorage.removeItem('dc13.pendingKind');
   closeAccountModal();setMember(user);
   if(isBusiness())handleHomeAccount();
   else if(!isProActive)openProModal(false);
   else if(edit||reg)switchTab('home');
   else if(!['diario','lembretes'].includes(activeTab))switchTab('diario');
 }catch(err){status.textContent=err.message||'Não foi possível acessar a conta.'}
 finally{busy=false;btn.disabled=false}
}
function logoutDemo(){
 const token=stored(sessionKey,sessionStorage);
 if(remote&&token?.access)fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.publishableKey,Authorization:'Bearer '+token.access}}).catch(()=>{});
 closeAccountModal();closeProModal();closeReportModal();byId('medicalReportText').value='';
 sessionStorage.removeItem(sessionKey);sessionStorage.removeItem(DEMO_SESSION_KEY);
 byId('networkEditor').open=false;byId('professionalForm').reset();byId('professionalDrafts').replaceChildren();
 byId('professionalSubmitStatus').textContent='';byId('networkMessage').textContent='';
 setMember(null);switchTab('home');
}
const fieldsNetwork={name:'Name',category:'Category',specialty:'Specialty',council:'Council',registration:'Registration',state:'State',city:'City',address:'Address',modality:'Modality',phone:'Phone',whatsapp:'Whatsapp',email:'Email',instagram:'Instagram',website:'Website',social:'Social'};
function paintListing(){
 const p=member.listing;
 const view=byId('professionalDrafts');view.replaceChildren();
 if(p)view.append(profileCard(p));
 byId('proAccessStatus').textContent=!p?'Preencha os dados de divulgação. Seu acesso profissional é separado do PRO pessoal.':!remote?'Rascunho neste aparelho. A publicação depende de verificação e pagamento.':!member.verified?'Em análise. Confira os dados do seu registro.':paid()?'Publicado na Rede · mensalidade válida até '+shortDate(member.paidUntil):'Registro conferido. Assine para aparecer na Rede.';
 visible('withdraw',!!p);
 visible('networkPay',remote&&(member.managed||member.verified));
 byId('networkPay').textContent=member.managed?'Gerenciar mensalidade':'Assinar por R$ 10/mês';
 if(!byId('networkEditor').open){
   byId('professionalForm').reset();
   for(const [k,v] of Object.entries(fieldsNetwork)){
     if(p?.[k])byId('pro'+v).value=p[k];
   }
   if(!p){byId('proName').value=profileName();byId('proEmail').value=member.email}
   byId('proConsent').checked=!!p;updateCouncilHint();byId('networkEditor').open=!p;
 }
 byId('withdraw').textContent=remote?'Retirar perfil da Rede':'Excluir rascunho';
}
async function saveListing(p){
 if(!isBusiness()||busy)return;
 busy=true;
 const status=byId('networkMessage'),id=member.id;
 try{
   if(remote){
     const updated=await api(p?'listing':'withdraw',{listing:p});
     if(member?.id!==id)return;member=updated;
   }else{member={...member,listing:p};persist(memberKey+member.email,member)}
   byId('networkEditor').open=false;byId('professionalSubmitStatus').textContent='';
   paintListing();status.textContent=remote?(p?'Dados enviados para análise.':'Perfil removido. Gerencie a assinatura separadamente.'):(p?'Rascunho salvo.':'Rascunho excluído.');
   byId('networkPanel').scrollIntoView({block:'start',behavior:'smooth'});loadProfessionalDirectory();
 }catch(e){status.textContent=e.message;byId('professionalSubmitStatus').textContent=e.message}
 finally{busy=false}
}
function withdrawListing(){if(confirm(remote?'Retirar os dados de divulgação? Isso não cancela a mensalidade.':'Excluir o rascunho profissional?'))saveListing(null)}
function isListed(p){
 return p?.verified===true&&p.consent===true&&p.active===true&&Date.parse(p.paidUntil)>Date.now()&&['Médico(a)','Nutricionista'].includes(p.category);
}
async function loadProfessionalDirectory(){
 try{
   let rows=[];
   if(remote)rows=await api('directory');
   else if(location.protocol!=='file:'){
     const response=await fetch('./profissionais.json',{cache:'no-store'});
     if(!response.ok)throw Error();rows=await response.json();
   }
   publicProfiles=rows.filter(isListed);directoryAvailable=true;
 }catch{publicProfiles=[];directoryAvailable=false}
 filterProfessionalInfo();
}
async function authRequest(path,body){
 const r=await fetch(config.url+'/auth/v1/'+path,{method:'POST',headers:{'Content-Type':'application/json',apikey:config.publishableKey},body:JSON.stringify(body)});
 const a=await r.json();
 if(!r.ok)throw Error('Não foi possível entrar. Confira o e-mail, a confirmação e a senha.');
 if(!a.access_token)return null;
 return {access:a.access_token,refresh:a.refresh_token,until:Date.now()+a.expires_in*1000};
}
function authenticate(email,password,data){
 return authRequest(data?'signup':'token?grant_type=password',{email,password,data:data||undefined});
}
let pendingRefresh;
async function api(action,args={}){
 const headers={'Content-Type':'application/json',apikey:config.publishableKey};
 if(action!=='directory'&&action!=='feedPublic'){
   let t=stored(sessionKey,sessionStorage);if(!t)throw Error('Entre novamente na conta.');
   if(Date.now()+60000>=t.until){
     const old=t.refresh;
     pendingRefresh??=authRequest('token?grant_type=refresh_token',{refresh_token:t.refresh}).finally(()=>pendingRefresh=null);
     t=await pendingRefresh;
     const cur=stored(sessionKey,sessionStorage);
     if(!cur||![old,t.refresh].includes(cur.refresh))throw Error('Sessão encerrada.');
     persist(sessionKey,t,sessionStorage);
   }
   headers.Authorization='Bearer '+t.access;
 }
 const r=await fetch(config.url+'/functions/v1/dose-certa',{method:'POST',headers,body:JSON.stringify({action,...args}),cache:'no-store'});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||'Serviço indisponível. Tente novamente.');
 return result;
}
async function refreshMember(boot=false){
 if(busy)return;
 const session=stored(sessionKey,sessionStorage);
 try{
   const updated=await api('account');
   if(!stored(sessionKey,sessionStorage)||busy||(!boot&&member?.id!==updated.id)||(boot&&member))return;
   if(!member||JSON.stringify(member)!==JSON.stringify(updated)){
     setMember(updated);
     if(byId('proModal').open)planView(offerBusiness);
   }
   if(boot&&location.search.includes('assinatura=')){
     history.replaceState({},'',location.pathname);
     if(isBusiness())handleHomeAccount();else openProModal(false);
   }
 }catch{
   if(session&&session.until<Date.now()&&member)logoutDemo();
 }
}
async function billingAction(plan){
 if(!remote||!member||busy)return;
 const message=byId(isBusiness()?'networkMessage':'proModalStatus');
 message.textContent='Abrindo pagamento…';busy=true;
 try{
   const {url}=await api(member.managed?'portal':'checkout',{plan});
   const link=new URL(url);
   if(link.protocol!=='https:'||!['checkout.stripe.com','billing.stripe.com'].includes(link.hostname))throw Error('Link indisponível.');
   location.assign(link.href);
 }catch(e){message.textContent=e.message}
 finally{busy=false}
}
