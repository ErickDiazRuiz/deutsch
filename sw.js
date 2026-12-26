const C='deutsch-32',F=['./','index.html','style.css','data.js','verbos.js','sync.js','pull.js','icons.svg','qrcode.js','fonts/inter-latin-wght-normal.woff2','app.js','manifest.webmanifest','icon-192.png','icon-512.png',...['','index.html','style.css','sync.js','idioma.js','ui.js','vistas.js','gym.js','despensa.js','plan.js','dia.js','carrera.js','opinion.js','app.js','iconos.svg','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>'metas/'+f)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('deutsch-')&&x!==C).map(x=>caches.delete(x))))));
