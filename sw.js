self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.pathname.indexOf('/audio/')===0){
    e.respondWith(caches.open('kidaudio1').then(function(c){
      return c.match(e.request).then(function(r){
        if(r)return r;
        return fetch(e.request).then(function(res){try{c.put(e.request,res.clone());}catch(_){}return res;}).catch(function(){return r;});
      });
    }));
  }
});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{};}catch(_){d={body:e.data&&e.data.text?e.data.text():''};}
 const o={body:d.body||'',icon:'/icon-192.png',badge:'/icon-192.png',dir:'rtl',lang:'ar',tag:d.tag||'hw',renotify:true,data:{url:d.url||'/'},vibrate:[180,80,180]};
 e.waitUntil(self.registration.showNotification(d.title||'عيلتنا',o));});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'/';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus();}return self.clients.openWindow(u);}));});
