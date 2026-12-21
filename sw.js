const PREFIX='hvatay-ru-test-shell-';
const CACHE=PREFIX+'1.0.0-ru-test.3';
const scope=new URL(self.registration.scope);
const safe=scope.origin==='https://dashatemn.github.io'&&scope.pathname==='/hvatay-edu-ru-test/';
const assets=['./','./index.html','./manifest.json','./icon.png','./version.json'];
async function network(request){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3500);try{return await fetch(request,{cache:'no-store',signal:controller.signal});}finally{clearTimeout(timer);}}
self.addEventListener('install',e=>e.waitUntil((async()=>{if(!safe)throw Error('Wrong test scope');const c=await caches.open(CACHE);await c.addAll(assets.map(x=>new Request(new URL(x,scope),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>{if(safe)e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(!safe||e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||u.pathname.endsWith('/version.json'))return;e.respondWith((async()=>{try{const res=await network(e.request);if(res.ok)return res;}catch{}const c=await caches.open(CACHE);return await c.match(e.request)|| (e.request.mode==='navigate'?await c.match(new URL('index.html',scope)):null)||Response.error();})());});

self.addEventListener('push',e=>{
 if(!safe)return;
 let data={};try{data=e.data?.json()||{};}catch{}
 const test=data.kind==='test';
 e.waitUntil(self.registration.showNotification('Хватай Еду · TEST',{
   body:test?'Проверка уведомлений прошла!':'В семейном списке появились товары для покупки.',
   icon:new URL('icon.png',scope).href,
   tag:test?'he-ru-test-check':'he-ru-test-purchases',
   data:{url:scope.href}
 }));
});
self.addEventListener('notificationclick',e=>{
 if(!safe)return;
 e.notification.close();
 e.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const target=windows.find(c=>{const u=new URL(c.url);return u.origin===scope.origin&&u.pathname.startsWith(scope.pathname);});
  if(target){await target.focus();target.postMessage({type:'HE_RU_PUSH_REFRESH'});return;}
  await self.clients.openWindow(scope.href);
 })());
});
