/* خبير داخل عيلتنا — دليل الأعطال.
   Additive on purpose: if this file fails to load, FIX IT renders exactly as before.
   Content: the guide library comes from the خبير app by its author's permission,
   rendered in our own UI. Numbers below were checked by us against each brand's
   official page on the date shown. */
window.FXM='list';
window.GUIDE_ON=false;   /* preview gate: the guide tab appears only through ?guide=1 until it is approved */
try{if(sessionStorage.getItem('gpreview')==='1')window.GUIDE_ON=true;}catch(e){}
window.GSTATE={cat:'all',dev:'all',gid:null,pro:false};
window.GDATA=null;
window.GSRC='';
window.GTRY=0;

/* our own guides: the fallback set, and the base if the library cannot load */
window.GUIDES_OWN=[
 {id:'washer',ar:'الغسالة',en:'Washing machine',ic:'🧺',faults:[
  {id:'drain',ar:'المية واقفة جوه الحلة ومش بتصرف',sev:'m',sym:['بعد ما البرنامج يخلص بتلاقي مية في الحلة','صوت طقطقة خفيف آخر العصر','اللمبة بتدي كود خطأ'],warn:'افصل الكهربا واقفل حنفية المية قبل أي فك',
   steps:[['افصل الكهربا والمية','افصل فيشة الغسالة واقفل حنفية المية اللي عليها.',''],['حضّر مكان للمية','حط فوطة وطبق تحت الباب الصغير اللي قدام تحت.',''],['نضّف الفلتر','افتح غطا الفلتر بالراحة، اسحب الفلتر ونضّفه من الشعر والخيوط واغسله بمية جارية.',''],['شوف الخرطوم','خرطوم الصرف ورا الغسالة لازم يبقى مفرود ومش ملوي ومش غاطس في مية.',''],['جرب تاني','اقفل الفلتر كويس، وصّل الكهربا والمية، وشغّل برنامج صرف بس.','']],
   pro:'لو الفلتر نضيف والخرطوم مفرود وبرضه المية واقفة، دي طرمبة أو حساس. متفكش الحلة، دي شغل فني.'},
  {id:'spin',ar:'الحلة مش بتلف',sev:'m',sym:['الوقت بيمشي والحلة واقفة','الهدوم طالعة مبلولة ومكركبة'],warn:'',
   steps:[['افرد الهدوم','افتح الباب وافرد الهدوم في الحلة بالتساوي، وشيل الزيادة لو الحلة مليانة لآخرها.',''],['اتأكد من الباب','لازم الباب يقفل لآخره وتسمع صوت اللوك.',''],['جرب عصر لوحده','لو الحلة لفت، المشكلة كانت توزيع الحمل.',''],['اسمع الموتور','طنين من غير حركة معناه سير أو بلي.','']],
   pro:'سير أو بلي أو كارتة = فني. ولو الغسالة عدّت ٨ سنين، اسأل عن سعر التصليح قبل ما توافق.'},
  {id:'shake',ar:'بتنط وبتهز في مكانها',sev:'l',sym:['بتتحرك من مكانها في العصر','صوت خبط'],warn:'',
   steps:[['اتأكد إنها ثابتة','حرّك الغسالة من الأركان: لازم تقف ثابتة من غير ما تتمايل.',''],['ظبط الأرجل','لف الأرجل اللي تحت لحد ما تستوي، واتأكد بميزان مية.',''],['مسامير الشحن','لو جديدة، اتأكد إن مسامير الشحن اللي ورا اتشالت.',''],['وزّع الهدوم','وزّع الهدوم قبل العصر.','']],
   pro:'لو لسه بتنط، المساعدين أو السوست تعبانة — فني.'}
 ]},
 {id:'fridge',ar:'التلاجة',en:'Fridge',ic:'🧊',faults:[
  {id:'cool',ar:'مش بتبرّد كويس',sev:'m',sym:['الأكل مش ساقع واللبن بيبوظ بدري','الموتور شغال على طول'],warn:'متفكش التلج بسكينة أو حاجة حادة',
   steps:[['اختبر الباب','حط ورقة في الباب وقفله: لو سحبتها بسهولة من غير مقاومة، الجلدة مش قافلة.',''],['سيح التلج','افصل التلاجة ٦ لـ٨ ساعات والباب مفتوح، وامسح المية.',''],['هوي ورا التلاجة','سيب مسافة كف من الحيطة ونضّف الشبكة اللي ورا من التراب.',''],['استنى يوم','رجّعها وشوف بعد ٢٤ ساعة.','']],
   pro:'لو مفيش تلج والباب قافل وبرضه مش بتبرّد، ده فريون أو كباس — فني.'},
  {id:'leak',ar:'مية بتتجمّع تحتها',sev:'m',sym:['بقعة مية تحت التلاجة','مية في درج الخضار'],warn:'افصل الكهربا قبل ما تمسح',
   steps:[['افصل وامسح','افصل التلاجة وطلّع درج الخضار وامسح المية.',''],['نضّف فتحة الصرف','مرّر سلك رفيع أو مية سخنة بسرنجة في الفتحة الصغيرة اللي في الضهر من جوه.',''],['شوف درج التجميع','اتأكد إنه موجود فوق الكباس ومش مقلوب.',''],['نشّف واستنى','رجّع الكهربا بعد ساعتين وشوف.','']],
   pro:'لو المية رجعت بسرعة، ممكن تسريب في دورة التبريد — فني.'}
 ]},
 {id:'ac',ar:'التكييف',en:'AC',ic:'❄️',faults:[
  {id:'cool',ar:'مش بيبرّد',sev:'m',sym:['هوا طالع بس مش ساقع','التكييف شغال ومش بيوقف'],warn:'افصل التكييف من الكهربا قبل ما تفتح الغطا',
   steps:[['شيل الفلاتر','افصل التكييف، افتح الغطا وشيل الفلاتر.',''],['اغسل الفلاتر','بمية وبودرة غسيل خفيفة، وسيبها تنشف في الظل.',''],['بص على الوحدة الخارجية','المروحة بتلف؟ حواليها تراب أو حاجة سادة الهوا؟',''],['جرب','حط إيدك قدام الهوا: لو مش بارد خالص، متجربش تزوّد فريون بنفسك.','']],
   pro:'شحنة فريون أو كباس أو تسريب = فني معتمد.'},
  {id:'drip',ar:'بينقط مية جوه الغرفة',sev:'l',sym:['نقط مية من الوحدة الداخلية','بقعة على الحيطة'],warn:'افصل الكهربا الأول',
   steps:[['شوف الخرطوم','الخرطوم اللي ورا الوحدة لازم يكون مفرود ونازل.',''],['نضّفه','مرّر سلك رفيع أو انفخ فيه بالراحة لحد ما المية تنزل.',''],['اتأكد من الميل','الوحدة لازم تكون مايلة شوية ناحية الصرف.','']],
   pro:'لو الخرطوم سليم وبرضه بينقط، الحوض محتاج فك وتنضيف — فني.'},
  {id:'smell',ar:'ريحة وحشة',sev:'l',sym:['ريحة عفن أول ما تشغل'],warn:'',
   steps:[['نضّف الفلاتر','اغسلها وسيبها تنشف تماماً.',''],['نشّف الوحدة','بعد ما تقفل التكييف، شغّله على مروحة ساعة.',''],['خل مخفف','رش خل مخفف بمية على الكويل بعد فصل الكهربا.','']],
   pro:'لو الريحة رجعت، محتاج تنضيف كويل بضغط — فني.'}
 ]},
 {id:'heater',ar:'السخان',en:'Water heater',ic:'♨️',faults:[
  {id:'cold',ar:'المية بقت باردة',sev:'m',sym:['المية ساقعة من أولها','المية بتسخن ببطء شديد'],warn:'السخان فيه كهربا ومية مع بعض: متفكش الغطا',
   steps:[['زوّد الترموستات','بص على المؤشر وزوّد لـ٦٥ درجة واستنى ساعة.',''],['اتأكد من القاطع','شوف لو القاطع واقع في لوحة الكهربا.',''],['لو بيسخن ببطء','ده ترسيب ومحتاج تنضيف.','']],
   pro:'هيتر أو ترموستات = فني.'},
  {id:'leak',ar:'بيسرب مية',sev:'h',sym:['مية تحت السخان','حيطة مبلولة'],warn:'اقفل محبس المية وافصل الكهربا من القاطع فوراً',
   steps:[['اقفل المية','اقفل محبس المية الباردة اللي على السخان.',''],['افصل الكهربا','من القاطع في اللوحة.',''],['شوف التسريب من فين','من الوصلة ولا من جسم السخان؟',''],['لو من الوصلة','شدها أو بدّل الجوان.','']],
   pro:'تسريب من جسم السخان = بلاش تصليح، بدّله. ولو مش قادر تقفل المية، اتصل بسباك حالاً.'}
 ]},
 {id:'micro',ar:'الميكروويف',en:'Microwave',ic:'🍲',faults:[
  {id:'heat',ar:'مش بيسخن',sev:'m',sym:['بيشتغل والوقت بيمشي والأكل ساقع'],warn:'فيه مكثف شايل شحنة حتى بعد فصل الكهربا: متفتحوش',
   steps:[['اتأكد من الباب','لازم يقفل صح ومفيش حاجة سادة اللوك.',''],['جرب كوباية مية','شغّله دقيقة وشوف سخنت ولا لأ.',''],['اتأكد من الكهربا','الفيشة داخلة لآخرها.','']],
   pro:'ماجنترون أو محول = فني أو بديل.'},
  {id:'spark',ar:'شرار أو صوت جوه',sev:'h',sym:['شرار جوه','صوت فرقعة'],warn:'اقفل الكهربا فوراً ومتشغّلوش تاني',
   steps:[['افصل فوراً','من الكهربا.',''],['شيل المعادن','صنية معدنية أو فويل أو طبق بحواف دهب.',''],['نضّف ونشّف','امسح جوه كويس ونشّفه تماماً.','']],
   pro:'لو الطلاء متقشر أو الشرار رجع، بلاش تستخدمه.'}
 ]},
 {id:'kettle',ar:'الكاتيل',en:'Kettle',ic:'☕',faults:[
  {id:'slow',ar:'بيسخن ببطء أو مش بيغلي',sev:'l',sym:['بياخد وقت طويل','صوت الغليان ضعيف'],warn:'',
   steps:[['خل ومية','اغلي مية وخل نص ونص، سيبه ساعة، واشطفه كويس.',''],['القاعدة','لازم تكون نضيفة وجافة والكاتيل راكب صح.',''],['جرب تاني','بمية جديدة.','']],
   pro:'لو لسه مش بيغلي، السويتش أو القاعدة = فني أو بديل.'}
 ]},
 {id:'router',ar:'الراوتر والنت',en:'Router',ic:'📶',faults:[
  {id:'down',ar:'النت واقف خالص',sev:'m',sym:['مفيش نت على أي جهاز','لمبة الإنترنت مطفية أو حمرا'],warn:'',
   steps:[['بص على اللمبات','Power وPON وInternet.',''],['لو PON حمرا','دي مشكلة من الشركة — اتصل بيهم.',''],['أعد التشغيل','افصل الراوتر ٣٠ ثانية ورجّعه واستنى ٣ دقايق.',''],['جرب جهاز تاني','عشان تعرف المشكلة في الراوتر ولا في الموبايل.','']],
   pro:'لو اللمبات سليمة والنت واقف على كل الأجهزة، اتصل بالشركة.'},
  {id:'slow',ar:'النت بطيء أو بيقطع',sev:'l',sym:['بيقطع كل شوية','بيبطأ بالليل'],warn:'',
   steps:[['مكان الراوتر','عالي وفي وسط البيت، بعيد عن الميكروويف والتلاجة.',''],['غيّر القناة','من إعدادات الراوتر لو فيه زحمة شبكات.',''],['الباسوورد','غيّره لو حد غريب متصل.','']],
   pro:'لو السرعة قليلة حتى قدام الراوتر، دي باقة أو خط — الشركة.'}
 ]},
 {id:'stove',ar:'البوتاجاز',en:'Stove',ic:'🍳',faults:[
  {id:'nolight',ar:'الشعلة مش بتولع',sev:'m',sym:['الشرارة موجودة والنار مش بتيجي','شعلة واحدة بس اللي بتولع'],warn:'اتأكد إن مفيش ريحة غاز قبل أي حاجة',
   steps:[['الغاز مفتوح؟','اتأكد إن محبس الغاز مفتوح وإن الشعلات التانية بتولع.',''],['نضّف الرأس','شيل رأس الشعلة ونضّفه من الأكل المحروق بفرشاة.',''],['جففه','الرأس والغطا لازم يكونوا ناشفين قبل ما تولّع.','']],
   pro:'لو مفيش غاز في كل الشعلات، اقفل المحبس واتصل بالشركة.'},
  {id:'gas',ar:'ريحة غاز',sev:'h',sym:['ريحة غاز في المطبخ'],warn:'متولّعش ولا تشغّل أي كهربا — ولا لمبة ولا شفاط',
   steps:[['اقفل المحبس','فوراً.',''],['افتح الشبابيك','والباب، واطلع برا.',''],['اتصل','بالشركة أو الطوارئ من برا.',''],['متدورش بولاعة','ولا صابون وانتَ جوه.','']],
   pro:'ريحة غاز = متستخدمش البوتاجاز لحد ما الفني يفحص.'}
 ]}
];

