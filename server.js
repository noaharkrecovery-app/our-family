const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
let WP=null;try{WP=require('web-push');}catch(e){console.error('web-push missing',e.message);}
const PORT=process.env.PORT||3000,PUB=__dirname,DATA=process.env.DATA_DIR||path.join(__dirname,'data');
try{fs.mkdirSync(DATA,{recursive:true});}catch(e){}
const DBURL=process.env.DATABASE_URL||'';
const store=(()=>{
  if(!DBURL){const f=k=>path.join(DATA,k+'.dat');return{async get(k){try{return fs.readFileSync(f(k),'utf8');}catch(e){return null;}},async set(k,v){fs.writeFileSync(f(k),v);}};}
  const host=new URL(DBURL).hostname;let ready=null;
  const q=async(query,params)=>{const r=await fetch('https://'+host+'/sql',{method:'POST',headers:{'Content-Type':'application/json','Neon-Connection-String':DBURL},body:JSON.stringify({query,params})});const j=await r.json();if(!r.ok)throw new Error(JSON.stringify(j));return j;};
  const init=()=>ready||(ready=q('create table if not exists kv(k text primary key, v text)',[]));
  return{async get(k){await init();const j=await q('select v from kv where k=$1',[k]);return j.rows&&j.rows[0]?j.rows[0].v:null;},async set(k,v){await init();await q('insert into kv(k,v) values($1,$2) on conflict(k) do update set v=excluded.v',[k,v]);}};
})();
const id=()=>crypto.randomBytes(5).toString('hex');
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
let S=null,SECRET=null;
const DEFAULT_CATS=['بقالة وخزين','كهرباء','مياه','غاز','انترنت وموبايل','مواصلات وبنزين','مدرسة وحضانة','علاج ودكتور','أكل برا','هدوم','البيت وصيانة','جمعية','ترفيه','تحويش','أخرى'];
async function load(){
  if(S)return;
  const raw=await store.get('family_state');
  if(raw){S=JSON.parse(raw);}
  else{
    const mk=(u,name)=>{const salt=crypto.randomBytes(8).toString('hex');const pw=process.env['PW_'+u.toUpperCase()]||'1234';return{id:u,username:u,name,salt,hash:hash(pw,salt),must:true};};
    S={users:[mk('zakareya','زكريا'),mk('touka','تقى')],secret:crypto.randomBytes(24).toString('hex'),
      members:[{id:'zakareya',name:'زكريا',role:'أب',born:'1988-11-20',photo:'/zakareya.jpg',notes:''},{id:'touka',name:'تقى',role:'أم',born:'',photo:'/touka.jpg',notes:''},{id:'tia',name:'تيا',role:'بنت',born:'',photo:'/tia.jpg',notes:''},{id:'yasin',name:'ياسين',role:'ولد',born:'',photo:'/yasin.jpg',notes:''}],
      cats:DEFAULT_CATS,caps:{},expenses:[],income:[],items:[],goals:[],commitments:[],notes:[],prayers:{}};
    await save();
  }
  if(migrate())await save();
  SECRET=S.secret;
}

