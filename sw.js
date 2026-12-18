const PREFIX='hvatay-ru-test-shell-';
const CACHE=PREFIX+'1.0.0-ru-test.1';
const scope=new URL(self.registration.scope);
const safe=scope.origin==='https://dashatemn.github.io'&&scope.pathname==='/hvatay-edu-ru-test/';
const assets=['./','./index.html','./manifest.json','./icon.png','./version.json'];
async function network(request){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3500);try{return await fetch(request,{cache:'no-store',signal:controller.signal});}finally{clearTimeout(timer);}}
self.addEventListener('install',e=>e.waitUntil((async()=>{if(!safe)throw Error('Wrong test scope');const c=await caches.open(CACHE);await c.addAll(assets.map(x=>new Request(new URL(x,scope),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>{if(safe)e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(!safe||e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||u.pathname.endsWith('/version.json'))return;e.respondWith((async()=>{try{const res=await network(e.request);if(res.ok)return res;}catch{}const c=await caches.open(CACHE);return await c.match(e.request)|| (e.request.mode==='navigate'?await c.match(new URL('index.html',scope)):null)||Response.error();})());});