/* hotline numbers we checked ourselves, each against the brand's own page */
window.GHOT=[
 {b:'فريش',n:'19059',g:'appliances',s:'أجهزة منزلية',src:'https://fresh.com.eg/ar/service'},
 {b:'كريازي',n:'19091',g:'appliances',s:'تلاجات وغسالات وبوتاجازات',src:'https://kiriazi.com/contacts'},
 {b:'زانوسي',n:'19999',g:'appliances',s:'أجهزة منزلية كبيرة',src:'https://www.zanussi.com.eg/ar/contact/'},
 {b:'وايت ويل',n:'19118',g:'appliances',s:'تلاجات وغسالات',src:'https://whitewhale.com/'},
 {b:'بيكو',n:'16165',g:'appliances',s:'أجهزة مطبخ',src:'https://www.beko.com/eg-en/support/contact-us'},
 {b:'يونيفرسال',n:'19797',g:'appliances',s:'أجهزة منزلية',src:'https://www.universalgroup.org/ar/maintenance'},
 {b:'تورنيدو',n:'01101019319',g:'appliances',s:'أجهزة منزلية',src:'https://www.tornadohome.com/ar/contact-us'},
 {b:'العربي جروب',n:'19319',g:'appliances',s:'توشيبا وشارب وكاندي ولاجيرمانيا',src:'https://www.elarabygroup.com/ar/contact/'},
 {b:'توشيبا',n:'19111',g:'appliances',s:'أجهزة منزلية',src:'https://www.toshiba-lifestyle.com/eg/support'},
 {b:'وايت بوينت العبد',n:'19595',g:'appliances',s:'أجهزة منزلية',src:'https://whitepointelabd.com/contact-us'},
 {b:'هاير',n:'15151',g:'appliances',s:'أجهزة منزلية',src:'https://www.haier.com/eg/service-support/'},
 {b:'أريستون',n:'19453',g:'appliances',s:'أجهزة منزلية',src:'https://www.ariston.com/en-eg/contact/'},
 {b:'تكنوجاز',n:'19843',g:'appliances',s:'بوتاجازات',src:'https://tecnogas-eg.com/ar/Contact'},
 {b:'هيونداي',n:'16290',g:'appliances',s:'أجهزة منزلية',src:'https://hyundai-appliances-eg.com/contact-us'},
 {b:'شارب',n:'19319',g:'electronics',s:'إلكترونيات',src:'https://www.sharpmea.com/contact-us'},
 {b:'إل جي',n:'19960',g:'electronics',s:'إلكترونيات',src:'https://www.lg.com/eg_ar/support/contact-us/'},
 {b:'سامسونج',n:'16580',g:'electronics',s:'إلكترونيات وموبايلات',src:'https://www.samsung.com/eg/support/contact/'},
 {b:'يونيون إير',n:'19012',g:'ac',s:'تكييفات',src:'https://unionaire.com/ar/'},
 {b:'كاريير',n:'01211114528',g:'ac',s:'تكييفات',src:'https://carrier-eg.com/ar/'},
 {b:'ميراكو',n:'19111',g:'ac',s:'تكييفات',src:'https://www.miraco.com.eg/contact'}
];
window.GHOTDATE='2026-12-12';window.GHOTDATE_AR='١٢ ديسمبر ٢٠٢٦';

