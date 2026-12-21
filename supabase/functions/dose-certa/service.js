import Stripe from 'npm:stripe@22'
import {createClient} from 'npm:@supabase/supabase-js@2'
const env=k=>Deno.env.get(k);
const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false,autoRefreshToken:false}});
const stripe=new Stripe(env('STRIPE_SECRET_KEY'));
const landing=new URL(env('APP_URL'));
const cors={'Access-Control-Allow-Origin':landing.origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
const answer=(data,status=200)=>Response.json(data,{status,headers:cors});
const fail=(error,status=400)=>answer({error},status);
const products={
  monthly:[env('PRICE_MONTHLY'),1000,'month'],
  annual:[env('PRICE_ANNUAL'),9600,'year'],
  network:[env('PRICE_NETWORK'),1000,'month']
};
function validPrice(plan,p){
 const [id,amount,period]=products[plan]||[];
 return id&&p?.id===id&&p.currency==='brl'&&p.unit_amount===amount&&p.recurring?.interval===period&&p.recurring.interval_count===1&&p.recurring.usage_type==='licensed';
}
const table=()=>db.from('dc_members');
async function query(q){const {data,error}=await q;if(error)throw error;return data}
function patch(id,fields){return query(table().update(fields).eq('id',id).select().single())}
async function ensureMember(user){
 const cur=await query(table().select().eq('id',user.id).maybeSingle());
 if(cur)return cur;
 const m=user.user_metadata||{},name=String(m.name||'').trim(),kind=m.kind;
 if(!['personal','professional'].includes(kind)||name.length<2||name.length>80)return null;
 const plan=kind==='professional'?'network':m.plan==='annual'?'annual':'monthly';
 const trial_until=kind==='personal'?new Date(Date.now()+7*86400000).toISOString():null;
 await query(table().upsert({id:user.id,kind,name,plan,trial_until},{onConflict:'id',ignoreDuplicates:true}));
 return query(table().select().eq('id',user.id).single());
}
function view(m,email){
 return {id:m.id,name:m.name,email,kind:m.kind,plan:m.plan,trialUntil:m.trial_until,
  active:m.active,managed:m.managed,paidUntil:m.paid_until,listing:m.listing,verified:m.verified};
}
// Sempre lê o estado atual da assinatura. Repetir um evento não soma meses.
async function reconcile(m){
 if(!m.customer)return m;
 const rows=await stripe.subscriptions.list({customer:m.customer,status:'all',limit:100,expand:['data.latest_invoice']});
 let managed=false,plan=m.plan,until=0;
 for(const sub of rows.data){
   if(sub.metadata.dc_id!==m.id||['canceled','incomplete_expired'].includes(sub.status))continue;
   const key=sub.metadata.dc_plan,items=sub.items.data,i=items[0];
   if(!Object.hasOwn(products,key)||(m.kind==='professional')!==(key==='network'))continue;
   managed=true;
   const invoice=sub.latest_invoice;
   if(sub.status!=='active'||invoice?.status!=='paid'||invoice.amount_paid<products[key][1]||
      items.length!==1||i.quantity!==1||!validPrice(key,i.price))continue;
   if(i.current_period_end>until){until=i.current_period_end;plan=key}
 }
 return patch(m.id,{plan,managed,active:until*1000>Date.now(),paid_until:until?new Date(until*1000).toISOString():null});
}
async function webhook(req){
 let event;
 try{
  event=await stripe.webhooks.constructEventAsync(await req.text(),req.headers.get('stripe-signature'),env('STRIPE_WEBHOOK_SECRET'),undefined,Stripe.createSubtleCryptoProvider());
 }catch{return fail('Assinatura inválida.',400)}
 const customer=event.data.object.customer;
 if(typeof customer==='string'){
   const m=await query(table().select().eq('customer',customer).maybeSingle());
   if(m)await reconcile(m);
 }
 return answer({received:true});
}
function cleanListing(raw){
 if(!raw||raw.consent!==true)return null;
 const clean={};
 for(const key of ['name','category','specialty','council','registration','state','city','address','modality','phone','whatsapp','email','instagram','website','social']){
   const val=raw[key];
   if(typeof val!=='string'||val.length>200)return null;
   clean[key]=val.trim();
 }
 if(!['name','specialty','registration','city','phone','email'].every(k=>clean[k]))return null;
 const doctor=clean.category==='Médico(a)';
 if(!doctor&&clean.category!=='Nutricionista')return null;
 if(!(doctor?/^CRM/i:/^CRN/i).test(clean.council)||!/^\S+@\S+\.\S+$/.test(clean.email)||!/^([A-Z]{2})$/.test(clean.state))return null;
 for(const key of ['instagram','website','social'])if(clean[key]){
   try{if(new URL(clean[key]).protocol!=='https:')return null}catch{return null}
 }
 return clean;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return fail('Método inválido.',405);
 try{
   if(req.headers.has('stripe-signature'))return await webhook(req);
   const {action,name,plan,listing,group,body,remove}=await req.json();
   if(action==='directory'){
     const rows=await query(table().select('listing,paid_until').eq('kind','professional').eq('verified',true)
       .eq('active',true).not('consent_at','is',null).gt('paid_until',new Date().toISOString()));
     return answer(rows.map(m=>({...m.listing,verified:true,active:true,consent:true,paidUntil:m.paid_until})));
   }
   const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
   if(!token)return fail('Entre novamente.',401);
   const {data:{user},error}=await db.auth.getUser(token);
   if(error||!user?.email_confirmed_at)return fail('Confirme o e-mail e entre novamente.',401);
   let m=await ensureMember(user);
   if(!m)return fail('Cadastro incompleto.');
   const business=m.kind==='professional';
   if(action==='community'){
     if(m.kind!=='personal'||!(Date.parse(m.trial_until)>Date.now()||(m.active&&Date.parse(m.paid_until)>Date.now())))return fail('Acesso PRO necessário.',403);
     if(!['Rotina','Movimento','Receitas'].includes(group))return fail('Grupo inválido.');
     const posts=()=>db.from('dc_posts');
     if(remove)await query(posts().delete().eq('user_id',user.id).eq('group_key',group).eq('id',remove));
     else if(body!==undefined){
       if(typeof body!=='string'||!body.trim()||body.length>500)return fail('Mensagem inválida.');
       await query(posts().insert({user_id:user.id,group_key:group,body:body.trim()}));
     }
     const feed=await query(posts().select('*').eq('group_key',group).or('approved.eq.true,user_id.eq.'+user.id).order('created_at',{ascending:false}).limit(50));
     return answer(feed.map(r=>({id:r.id,body:r.body,created:r.created_at,own:r.user_id===user.id,approved:r.approved})));
   }
   const mine=row=>answer(view(row,user.email));
   if(action==='account')return mine(m);
   if(action==='rename'&&!business&&typeof name==='string'&&name.trim().length>=2&&name.length<=80)
      return mine(await patch(m.id,{name:name.trim()}));
   if(action==='withdraw'&&business)return mine(await patch(m.id,{listing:null,verified:false,consent_at:null}));
   if(action==='listing'&&business){
     const clean=cleanListing(listing);if(!clean)return fail('Confira os dados profissionais.');
     return mine(await patch(m.id,{listing:clean,consent_at:new Date().toISOString(),verified:false}));
   }
   if(action==='portal'&&m.customer){
     const session=await stripe.billingPortal.sessions.create({customer:m.customer,return_url:landing.href+'?assinatura=conta'});
     return answer({url:session.url});
   }
   if(action!=='checkout'||!Object.hasOwn(products,plan)||business!==(plan==='network'))return fail('Plano inválido.');
   if(business&&!m.verified)return fail('Aguarde a verificação do registro.');
   if(!business&&Date.parse(m.trial_until)>Date.now())return fail('Seu período gratuito ainda está ativo.');
   const price=await stripe.prices.retrieve(products[plan][0]);
   if(!validPrice(plan,price)||!price.active)return fail('Preço indisponível.');
   if(!m.customer){
     const customer=await stripe.customers.create({email:user.email,metadata:{dc_id:m.id}},{idempotencyKey:'dc-member-'+m.id});
     m=await patch(m.id,{customer:customer.id});
   }
   m=await reconcile(m);
   if(m.managed)return fail('Você já tem uma assinatura. Atualize a página para gerenciá-la.');
   const opened=await stripe.checkout.sessions.list({customer:m.customer,status:'open',limit:10});
   for(const s of opened.data)if(s.metadata?.dc_id===m.id){
     if(s.metadata.dc_plan===plan)return answer({url:s.url});
     await stripe.checkout.sessions.expire(s.id);
   }
   const metadata={dc_id:m.id,dc_plan:plan};
   const s=await stripe.checkout.sessions.create({mode:'subscription',customer:m.customer,
     metadata,subscription_data:{metadata},line_items:[{price:price.id,quantity:1}],
     success_url:landing.href+'?assinatura=retorno',cancel_url:landing.href+'?assinatura=cancelado'},
     {idempotencyKey:'dc-pay-'+m.id+'-'+Math.floor(Date.now()/60000)});
   return answer({url:s.url});
 }catch{return fail('Não foi possível concluir. Tente novamente em instantes.',503)}
});
