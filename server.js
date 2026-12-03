const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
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
      cats:DEFAULT_CATS,caps:{},expenses:[],income:[],items:[],goals:[],commitments:[],notes:[]};
    await save();
  }
  if(migrate())await save();
  SECRET=S.secret;
}

function migrate(){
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
function save(){saving=saving.then(()=>store.set('family_state',JSON.stringify(S))).catch(e=>console.error('save',e.message));return saving;}
const sign=u=>{const e=Date.now()+90*864e5;const b=u+'.'+e;return b+'.'+crypto.createHmac('sha256',SECRET).update(b).digest('hex');};
function auth(req){const c=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith('s='));if(!c)return null;const t=decodeURIComponent(c.slice(2)).split('.');if(t.length!==3)return null;const b=t[0]+'.'+t[1];const ok=crypto.createHmac('sha256',SECRET).update(b).digest('hex');if(ok!==t[2]||+t[1]<Date.now())return null;return S.users.find(u=>u.id===t[0])||null;}
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css','.apk':'application/vnd.android.package-archive'};
const COLL=['expenses','income','items','goals','commitments','members','notes','contribs'];
function body(req){return new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>1e6)req.destroy();});req.on('end',()=>{try{r(JSON.parse(d||'{}'));}catch(e){r({});}});});}
const J=(res,c,o,h={})=>{res.writeHead(c,Object.assign({'Content-Type':'application/json; charset=utf-8'},h));res.end(JSON.stringify(o));};
const clip=(v,n=500)=>typeof v==='string'?v.slice(0,n):v;
function clean(o){const r={};for(const k of Object.keys(o||{})){if(['id','by','at'].includes(k))continue;const v=o[k];if(typeof v==='string')r[k]=v.slice(0,500);else if(typeof v==='number'||typeof v==='boolean')r[k]=v;}return r;}
http.createServer(async(req,res)=>{
  try{
    await load();
    const u=new URL(req.url,'http://x'),p=u.pathname;
    if(p.startsWith('/api/')){
      if(p==='/api/login'&&req.method==='POST'){const b=await body(req);const us=S.users.find(x=>x.username===String(b.username||'').toLowerCase().trim());
        if(!us||hash(String(b.password||''),us.salt)!==us.hash)return J(res,401,{error:'اسم المستخدم أو كلمة السر غلط'});
        return J(res,200,{ok:true,must:!!us.must},{'Set-Cookie':'s='+encodeURIComponent(sign(us.id))+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=7776000'});}
      if(p==='/api/logout'){return J(res,200,{ok:true},{'Set-Cookie':'s=; Path=/; Max-Age=0'});}
      const me=auth(req);if(!me)return J(res,401,{error:'login'});
      if(p==='/api/state'&&req.method==='GET'){const{users,secret,...rest}=S;return J(res,200,Object.assign(rest,{me:{id:me.id,name:me.name,must:!!me.must}}));}
      if(p==='/api/password'&&req.method==='POST'){const b=await body(req);if(String(b.password||'').length<6)return J(res,400,{error:'كلمة السر لازم 6 حروف او ارقام على الاقل'});me.salt=crypto.randomBytes(8).toString('hex');me.hash=hash(String(b.password),me.salt);me.must=false;await save();return J(res,200,{ok:true});}
      if(p==='/api/settings'&&req.method==='POST'){const b=await body(req);const st=S.settings;if(b.startDay!=null)st.startDay=Math.min(28,Math.max(1,+b.startDay||1));if(b.theme)st.theme=b.theme==='light'?'light':'dark';if(b.privacy!=null)st.privacy=!!b.privacy;if(b.reminder!=null)st.reminder=!!b.reminder;await save();return J(res,200,st);}
      if(p==='/api/caps'&&req.method==='POST'){const b=await body(req);S.caps={};for(const k of Object.keys(b.caps||{})){const n=+b.caps[k];if(n>0)S.caps[k]=n;}await save();return J(res,200,{ok:true});}
      if(p==='/api/cats'&&req.method==='POST'){const b=await body(req);if(Array.isArray(b.cats)){S.cats=b.cats.map(x=>String(x).slice(0,40)).filter(Boolean).slice(0,40);await save();}return J(res,200,{ok:true});}
      const m=p.match(/^\/api\/c\/(\w+)(?:\/(\w+))?$/);
      if(m&&COLL.includes(m[1])){const L=S[m[1]],iid=m[2];
        if(req.method==='POST'&&!iid){const b=clean(await body(req));const o=Object.assign(b,{id:id(),by:me.id,at:Date.now()});L.push(o);await save();return J(res,200,o);}
        if(req.method==='PUT'&&iid){const o=L.find(x=>x.id===iid);if(!o)return J(res,404,{error:'nf'});Object.assign(o,clean(await body(req)));await save();return J(res,200,o);}
        if(req.method==='DELETE'&&iid){const i=L.findIndex(x=>x.id===iid);if(i<0)return J(res,404,{error:'nf'});if(m[1]==='members'&&['zakareya','touka'].includes(iid))return J(res,400,{error:'no'});L.splice(i,1);await save();return J(res,200,{ok:true});}
      }
      return J(res,404,{error:'nf'});
    }
    {const IM=global.IM||(global.IM=(()=>{const o=JSON.parse(fs.readFileSync(path.join(__dirname,'images.json'),'utf8'));try{o['family2.jpg']=JSON.parse(fs.readFileSync(path.join(__dirname,'hero_a.json'),'utf8')).p+JSON.parse(fs.readFileSync(path.join(__dirname,'hero_b.json'),'utf8')).p;}catch(e){console.error('hero',e.message);}try{Object.assign(o,JSON.parse(fs.readFileSync(path.join(__dirname,'icons.json'),'utf8')));o['icon-192.png']=o['icon2-192.png'];o['icon-512.png']=o['icon2-512.png'];o['apple-touch-icon.png']=o['apple-touch-icon2.png'];o['favicon.png']=o['favicon2.png'];}catch(e){console.error('icons',e.message);}return o;})());const k=p.slice(1);if(IM[k]){res.writeHead(200,{'Content-Type':T[path.extname(k)],'Cache-Control':'public, max-age=86400'});return res.end(Buffer.from(IM[k],'base64'));}}
    let f=p==='/'?'/index.html':p;f=path.normalize(f).replace(/^(\.\.[\/\\])+/,'');
    const fp=path.join(PUB,f);if(!fp.startsWith(PUB)||/^\/(server\.js|package\.json|images\.json|icons\.json|data|\.)/.test(f)||!fs.existsSync(fp)||fs.statSync(fp).isDirectory()){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'Content-Type':T[path.extname(fp)]||'application/octet-stream','Cache-Control':f==='/index.html'||f==='/sw.js'?'no-cache':'public, max-age=3600'});
    fs.createReadStream(fp).pipe(res);
  }catch(e){console.error(e);J(res,500,{error:'server'});}
}).listen(PORT,()=>console.log('up',PORT));