/* ---------- helpers ---------- */
function gSev(s){return s==='h'?L2('Dangerous','خطر'):s==='m'?L2('Medium','متوسط'):L2('Simple','بسيط');}
function gSevTag(s){return s==='h'?'tag r':'tag';}
function gDevLabel(id){const d=(window.GDATA&&GDATA.devs||[]).find(x=>x[0]===id)||(window.GUIDES_OWN||[]).find(x=>x.id===id);if(!d)return'';return Array.isArray(d)?d[1]:d.ar;}
function gDevIc(id){const d=(window.GDATA&&GDATA.devs||[]).find(x=>x[0]===id);return d?d[2]:'🔧';}
function gCatLabel(id){const c=(window.GDATA&&GDATA.cats||[]).find(x=>x[0]===id);return c?c[1]:'';}
function gAll(){return (window.GDATA&&GDATA.guides)||[];}
function gById(id){return gAll().find(x=>x.i===id)||null;}
function gSpeak(t){try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(String(t||''));u.lang='ar-EG';u.rate=.95;const vs=speechSynthesis.getVoices()||[];const v=vs.find(x=>/^ar/i.test(x.lang))||vs.find(x=>/ar/i.test(x.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function gSearch(v){const q=String(v||'').trim();document.querySelectorAll('#glst [data-q]').forEach(function(b){b.style.display=(!q||b.getAttribute('data-q').indexOf(q)>=0)?'':'none';});}
function gSet(k,v){window.GSTATE[k]=v;if(k==='cat')window.GSTATE.dev='all';render();}
function gOpen(id){window.GSTATE.gid=id;window.GSTATE.pro=false;render();scrollTo(0,0);}
function gBack(){const g=window.GSTATE;if(g.pro)g.pro=false;else if(g.gid)g.gid=null;render();scrollTo(0,0);}

/* the segment that sits on top of FIX IT */
function fixTabs(){
  if(!window.GUIDE_ON)return '';
  const g=window.FXM==='guide';
  return `<div class="seg" style="margin-bottom:12px">
    <button class="${g?'':'on'}" onclick="FXM='list';render()">${L2('What needs fixing','اللي محتاج يتصلح')}</button>
    <button class="${g?'on':''}" onclick="FXM='guide';GSTATE={cat:'all',dev:'all',gid:null,pro:false};render()">${L2('Troubleshooting guide','دليل الأعطال')}</button>
  </div>`;
}

/* ---------- data ---------- */
function gOwnCompact(){
  const out=[];
  (window.GUIDES_OWN||[]).forEach(d=>{(d.faults||[]).forEach(f=>{
    out.push({i:d.id+'-'+f.id,t:f.ar,s:f.sev,d:d.id,c:'appliances',sum:'',sym:f.sym||[],
      st:(f.steps||[]).map(s=>Array.isArray(s)?s:[String(s),String(s),'']),k:f.ar,rev:'',src:'إعدادنا',pro:f.pro||'',warn:f.warn||''});
  });});
  return out;
}
function gEnsure(){
  if(window.GDATA||window.GTRY>1)return;
  window.GTRY++;
  const load=src=>new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=src;sc.onload=res;sc.onerror=rej;document.head.appendChild(sc);});
  Promise.all([1,2,3].map(i=>load('/guide-data-'+i+'.js?v=1'))).then(()=>{
    const ps=[window.GD1,window.GD2,window.GD3].filter(Boolean);
    if(!ps.length)throw new Error('empty');
    const j={v:1,cats:ps[0].cats||[],devs:ps[0].devs||[],guides:[].concat.apply([],ps.map(p=>p.guides||[]))};
    window.GDATA=j;window.GSRC='kh';render();
  }).catch(()=>{
    const own=gOwnCompact();
    window.GDATA={v:1,cats:[['appliances','أجهزة منزلية']],devs:(window.GUIDES_OWN||[]).map(d=>[d.id,d.ar,d.ic]),guides:own};
    window.GSRC='own';render();
  });
}

/* ---------- screens ---------- */
function guideView(){
  if(!window.GDATA){gEnsure();
    return fixTabs()+`<div class="card"><div class="empty">${L2('Loading the guides…','بحمّل الأدلة…')}</div></div>`;}
  const g=window.GSTATE;
  let out=fixTabs();
  if(!g.gid)out+=gHome();
  else{const x=gById(g.gid);out+=x?(g.pro?gPro(x):gGuide(x)):gHome();}
  return out;
}

function gHome(){
  const g=window.GSTATE;
  const all=gAll();
  let list=all.filter(x=>g.cat==='all'||x.c===g.cat);
  if(g.dev!=='all')list=list.filter(x=>x.d===g.dev);
  const counts={};all.forEach(x=>{counts[x.d]=(counts[x.d]||0)+1;});
  const devs=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).slice(0,18);
  const rows=list.slice(0,60).map(x=>`<div class="row" data-q="${esc((x.t+' '+(x.k||'')+' '+gDevLabel(x.d)).toLowerCase())}" onclick="gOpen('${x.i}')"><div class="t">${esc(x.t)}<small>${esc(gDevLabel(x.d))}${x.s!=='l'?` · ${gSev(x.s)}`:''}</small></div><span class="cv">${I.chev}</span></div>`).join('');
  const cats=[['all',L2('All','الكل')]].concat((window.GDATA.cats||[]).map(c=>[c[0],c[1]]));
  return `<div class="card"><h3>${L2('What is the problem?','إيه المشكلة اللي عندك؟')}</h3>
   <div class="mut" style="margin-bottom:9px;font-size:13px">${L2('Pick the device, or search. Every guide walks you through safe checks step by step, and opens a FIX IT item if it needs a technician.','اختار الجهاز أو ابحث. كل دليل بيمشيك على خطوات فحص آمنة واحدة واحدة، ولو محتاج فني بيفتحلك بند صيانة في FIX IT.')}</div>
   <input id="gq" placeholder="${L2('Search: washing machine, leak, socket…','ابحث: غسالة، تسريب، بريزة…')}" oninput="gSearch(this.value)">
  </div>
  <div class="seg" style="margin-bottom:10px">${cats.map(c=>`<button class="${g.cat===c[0]?'on':''}" onclick="gSet('cat','${c[0]}')">${esc(c[1])}</button>`).join('')}</div>
  <div class="chips" style="margin-bottom:8px"><button class="${g.dev==='all'?'on':''}" onclick="gSet('dev','all')">${L2('All devices','كل الأجهزة')}</button>${devs.map(d=>`<button class="${g.dev===d?'on':''}" onclick="gSet('dev','${d}')">${esc(gDevLabel(d))}</button>`).join('')}</div>
  <div class="card"><h3>${esc(g.cat==='all'?L2('All guides','كل الأدلة'):gCatLabel(g.cat))} <span class="mut" style="margin-inline-start:auto;font-weight:400">${arD(list.length)}</span></h3>
   <div id="glst">${rows||`<div class="empty">${L2('Nothing here yet','مفيش حاجة هنا')}</div>`}</div>
   ${list.length>60?`<div class="mut" style="text-align:center;margin-top:8px">${L2('Showing 60 of '+list.length+' — search to narrow it down','بيّنت ٦٠ من '+list.length+' — ابحث عشان تضيّق')}</div>`:''}
  </div>
  ${window.GSRC==='kh'?`<div class="card" style="padding:11px"><div class="mut" style="font-size:12.5px;line-height:1.7">${L2('The guides come from the خبير app, by its author\'s permission, shown here in our own design.','الأدلة دي من تطبيق «خبير» للصيانة، بموافقة صاحبه، ومعروضة هنا بشكلنا.')}</div></div>`:''}`;
}