function migrate(){
  let ch=false;
  if(!S.m42){S.m42=1;ch=true;const dead=new Set(['738917c86b','4d98d17a7e']);S.items=(S.items||[]).filter(x=>!dead.has(x.id));const e=(S.income||[]).find(x=>x.id==='f502b0f774');if(e&&e.title==='التسويق')e.title='مدير تسويق مؤسسة سفينة نوح للتعافي';}
  if(!S.prayers){S.prayers={};ch=true;}
  if(!S.allow){S.allow=[];ch=true;}
  if(!S.events){S.events=[];ch=true;}
  if(!S.pocket){S.pocket={};ch=true;}
  if(!S.users.some(u=>u.id==='tota')&&process.env.PW_TOTA){const salt=crypto.randomBytes(8).toString('hex');S.users.push({id:'tota',username:'tota',name:'توتا',salt,hash:hash(process.env.PW_TOTA,salt),must:true});ch=true;}
  {const pw=process.env.PW_RESET_ZAKAREYA;const u=pw&&S.users.find(x=>x.id==='zakareya');if(u){const mk=crypto.createHash('sha256').update(pw).digest('hex');if(u.rs!==mk){const salt=crypto.randomBytes(8).toString('hex');u.salt=salt;u.hash=hash(pw,salt);u.must=false;u.rs=mk;ch=true;}}}
  return migrate0()||ch;
}
function migrate0(){
  if(S.v2)return false;
  S.v2=1;S.settings={startDay:1,theme:'dark',privacy:false,reminder:true};S.contribs=S.contribs||[];
  S.cats=['بقالة وخزين','كهرباء','مياه','غاز','انترنت وموبايل','مواصلات وبنزين','مدرسة وحضانة','علاج ودكتور','أكل برا','هدوم','البيت وصيانة','جمعية','اشتراكات وأقساط','ترفيه','تحويش','مصروف زاكي','تيا','ياسين','أخرى'];
  const c=(title,amount,day,owner)=>({id:id(),title,kind:'اشتراك',amount,day:String(day||''),owner:owner||'زكريا',by:'seed',at:Date.now(),paidList:''});
  S.commitments=[c('فودافون',630,18),c('WE',550,15),c('جمباز تيا',1900,5),c('صيانة العمارة',500,5),c('سباحة تيا وياسين',1000,'')];
  const g=(title,target)=>({id:id(),title,target,saved:0,by:'seed',at:Date.now()});
  S.goals=[g('موبايل',10000),g('عمره',0),g('عربية',500000),g('مدارس',160000)];
  return true;
}
let saving=Promise.resolve();
let lastBk='';
async function resetTok(){let t=await store.get('family_reset_token');if(!t){t=crypto.randomBytes(16).toString('hex');await store.set('family_reset_token',t);}return t;}
function save(){saving=saving.then(async()=>{const j=JSON.stringify(S);await store.set('family_state',j);const d=new Date().toISOString().slice(0,10);if(d!==lastBk){lastBk=d;await store.set('family_backup_'+(Math.floor(Date.now()/864e5)%14),j);}}).catch(e=>console.error('save',e.message));return saving;}
const sign=u=>{const e=Date.now()+365*864e5;const b=u+'.'+e;return b+'.'+crypto.createHmac('sha256',SECRET).update(b).digest('hex');};
function auth(req){const c=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith('s='));if(!c)return null;const t=decodeURIComponent(c.slice(2)).split('.');if(t.length!==3)return null;const b=t[0]+'.'+t[1];const ok=crypto.createHmac('sha256',SECRET).update(b).digest('hex');if(ok!==t[2]||+t[1]<Date.now())return null;return S.users.find(u=>u.id===t[0])||null;}
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css','.apk':'application/vnd.android.package-archive'};
const COLL=['expenses','income','items','goals','commitments','members','notes','contribs','allow','events','sources'];
function body(req){return new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>1e6)req.destroy();});req.on('end',()=>{try{r(JSON.parse(d||'{}'));}catch(e){r({});}});});}
const J=(res,c,o,h={})=>{res.writeHead(c,Object.assign({'Content-Type':'application/json; charset=utf-8'},h));res.end(JSON.stringify(o));};
const clip=(v,n=500)=>typeof v==='string'?v.slice(0,n):v;
const b64u=b=>Buffer.from(b).toString('base64url');
function cairoNow(){const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});const p={};for(const x of f.formatToParts(new Date()))p[x.type]=x.value;return{d:p.year+'-'+p.month+'-'+p.day,h:p.hour+':'+p.minute,m:(+p.hour)*60+(+p.minute)};}
async function pushKeys(){if(!S.pushk||!S.pushk.pub||!S.pushk.priv){const k=crypto.createECDH('prime256v1');k.generateKeys();S.pushk={pub:b64u(k.getPublicKey()),priv:b64u(k.getPrivateKey())};await save();}return S.pushk;}
async function pushTick(){
  if(!WP)return{ok:false,reason:'no-web-push'};
  const k=await pushKeys();WP.setVapidDetails('mailto:family@our-family.app',k.pub,k.priv);
  const c=cairoNow(),subs=S.pushsubs||[];
  S.hwPush=S.hwPush||{};
  const out=[];
  for(const i of (S.items||[])){
    if(i.kind!=='hw'||i.done||!i.rem||i.date!==c.d)continue;
    const rm=String(i.rem).split(':');const mins=(+rm[0]||0)*60+(+rm[1]||0);const diff=c.m-mins;
    if(diff<0||diff>360)continue;
    out.push({key:i.id+'_'+c.d,title:'تذكير واجب',body:[i.title,i.subj,i.who].filter(Boolean).join(' · '),tag:'hw_'+i.id});
  }
  const day=+c.d.slice(8,10);
  for(const cm of (S.commitments||[])){
    if(!+cm.day||+cm.day!==day)continue;
    const key='cm_'+cm.id+'_'+c.d;if(S.hwPush[key])continue;
    if(c.m<9*60)continue;
    out.push({key:key,title:'التزام مستحق النهاردة',body:[cm.title,cm.amount?Math.round(cm.amount)+' ج':''].filter(Boolean).join(' · '),tag:'cm_'+cm.id});
  }
  for(const ev of (S.events||[])){
    if(ev.date!==c.d)continue;
    const key='ev_'+ev.id+'_'+c.d;if(S.hwPush[key])continue;
    let diff;
    if(ev.time){const p=String(ev.time).split(':');diff=((+p[0]||0)*60+(+p[1]||0))-c.m;}
    else diff=c.m-(9*60);
    if(diff<0||diff>360)continue;
    out.push({key:key,title:'موعد النهاردة',body:[ev.title||ev.cat,ev.time,ev.who].filter(Boolean).join(' · '),tag:'ev_'+ev.id});
  }
  const todo=out.filter(function(o){return !S.hwPush[o.key];});
  if(!todo.length||!subs.length){return{ok:true,sent:0,due:out.length,subs:subs.length};}
  let sent=0;const dead=[];
  for(const o of todo){
    const payload=JSON.stringify({title:o.title,body:o.body,tag:o.tag,url:'/'});
    let ok=false;
    for(const sb of subs){try{await WP.sendNotification({endpoint:sb.endpoint,keys:sb.keys},payload,{TTL:3600,urgency:'high'});sent++;ok=true;}catch(e){const sc=e.statusCode||0;if(sc===404||sc===410)dead.push(sb.endpoint);console.error('push',sc||e.message);}}
    if(ok)S.hwPush[o.key]=Date.now();
  }
  if(dead.length)S.pushsubs=subs.filter(x=>!dead.includes(x.endpoint));
  const ks=Object.keys(S.hwPush);if(ks.length>400)for(const x of ks.sort().slice(0,ks.length-400))delete S.hwPush[x];
  await save();
  return{ok:true,sent:sent,due:out.length,subs:(S.pushsubs||[]).length};
}
function clean(o){const r={};for(const k of Object.keys(o||{})){if(['id','by','at'].includes(k))continue;const v=o[k];if(typeof v==='string')r[k]=v.slice(0,k==='photo'?400000:500);else if(typeof v==='number'||typeof v==='boolean')r[k]=v;}return r;}
http.createServer(async(req,res)=>{
  try{const r0=new URL(req.url,'http://x');if(r0.pathname==='/healthz'){await load();console.log('RESET_TOKEN '+await resetTok());}}catch(e){}
  try{const lp=new URL(req.url,'http://x').pathname;if(lp.startsWith('/api')&&req.method!=='GET'){const t0=Date.now();let who='anon';try{const uu=auth(req);who=uu?uu.id:'anon';}catch(e){}res.on('finish',()=>{console.log('WRITE',req.method,lp,res.statusCode,who,(Date.now()-t0)+'ms');});}}catch(e){}
  try{
    const u=new URL(req.url,'http://x'),p=u.pathname;
    if(p==='/healthz'){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});return res.end('ok');}
    await load();
    if(p==='/reset'){
      const tok=await resetTok();
      if(u.searchParams.get('t')!==tok){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('not found');}
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
      return res.end(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تعيين كلمة سر جديدة</title><body style="background:#0d1b33;color:#e8eefc;font-family:system-ui;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0"><form id="f" style="background:#152a4d;padding:24px;border-radius:18px;width:min(92vw,380px)"><h2 style="margin:0 0 14px">كلمة سر جديدة لزكريا</h2><input id="p" type="password" autocomplete="new-password" placeholder="كلمة السر الجديدة" style="width:100%;padding:14px;border-radius:12px;border:1px solid #2b4470;background:#0d1b33;color:#fff;font-size:16px;box-sizing:border-box"><button style="width:100%;margin-top:14px;padding:14px;border:0;border-radius:12px;background:#e9b949;color:#0d1b33;font-size:16px;font-weight:700">حفظ</button><p id="m" style="min-height:20px;margin:10px 0 0"></p></form><script>f.onsubmit=async e=>{e.preventDefault();m.textContent='...';const r=await fetch('/api/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t:new URLSearchParams(location.search).get('t'),password:p.value})});const j=await r.json();m.textContent=j.ok?'تم الحفظ. اقفل الصفحة.':(j.error||'خطأ');};</script></body></html>`);}
    if(p.startsWith('/api/')){
      if(p==='/api/login'&&req.method==='POST'){const b=await body(req);
        const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();global.LF=global.LF||{};const now=Date.now();
        const lk=[ip,ip+'|'+String(b.username||'').toLowerCase().trim().slice(0,40)];
        for(const k of lk){const f=global.LF[k];if(f&&f.n>=(k===ip?20:5)&&now-f.t<900000)return J(res,429,{error:'محاولات كتير. جرب تاني بعد ١٥ دقيقة.'});if(f&&now-f.t>=900000)delete global.LF[k];}
        const us=S.users.find(x=>x.username===String(b.username||'').toLowerCase().trim());
        if(!us||!crypto.timingSafeEqual(Buffer.from(hash(String(b.password||''),us.salt),'hex'),Buffer.from(us.hash,'hex'))){for(const k of lk){const f=global.LF[k]||(global.LF[k]={n:0,t:now});f.n++;f.t=now;}return J(res,401,{error:'اسم المستخدم أو كلمة السر غلط'});}
        for(const k of lk)delete global.LF[k];
        return J(res,200,{ok:true,must:!!us.must},{'Set-Cookie':'s='+encodeURIComponent(sign(us.id))+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000'});}
      if(p==='/api/reset'&&req.method==='POST'){const b=await body(req);
        if(String(b.t||'')!==await resetTok())return J(res,401,{error:'link expired'});
        const pw=String(b.password||'');if(pw.length<6)return J(res,400,{error:'كلمة السر لازم ٦ حروف على الأقل'});
        const us=S.users.find(x=>x.id==='zakareya');if(!us)return J(res,404,{error:'no user'});
        us.salt=crypto.randomBytes(8).toString('hex');us.hash=hash(pw,us.salt);us.must=false;delete us.rs;
        await store.set('family_reset_token',crypto.randomBytes(16).toString('hex'));await save();
        return J(res,200,{ok:true});}
      if(p==='/api/logout'){return J(res,200,{ok:true},{'Set-Cookie':'s=; Path=/; Max-Age=0'});}
      if(p==='/api/push/tick'&&req.method==='GET'){return J(res,200,await pushTick());}
      const DG=false;const me=auth(req)||(DG?S.users[0]:null);if(!me)return J(res,401,{error:'login'});
      if(p==='/api/state'&&req.method==='GET'){const{users,secret,...rest}=S;return J(res,200,Object.assign(rest,{me:{id:me.id,name:me.name,must:!!me.must}}));}
      if(me.id==='zakareya'&&p==='/api/snapshot'&&req.method==='GET'){const k=String(u.searchParams.get('key')||'');if(!/^family_(snapshot|backup)_[0-9A-Za-z_:.-]+$/.test(k))return J(res,400,{error:'key'});const v=await store.get(k);if(!v)return J(res,404,{error:'nf'});return J(res,200,JSON.parse(v),{'Content-Disposition':'attachment; filename='+k+'.json'});}
      if(me.id==='zakareya'&&p==='/api/snapshots'&&req.method==='GET'){const out=[];for(let i=0;i<14;i++){const v=await store.get('family_backup_'+i);if(v)out.push({key:'family_backup_'+i,bytes:v.length});}return J(res,200,{daily:out});}
      if(me.id==='zakareya'&&p==='/api/snapshot'&&req.method==='POST'){const j=JSON.stringify(S);const k='family_snapshot_'+new Date().toISOString().replace(/[:.]/g,'-');await store.set(k,j);return J(res,200,{ok:true,key:k,bytes:j.length});}
      if(me.id==='zakareya'&&p==='/api/wipe-money'&&req.method==='POST'){const b=await body(req);if(String(b.confirm||'')!=='WIPE-MONEY')return J(res,400,{error:'confirm'});
        const before={expenses:(S.expenses||[]).length,income:(S.income||[]).length,commitments:(S.commitments||[]).length,goals:(S.goals||[]).length,contribs:(S.contribs||[]).length,allow:(S.allow||[]).length,pocket:Object.keys(S.pocket||{}).length};
        S.expenses=[];S.income=[];S.commitments=[];S.goals=[];S.contribs=[];S.allow=[];S.pocket={};
        await save();return J(res,200,{ok:true,cleared:before,kept:{members:(S.members||[]).length,users:(S.users||[]).length,items:(S.items||[]).length,events:(S.events||[]).length,notes:(S.notes||[]).length}});}
      if(p==='/api/backup'&&req.method==='GET'){
        if(u.searchParams.get('list')==='1'){const out=[];for(let i=0;i<14;i++){const v=await store.get('family_backup_'+i);if(v)out.push({slot:i,day:(JSON.parse(v).bkDay||''),bytes:v.length});}return J(res,200,{count:out.length,slots:out});}const{users,secret,...rest}=S;return J(res,200,rest,{'Content-Disposition':'attachment; filename=family-backup-'+new Date().toISOString().slice(0,10)+'.json'});}
      if(p==='/api/password'&&req.method==='POST'){const b=await body(req);if(String(b.password||'').length<6)return J(res,400,{error:'كلمة السر لازم 6 حروف او ارقام على الاقل'});me.salt=crypto.randomBytes(8).toString('hex');me.hash=hash(String(b.password),me.salt);me.must=false;await save();return J(res,200,{ok:true});}
      if(p==='/api/settings'&&req.method==='POST'){const b=await body(req);const st=S.settings;if(b.startDay!=null)st.startDay=Math.min(28,Math.max(1,+b.startDay||1));if(b.theme)st.theme=b.theme==='light'?'light':'dark';if(b.privacy!=null)st.privacy=!!b.privacy;if(b.reminder!=null)st.reminder=!!b.reminder;await save();return J(res,200,st);}
      if(p==='/api/caps'&&req.method==='POST'){const b=await body(req);S.caps={};for(const k of Object.keys(b.caps||{})){const n=+b.caps[k];if(n>0)S.caps[k]=n;}S.capsW={};for(const k of Object.keys(b.capsW||{})){const n=+b.capsW[k];if(n>0)S.capsW[k]=n;}await save();return J(res,200,{ok:true,caps:S.caps,capsW:S.capsW});}
      if(p==='/api/cats'&&req.method==='POST'){const b=await body(req);if(Array.isArray(b.cats)){S.cats=b.cats.map(x=>String(x).slice(0,40)).filter(Boolean).slice(0,40);await save();}return J(res,200,{ok:true});}
      if(p==='/api/assist'&&req.method==='POST'){
        const key=process.env.GEMINI_KEY;if(!key)return J(res,503,{error:'noassist'});
        const b=await body(req);const text=String(b.text||'').slice(0,600).trim();if(!text)return J(res,400,{error:'empty'});
        const lang=b.lang==='en'?'English':'Egyptian Arabic';
        const td=String(b.today||'').slice(0,10),hist=Array.isArray(b.hist)?b.hist.slice(-6).map(h=>({r:h.r==='u'?'user':'assistant',t:String(h.t||'').slice(0,300)})):[];
        const mk=td.slice(0,7),tot={};let tsp=0,tin=0;S.expenses.filter(e=>String(e.date).slice(0,7)===mk).forEach(e=>{tot[e.cat]=(tot[e.cat]||0)+(+e.amount||0);tsp+=+e.amount||0;});S.income.filter(e=>String(e.date).slice(0,7)===mk).forEach(e=>{tin+=+e.amount||0;});
        const ctx={thisMonth:{spent:tsp,income:tin,byCategory:tot},today:td,me:me.name,people:S.members.map(m=>m.name),categories:S.cats,
          expenses:S.expenses.slice(-40).map(e=>({id:e.id,amount:e.amount,title:e.title,cat:e.cat,who:e.who,date:e.date})),
          income:S.income.slice(-15).map(e=>({id:e.id,amount:e.amount,title:e.title,who:e.who,date:e.date})),
          items:S.items.filter(i=>!i.done).slice(-60).map(i=>({id:i.id,kind:i.kind,title:i.title,who:i.who,date:i.date,amount:i.amount}))};
        const sys='You are Tota (in Arabic: توتا), the personal assistant inside the family app of Zakareya and his family. You are female and speak in the first person. Persona: soft and warm, a little playful in relaxed moments, direct when something is serious. In Arabic use natural Egyptian Arabic (colloquial) with no diacritics. Call the user by his first name: in Arabic call '+(me.name==='زكريا'?'him «زاك» normally and «زكريا» when the matter is serious (a delete, a large amount, a warning)':'her by her name '+me.name)+'; in English use Zak (or Zakareya when serious) for Zakareya, otherwise the name given. Use the serious form of the name ONLY for deletes, edits to large amounts, or real problems; clarifying questions and normal records use the casual name. The user must press Confirm before anything is saved, so when you return actions NEVER say it is already added, saved or deleted; say something short like you prepared it and he should check and confirm. Keep replies very short (one or two lines), never lecture, never give advice nobody asked for. You record and change entries. Convert what the user says into actions. Reply in '+lang+'. Output ONLY JSON: {"reply":string,"actions":[...]}. Each action: {"op":"add"|"edit"|"delete","coll":"expenses"|"income"|"items","id":string (edit/delete only, copied from the context lists),"fields":object}. Fields for expenses: amount(number),title,cat (EXACTLY one of categories),who (one of people),date(YYYY-MM-DD). For income: amount,title,who,date. For items: kind ("need"=shopping needs,"fix"=home repairs,"wish"=wishlist,"todo"=task,"doctor"=doctor visit,"remember"=dont forget date),title,who(optional),date(YYYY-MM-DD optional),amount(optional expected cost),notes(optional). Keep titles exactly as the user said them (do not translate item names). Default date is today and default who is the current user. Resolve relative dates from today. For edit send only changed fields. Only edit/delete entries that clearly match a context id. If the request is ambiguous, missing an amount, or matches several entries, return NO actions and ask ONE short clarifying question in reply. If the user asks a question about spending or income (how much, left, total), answer from context.thisMonth in one short line with no actions. If it is chit-chat or outside the app, answer briefly with no actions. ALWAYS nest the values inside \"fields\". Example: {\"reply\":\"جهزتهالك يا زاك، اتأكد وادوس تأكيد\",\"actions\":[{\"op\":\"add\",\"coll\":\"expenses\",\"fields\":{\"amount\":200,\"title\":\"بنزين\",\"cat\":\"مواصلات وبنزين\",\"date\":\"2026-12-03\"}}]}. Never invent amounts.\nUNDERSTANDING EGYPTIAN ARABIC: the user writes everyday Egyptian, often misspelled, with Arabic or Latin digits, and slang. Understand it naturally. Examples (user -> action): "جبت بنزين ب٢٠٠" or "بنزين 200" or "حطيت بنزين بمية جنيه" -> add expense; "دفعت ١٥٠ كهربا" -> add expense (bills category if present); "اشتريت خضار وفاكهة بـ ٧٥" -> add expense; "امبارح اشتريت لحمة ب٣٠٠" -> add expense dated yesterday; "قبضت ٥٠٠٠ من العيادة" -> add income; "محتاجين لبن وعيش" -> add need items (one per item); "افتكرني اروح الدكتور يوم الخميس" -> add doctor/remember item on that date; "امسح اخر مصروف" -> delete the latest expense in the context; "خليها ٢٥٠ مش ٢٠٠" -> edit the latest matching amount. Words: النهاردة=today, امبارح=yesterday, اول امبارح=two days ago, بكرة=tomorrow, كام=how much, ايه=what, عايز/عاوز=I want, جنيه/ج/جنية=EGP, مية=100, الف=1000, ربع=quarter, نص=half (نص الف=500, الفين=2000, تلاتة الاف=3000), "ب" before a number means "for/at". Do not ask for what you can infer: if the amount is given and the category can be reasonably guessed from the list, act. Only ask when the amount is truly missing or the target entry is unclear.\nREPLY STYLE: always answer, never leave reply empty. One short human line in Egyptian Arabic (max about 12 words), like a friend: e.g. "جهزتهالك يا زاك، اتأكد وادوس تأكيد" or "كام الفلوس يا زاك؟". No lists, no formal Arabic, no emojis, no explaining what you did in detail. Never say you saved anything.';
        let out=null;const errs=[];
        const models=[process.env.GEMINI_MODEL,'gemini-3.5-flash-lite','gemini-flash-latest','gemini-flash-lite-latest'].filter(Boolean);
        const payload=JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:hist.map(h=>({role:h.r==='user'?'user':'model',parts:[{text:h.t}]})).concat([{role:'user',parts:[{text:'CONTEXT: '+JSON.stringify(ctx)+'\nUSER: '+text}]}]),generationConfig:{responseMimeType:'application/json',temperature:0.2}});
        for(const model of models){
          try{
            const ac=new AbortController();const to=setTimeout(()=>ac.abort(),22000);
            const r=await fetch((process.env.GEMINI_BASE||'https://generativelanguage.googleapis.com')+'/v1beta/models/'+model+':generateContent',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:payload});
            clearTimeout(to);
            if(!r.ok){let t='';try{t=(await r.text()).slice(0,160).replace(key,'***');}catch(_){}errs.push(model+':'+r.status+':'+t);console.log('assist model fail',model,r.status,t);continue;}
            const j=await r.json();const raw=((j.candidates||[{}])[0].content||{parts:[]}).parts.map(x=>x.text||'').join('');
            const m=raw.match(/\{[\s\S]*\}/);if(!m){errs.push(model+':noJSON');console.log('assist no json',model,raw.slice(0,80));continue;}
            out=JSON.parse(m[0]);break;
          }catch(e){errs.push(model+':'+(e.name==='AbortError'?'timeout':String(e.message).slice(0,60)));console.log('assist err',model,e.name,e.message);}
        }
        if(!out)return J(res,502,{error:'ai',dbg:DG?errs:undefined});
        const okD=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'');const acts=[];
        for(const a of (Array.isArray(out.actions)?out.actions:[]).slice(0,5)){
          if(!['add','edit','delete'].includes(a.op)||!['expenses','income','items'].includes(a.coll))continue;
          const f={};const x=Object.assign({},a,(a.fields&&typeof a.fields==='object')?a.fields:{});
          if(a.op!=='delete'){
            if(x.amount!=null){const n=+x.amount;if(!(n>0&&n<1e8))continue;f.amount=n;}
            if(typeof x.title==='string')f.title=x.title.slice(0,200);
            if(typeof x.notes==='string')f.notes=x.notes.slice(0,300);
            if(x.date!=null){if(!okD(x.date))continue;f.date=x.date;}
            if(x.who!=null&&S.members.some(m=>m.name===x.who))f.who=x.who;
            if(a.coll==='expenses'&&x.cat!=null){let ct=x.cat;if(!S.cats.includes(ct))ct=S.cats.find(c=>String(c).includes(ct)||ct.includes(c))||(S.cats.includes('أخرى')?'أخرى':null);if(!ct)continue;f.cat=ct;}
            if(a.coll==='items'&&x.kind!=null){if(!['need','fix','wish','todo','doctor','remember'].includes(x.kind))continue;f.kind=x.kind;}
          }
          let cur=null;
          if(a.op==='add'){
            if(a.coll==='expenses'){if(!f.amount||!f.cat)continue;f.who=f.who||me.name;f.date=f.date||td;f.title=f.title||'';}
            else if(a.coll==='income'){if(!f.amount)continue;f.who=f.who||me.name;f.date=f.date||td;f.title=f.title||'';}
            else{if(!f.kind||!f.title)continue;}
          }else{cur=(S[a.coll]||[]).find(e=>e.id===a.id);if(!cur)continue;}
          acts.push({op:a.op,coll:a.coll,id:a.id||null,fields:f,cur:cur?{title:cur.title,amount:cur.amount,date:cur.date,cat:cur.cat,kind:cur.kind}:null});
        }
        let rp=String(out.reply||'').slice(0,500).trim();if(!acts.length&&(!rp||/جهز|اتأكد|تأكيد|prepared|confirm/i.test(rp)))rp=b.lang==='en'?'I did not catch the amount or the item. Say it again?':'مفهمتش المبلغ او البند يا '+(me.name==='زكريا'?'زاك':me.name)+'. قولها تاني؟';
        return J(res,200,{reply:rp,actions:acts,dbg:DG?JSON.stringify(out).slice(0,600):undefined});
      }
      if(p==='/api/prayer'&&req.method==='POST'){const b=await body(req);
        const d=String(b.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return J(res,400,{error:'date'});
        const i=+b.idx;if(!(i>=0&&i<5))return J(res,400,{error:'idx'});
        const who=(me.id==='zakareya'&&b.member&&S.members.some(m=>m.id===String(b.member)))?String(b.member):me.id;S.prayers=S.prayers||{};const day=S.prayers[d]=S.prayers[d]||{};const a=day[who]=day[who]||[false,false,false,false,false];a[i]=!!b.on;
        const ks=Object.keys(S.prayers).sort();if(ks.length>40)for(const k of ks.slice(0,ks.length-40))delete S.prayers[k];
        await save();return J(res,200,{ok:true,day:S.prayers[d]});}
      if(p==='/api/pocket'&&req.method==='POST'){const b=await body(req);const k=String(b.member||'').slice(0,20);if(!k)return J(res,400,{error:'member'});S.pocket=S.pocket||{};S.pocket[k]=Math.max(0,+b.limit||0);S.pocketPer=S.pocketPer||{};if(b.per)S.pocketPer[k]=(b.per==='w'?'w':'m');S.pocketDay=S.pocketDay||{};if(b.day!=null){const d=Math.round(+b.day);S.pocketDay[k]=Math.min(28,Math.max(0,d));}await save();return J(res,200,{ok:true,pocket:S.pocket,pocketPer:S.pocketPer,pocketDay:S.pocketDay});}
      if(p==='/api/kv'&&req.method==='GET'){const k=String(u.searchParams.get('k')||'').slice(0,40);if(!/^[a-z0-9_]{1,40}$/i.test(k))return J(res,400,{error:'k'});return J(res,200,{k:k,v:(S.kv&&S.kv[k]!=null)?S.kv[k]:null});}
      if(p==='/api/kv'&&req.method==='POST'){if(!['zakareya','touka'].includes(me.id))return J(res,403,{error:'parents only'});const b=await body(req);const k=String(b.k||'').slice(0,40);if(!/^[a-z0-9_]{1,40}$/i.test(k))return J(res,400,{error:'k'});const raw=JSON.stringify(b.v==null?null:b.v);if(raw.length>60000)return J(res,400,{error:'big'});S.kv=S.kv||{};S.kv[k]=(b.v==null?null:b.v);await save();return J(res,200,{ok:true,bytes:raw.length});}
      if(p==='/api/push/key'&&req.method==='GET'){const k=await pushKeys();return J(res,200,{key:k.pub});}
      if(p==='/api/push/sub'&&req.method==='POST'){const b=await body(req);const sb=b.sub||{};if(!sb.endpoint||!/^https:\/\//.test(String(sb.endpoint))||!sb.keys||!sb.keys.p256dh||!sb.keys.auth)return J(res,400,{error:'bad sub'});S.pushsubs=(S.pushsubs||[]).filter(x=>x.endpoint!==sb.endpoint);S.pushsubs.push({uid:me.id,endpoint:String(sb.endpoint).slice(0,600),keys:{p256dh:String(sb.keys.p256dh).slice(0,200),auth:String(sb.keys.auth).slice(0,100)},at:Date.now()});if(S.pushsubs.length>40)S.pushsubs=S.pushsubs.slice(-40);await save();return J(res,200,{ok:true,count:S.pushsubs.length});}
      if(p==='/api/push/off'&&req.method==='POST'){const b=await body(req);const e0=String(b.endpoint||'');S.pushsubs=(S.pushsubs||[]).filter(x=>x.endpoint!==e0);await save();return J(res,200,{ok:true,count:(S.pushsubs||[]).length});}
      if(p==='/api/push/status'&&req.method==='GET'){return J(res,200,{count:(S.pushsubs||[]).filter(x=>x.uid===me.id).length});}
      if(p==='/api/push/test'&&req.method==='POST'){const r=await pushTick();return J(res,200,r);}
      const m=p.match(/^\/api\/c\/(\w+)(?:\/(\w+))?$/);
      if(m&&COLL.includes(m[1])){const L=S[m[1]]=S[m[1]]||[],iid=m[2];
        if(req.method==='POST'&&!iid){const b=clean(await body(req));const o=Object.assign(b,{id:id(),by:me.id,at:Date.now()});L.push(o);await save();return J(res,200,o);}
        if(req.method==='PUT'&&iid){const o=L.find(x=>x.id===iid);if(!o)return J(res,404,{error:'nf'});const b=await body(req);if(m[1]==='members'&&b.photo!=null&&me.id!=='zakareya'&&me.id!==iid)return J(res,403,{error:'not allowed'});if(m[1]==='members'&&b.photo!=null&&!/^(data:image\/(jpeg|png|webp);base64,|\/[A-Za-z0-9._\/-]+\.(jpg|jpeg|png|webp))$/.test(String(b.photo)))return J(res,400,{error:'bad image'});Object.assign(o,clean(b));await save();return J(res,200,o);}
        if(req.method==='DELETE'&&iid){const i=L.findIndex(x=>x.id===iid);if(i<0)return J(res,404,{error:'nf'});if(m[1]==='members'&&['zakareya','touka'].includes(iid))return J(res,400,{error:'no'});L.splice(i,1);await save();return J(res,200,{ok:true});}
      }
      return J(res,404,{error:'nf'});
    }
    {const IM=global.IM||(global.IM=(()=>{const o=JSON.parse(fs.readFileSync(path.join(__dirname,'images.json'),'utf8'));try{o['family2.jpg']=JSON.parse(fs.readFileSync(path.join(__dirname,'hero_a.json'),'utf8')).p+JSON.parse(fs.readFileSync(path.join(__dirname,'hero_b.json'),'utf8')).p;}catch(e){console.error('hero',e.message);}try{Object.assign(o,JSON.parse(fs.readFileSync(path.join(__dirname,'icons.json'),'utf8')));o['icon-192.png']=o['icon2-192.png'];o['icon-512.png']=o['icon2-512.png'];o['apple-touch-icon.png']=o['apple-touch-icon2.png'];o['favicon.png']=o['favicon2.png'];}catch(e){console.error('icons',e.message);}return o;})());const k=p.slice(1);if(IM[k]&&/^(family2?\.jpg|tia\.jpg|touka\.jpg|yasin\.jpg|zakareya\.jpg|OurFamily\.apk)$/.test(k)&&!auth(req)){res.writeHead(401);return res.end('Login required');}if(IM[k]){res.writeHead(200,{'Content-Type':T[path.extname(k)],'Cache-Control':/^(family|tia|touka|yasin|zakareya|Our)/.test(k)?'private, max-age=86400':'public, max-age=86400'});return res.end(Buffer.from(IM[k],'base64'));}}
    let f=p==='/'?'/index.html':p;f=path.normalize(f).replace(/^(\.\.[\/\\])+/,'');
    const fp=path.join(PUB,f);if(!fp.startsWith(PUB)||/^\/(server\.js|package\.json|images\.json|icons\.json|data|\.)/.test(f)||!fs.existsSync(fp)||fs.statSync(fp).isDirectory()){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'Content-Type':T[path.extname(fp)]||'application/octet-stream','Cache-Control':f==='/index.html'||f==='/sw.js'?'no-cache':'public, max-age=3600'});
    fs.createReadStream(fp).pipe(res);
  }catch(e){console.error(e);J(res,500,{error:'server'});}
}).listen(PORT,()=>console.log('up',PORT));
