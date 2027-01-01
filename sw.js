const V='raf-54',P='raf-afis-1',G='raf-yer-1';
const CORE=['./','kitap.csv?v=6','film.csv?v=6','dizi.csv?v=6','yerler.json?v=4','oyun.txt?v=2','meshur.txt?v=16','manifest.webmanifest','icon-180.png?v=2','icon-192.png?v=2','simge.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('raf-')&&n!==V&&n!==P&&n!==G).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(V).then(k=>k.put('./',c)))}return x}).catch(()=>caches.match('./')));return}
  if(u.hostname==='upload.wikimedia.org'&&r.mode==='cors'&&r.destination==='image'&&/\/(330|960)px-/.test(u.pathname)){ /* yer fotoğrafı: yalnızca doğru gelen saklanır */
    e.respondWith(caches.open(G).then(async c=>{const h=await c.match(r);if(h)return h;const x=await fetch(r);if(x.ok)e.waitUntil(c.put(r,x.clone()).then(async()=>{const k=await c.keys();if(k.length>2000)await c.delete(k[0])}).catch(()=>{}));return x}));return}
  if(u.origin!==location.origin&&r.mode==='cors'&&r.destination==='image')return; /* renk okuma */
  const img=r.destination==='image'&&u.origin!==location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!img&&!font)return;
  const name=img?P:V;
  e.respondWith(caches.open(name).then(async c=>{
    const hit=await c.match(r);if(hit)return hit;
    const x=await fetch(r);
    if(x.ok||x.type==='opaque'){e.waitUntil(c.put(r,x.clone()).then(async()=>{if(img){const k=await c.keys();if(k.length>1200)await c.delete(k[0])}}).catch(()=>{}))}
    return x;
  }));
});