function gGuide(x){
  const steps=(x.st||[]).map((s,i)=>`<div class="row"><div class="t"><b style="color:var(--g)">${i+1}.</b> ${esc(s[0])}<small style="white-space:normal">${esc(s[1])}</small></div><button class="btn o s" style="width:auto" onclick="gSpeak(${JSON.stringify(s[0]+'. '+s[1])})">${LANG==='ar'?'اسمع':'Listen'}</button></div>${s[2]?`<div class="alert r" style="margin:0 0 8px">${esc(s[2])}</div>`:''}`).join('');
  const hot=gHotFor(x);
  return `<div class="card"><div style="display:flex;align-items:center;gap:10px"><button class="btn o s" style="width:auto" onclick="gBack()">${LANG==='ar'?'‹ رجوع':'‹ Back'}</button><h3 style="margin:0;flex:1;text-align:center">${esc(gDevLabel(x.d))}</h3></div>
   <div style="font-weight:700;margin:4px 0 6px;font-size:16px">${esc(x.t)}</div>
   ${x.s!=='l'?`<div><span class="${gSevTag(x.s)}">${gSev(x.s)}</span></div>`:''}
   ${x.sum?`<div class="mut" style="font-size:13px;line-height:1.7;margin-top:6px">${esc(x.sum)}</div>`:''}
   ${(x.sym||[]).length?`<div class="mut" style="font-size:13px;margin:10px 0 4px">${L2('What you may notice','الأعراض')}</div><ul style="margin:0;padding-inline-start:18px;font-size:14px">${x.sym.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}
  </div>
  <div class="card"><h3>${L2('Safe checks, step by step','خطوات فحص آمنة')}</h3>${steps}</div>
  <div class="card"><button class="btn" onclick="gFixed()">${L2('Done, it is fixed','خلصت واتحلت')}</button><button class="btn o" style="margin-top:8px" onclick="gNeedPro()">${L2('It still does not work','لسه مش شغال')}</button></div>
  ${hot}
  <div class="card" style="padding:11px"><div class="mut" style="font-size:12px;line-height:1.7">${x.src==='إعدادنا'?L2('Written by us for our home.','من إعدادنا لبيتنا.'):L2('From the خبير app by its author\'s permission','من تطبيق «خبير» بموافقة صاحبه')}${x.rev?' · '+L2('reviewed ','آخر مراجعة ')+esc(x.rev):''}</div></div>`;
}

function gHotFor(x){
  const grp=x.c==='ac'?'ac':(x.c==='tech'?'electronics':(x.c==='appliances'||x.c==='plumbing'||x.c==='electrical'?'appliances':''));
  if(!grp)return '';
  const hs=(window.GHOT||[]).filter(h=>h.g===grp).slice(0,6);
  if(!hs.length)return '';
  return `<div class="card"><h3>${L2('Brand service lines','أرقام خدمة العملاء')}</h3><div class="mut" style="font-size:12.5px;margin-bottom:6px">${L2('Each number checked on the brand\'s own page on ','كل رقم اتأكد من موقع الشركة نفسه يوم ')}${esc(window.GHOTDATE_AR||window.GHOTDATE)}</div>
   ${hs.map(h=>`<div class="row"><div class="t">${esc(h.b)}<small>${esc(h.s)}</small></div><a class="btn o s" style="width:auto;text-decoration:none" href="tel:${esc(h.n)}">${esc(h.n)}</a></div>`).join('')}
  </div>`;
}

function gPro(x){
  return `<div class="card"><div style="display:flex;align-items:center;gap:10px"><button class="btn o s" style="width:auto" onclick="gBack()">${LANG==='ar'?'‹ رجوع':'‹ Back'}</button><h3 style="margin:0;flex:1;text-align:center">${L2('This needs a technician','دي محتاجة فني')}</h3></div>
   <div class="alert">${esc(x.pro||L2('Stop here and call a technician.','قف هنا واتصل بفني.'))}</div>
   <div class="mut" style="font-size:13px;line-height:1.7">${L2('Open a FIX IT item so it is written down and nobody forgets it. You can edit it, add the technician number, or close it like any other item.','افتح بند صيانة عشان يتكتب ومحدش ينساه. تقدر تعدّله أو تحط رقم الفني أو تقفله زي أي بند تاني.')}</div>
   <button class="btn" style="margin-top:10px" onclick="gToFix()">+ ${L2('Open a FIX IT item','افتح بند صيانة')}</button>
   <button class="btn o" style="margin-top:8px" onclick="FXM='guide';GSTATE={cat:'all',dev:'all',gid:null,pro:false};render()">${L2('Another device','جهاز تاني')}</button>
  </div>${gHotFor(x)}`;
}

/* ---------- actions ---------- */
function gFixed(){toast(L2('Good. Nothing added to the list.','تمام. مفيش حاجة اتضافت للقايمة.'));window.GSTATE.gid=null;window.GSTATE.pro=false;render();}
function gNeedPro(){window.GSTATE.pro=true;render();scrollTo(0,0);}
async function gToFix(){
  const x=gById(window.GSTATE.gid);if(!x)return;
  let _t=String(x.t||'');const _dl=gDevLabel(x.d);if(_dl&&_t.indexOf(_dl)===0)_t=_t.slice(_dl.length).replace(/^[\s—:-]+/,'');
  const title=('صيانة: '+_dl+' — '+_t).slice(0,180);
  const notes=('من دليل الأعطال. اتجربت خطوات الفحص الآمنة. '+(x.pro||'')).slice(0,480);
  try{
    await api('c/items','POST',{kind:'fix',title:title,notes:notes,date:today(),who:S.me.name});
    window.GSTATE={cat:'all',dev:'all',gid:null,pro:false};window.FXM='list';
    await load();toast(L2('Added to FIX IT','اتضافت في FIX IT'));
  }catch(e){alert(e.message);}
}

/* deep link: ?guide=1 opens the guide section, &g=<id> opens one guide */
function gDeep(tries){
  tries=tries||0;
  var q=location.search||'';
  if(!/[?&]guide/.test(q))return;
  var ready=false;
  try{ready=!!(S&&S.me);}catch(e){ready=false;}
  if(!ready){ if(tries<20)setTimeout(function(){gDeep(tries+1);},500); return; }
  try{
    FXM='guide';kind='fix';tab='lists';window.GUIDE_ON=true;try{sessionStorage.setItem('gpreview','1');}catch(e){}
    var m=/[?&]g=([A-Za-z0-9_-]+)/.exec(q);
    if(m)window.GSTATE.gid=m[1];
    render();
  }catch(e){}
}
try{window.addEventListener('load',function(){setTimeout(function(){gDeep(0);},200);});}catch(e){}
